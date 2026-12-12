import { z } from 'zod'
import { GOOGLE_PHOTOS_PER_PLACE, GoogleError, fetchPhotoBytes, loadGoogleConfig, photoSlug, placePhotoRefs, reserveGoogleCall } from '../../../utils/google'

// 관리자: 구글 업체 사진 가져와서 DB에 저장하기 (아직 사진을 받아 보지 않은 업체부터, 한 번에 몇 곳씩).
// 업체 1곳당 구글 요청은 최대 1 + 사진 수(기본 3장)번이에요. 화면이 "남은 업체가 없을 때까지" 이 요청을 반복합니다.
// 참고: 구글 이용약관은 사진 저장을 허용하지 않지만 운영자가 위험을 알고 저장하기로 했어요. 언제든 DELETE 로 모두 지울 수 있어요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({
    limit: z.number({ message: '한 번에 받을 업체 수는 숫자로 적어 주세요' }).int('업체 수는 정수로 적어 주세요').min(1, '한 번에 1곳 이상 받아야 해요').max(8, '한 번에 8곳까지 받을 수 있어요').default(4),
    scope: z.enum(['approved', 'all'], { message: '범위를 골라 주세요' }).default('approved')
  }))
  const db = useDB(event)
  const config = await loadGoogleConfig(db)
  if (!config.enabled) throw createError({ statusCode: 503, statusMessage: '구글 연동이 꺼져 있어요' })
  if (!config.apiKey) throw createError({ statusCode: 400, statusMessage: '먼저 API 키를 저장해 주세요' })

  const where = body.scope === 'approved' ? "photos_at = '' AND status = 'approved'" : "photos_at = ''"
  const targets = (await db
    .prepare(`SELECT id, place_id FROM google_places WHERE ${where} ORDER BY COALESCE(rating_count, 0) DESC LIMIT ?`)
    .bind(body.limit)
    .all<{ id: string, place_id: string }>()).results

  let places = 0
  let photos = 0
  let noPhoto = 0
  let stoppedBy = ''

  for (const t of targets) {
    try {
      await reserveGoogleCall(db, config)
      const refs = await placePhotoRefs(event, config.apiKey, t.place_id)
      let saved = 0
      for (const [i, ref] of refs.slice(0, GOOGLE_PHOTOS_PER_PLACE).entries()) {
        await reserveGoogleCall(db, config)
        const bytes = await fetchPhotoBytes(event, config.apiKey, ref.name)
        const mime = bytes ? sniffImage(bytes) : null
        if (!bytes || !mime) continue
        await db
          .prepare('INSERT OR REPLACE INTO google_photos (id, place_id, idx, b64, mime, author, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(await photoSlug(ref.name), t.id, i, encodeBase64(bytes), mime, ref.author, nowIso())
          .run()
        saved++
      }
      // 사진이 없는 업체도 "받아 봤다"고 기록해서 다시 묻지 않게 합니다.
      await db.prepare('UPDATE google_places SET photos_at = ? WHERE id = ?').bind(nowIso(), t.id).run()
      places++
      photos += saved
      if (!saved) noPhoto++
    } catch (e) {
      // 구글에서 사라진 업체는 건너뜁니다(갱신하면 숨겨져요). 전체를 멈추지 않아요.
      if (e instanceof GoogleError && e.code === 'NOT_FOUND') {
        await db.prepare('UPDATE google_places SET photos_at = ? WHERE id = ?').bind(nowIso(), t.id).run()
        places++
        noPhoto++
        continue
      }
      // 한도 초과나 키 문제면 여기서 멈추고, 이 업체는 기록하지 않아 다음에 다시 시도합니다.
      stoppedBy = e instanceof GoogleError ? e.message : ((e as { statusMessage?: string }).statusMessage ?? '알 수 없는 오류가 났어요')
      break
    }
  }

  const remaining = (await db.prepare(`SELECT COUNT(*) AS n FROM google_places WHERE ${where}`).first<{ n: number }>())?.n ?? 0
  return { places, photos, noPhoto, remaining, stoppedBy }
})
