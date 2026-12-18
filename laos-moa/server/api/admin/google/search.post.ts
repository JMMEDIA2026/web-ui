import { z } from 'zod'
import { GOOGLE_CATEGORIES, GoogleError, googleError, loadGoogleConfig, placeSlug, reserveGoogleCall, searchText } from '../../../utils/google'

// 관리자: 구글에서 검색해 가져오기. 새 업체는 "검토 대기"로 들어오고, 이미 있는 업체는 평점·주소만 갱신합니다.
// 직접 정한 분류·지역·공개 상태는 건드리지 않아요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({
    query: z.string().trim().min(2, '검색어를 두 글자 이상 적어 주세요').max(100, '검색어는 100자 이내로 적어 주세요'),
    category: z.enum(GOOGLE_CATEGORIES, { message: '분류를 골라 주세요' }),
    area: z.string().trim().max(40, '지역 이름이 너무 길어요').default('비엔티안'),
    pages: z.number().int().min(1).max(3).default(1),
    radiusKm: z.number().min(1).max(50).default(20)
  }))
  const db = useDB(event)
  const config = await loadGoogleConfig(db)
  if (!config.enabled) throw createError({ statusCode: 503, statusMessage: '구글 연동이 꺼져 있어요' })
  if (!config.apiKey) throw createError({ statusCode: 400, statusMessage: '먼저 API 키를 저장해 주세요' })

  let found = 0
  let added = 0
  let updated = 0
  let skipped = 0
  let pageToken = ''
  let pagesDone = 0
  let stoppedBy = ''
  const now = nowIso()

  for (let page = 0; page < body.pages; page++) {
    await reserveGoogleCall(db, config)
    let result
    try {
      result = await searchText(event, config.apiKey, { query: body.query, radiusM: Math.round(body.radiusKm * 1000), pageToken: pageToken || undefined })
    } catch (e) {
      if (page > 0 && e instanceof GoogleError) { stoppedBy = e.message; break }
      return googleError(e)
    }
    pagesDone++
    for (const p of result.places) {
      found++
      if (p.closed) { skipped++; continue }
      const existing = await db.prepare('SELECT id FROM google_places WHERE place_id = ?').bind(p.placeId).first<{ id: string }>()
      if (existing) {
        await db.prepare(
          'UPDATE google_places SET name = ?, address = ?, lat = ?, lng = ?, phone = ?, maps_url = ?, rating = ?, rating_count = ?, fetched_at = ?, updated_at = ? WHERE id = ?'
        ).bind(p.name, p.address, p.lat, p.lng, p.phone, p.mapsUrl, p.rating, p.ratingCount, now, now, existing.id).run()
        updated++
      } else {
        await db.prepare(
          `INSERT INTO google_places (id, place_id, name, category, area, address, lat, lng, phone, maps_url, rating, rating_count, status, query, fetched_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`
        ).bind(await placeSlug(p.placeId), p.placeId, p.name, body.category, body.area, p.address, p.lat, p.lng, p.phone, p.mapsUrl, p.rating, p.ratingCount, body.query, now, now, now).run()
        added++
      }
    }
    pageToken = result.nextPageToken
    if (!pageToken) break
  }

  return { found, added, updated, skipped, pages: pagesDone, stoppedBy }
})
