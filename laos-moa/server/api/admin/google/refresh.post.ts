import { z } from 'zod'
import { GOOGLE_STALE_DAYS, GoogleError, loadGoogleConfig, placeDetails, reserveGoogleCall } from '../../../utils/google'

// 관리자: 구글 업체 정보 새로 받기. ids 를 주면 그 업체들을, 안 주면 갱신 기한이 지난 업체를 20곳까지 처리해요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({
    ids: z.array(z.string().regex(/^g-[a-z0-9]{8,32}$/, '업체 ID가 올바르지 않아요')).min(1, '업체를 골라 주세요').max(20, '한 번에 20곳까지 갱신할 수 있어요').optional()
  }))
  const db = useDB(event)
  const config = await loadGoogleConfig(db)
  if (!config.apiKey) throw createError({ statusCode: 400, statusMessage: '먼저 API 키를 저장해 주세요' })

  const cutoff = new Date(Date.now() - GOOGLE_STALE_DAYS * 86400 * 1000).toISOString()
  const targets = body.ids
    ? (await db.prepare(`SELECT id, place_id FROM google_places WHERE source = 'google' AND id IN (${body.ids.map(() => '?').join(',')})`).bind(...body.ids).all<{ id: string, place_id: string }>()).results
    : (await db.prepare("SELECT id, place_id FROM google_places WHERE source = 'google' AND fetched_at < ? AND status != 'hidden' ORDER BY fetched_at LIMIT 20").bind(cutoff).all<{ id: string, place_id: string }>()).results

  let refreshed = 0
  let closed = 0
  let failed = 0
  let stoppedBy = ''
  const now = nowIso()
  for (const t of targets) {
    try {
      await reserveGoogleCall(db, config)
      const p = await placeDetails(event, config.apiKey, t.place_id)
      if (!p || p.closed) {
        await db.prepare("UPDATE google_places SET status = 'hidden', fetched_at = ?, updated_at = ? WHERE id = ?").bind(now, now, t.id).run()
        closed++
        continue
      }
      await db.prepare(
        'UPDATE google_places SET name = ?, address = ?, lat = ?, lng = ?, phone = ?, maps_url = ?, rating = ?, rating_count = ?, fetched_at = ?, updated_at = ? WHERE id = ?'
      ).bind(p.name, p.address, p.lat, p.lng, p.phone, p.mapsUrl, p.rating, p.ratingCount, now, now, t.id).run()
      refreshed++
    } catch (e) {
      if (e instanceof GoogleError && e.code === 'NOT_FOUND') {
        await db.prepare("UPDATE google_places SET status = 'hidden', fetched_at = ?, updated_at = ? WHERE id = ?").bind(now, now, t.id).run()
        closed++
      } else if (e instanceof GoogleError) {
        failed++
        stoppedBy = e.message
        if (e.code !== 'network') break
      } else {
        throw e
      }
    }
  }
  const remaining = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE fetched_at < ? AND status != 'hidden'").bind(cutoff).first<{ n: number }>())?.n ?? 0
  return { refreshed, closed, failed, remainingStale: remaining, stoppedBy }
})
