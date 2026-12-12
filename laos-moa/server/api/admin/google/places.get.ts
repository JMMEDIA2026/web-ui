import { isStale } from '../../../utils/google'

// 관리자: 구글에서 가져온 업체 목록
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  let rows
  try {
    rows = await useDB(event)
      .prepare(
        `SELECT id, place_id, name, category, area, address, phone, maps_url, rating, rating_count, status, query, fetched_at, created_at,
                (SELECT COUNT(*) FROM google_photos WHERE place_id = google_places.id) AS photo_count
         FROM google_places
         ORDER BY CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, COALESCE(rating_count, 0) DESC, name
         LIMIT 1000`
      )
      .all<Record<string, unknown>>()
  } catch {
    throw createError({ statusCode: 503, statusMessage: '구글 업체 표가 아직 만들어지지 않았어요 (011-google-places.sql 적용 필요)' })
  }
  return rows.results.map(r => ({
    id: r.id,
    placeId: r.place_id,
    name: r.name,
    category: r.category,
    area: r.area,
    address: r.address,
    phone: r.phone,
    mapsUrl: r.maps_url,
    rating: r.rating,
    ratingCount: r.rating_count,
    status: r.status,
    query: r.query,
    fetchedAt: r.fetched_at,
    photoCount: r.photo_count,
    stale: isStale(String(r.fetched_at))
  }))
})
