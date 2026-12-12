import { isStale } from '../../../utils/google'

// 관리자: 구글에서 가져온 업체 목록
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  let rows
  try {
    rows = await useDB(event)
      .prepare(
        `SELECT id, place_id, name, category, area, address, phone, maps_url, rating, rating_count, status, query, fetched_at, created_at,
                (SELECT COUNT(*) FROM google_photos WHERE place_id = google_places.id) AS photo_count,
                photos_at, business_id,
                (SELECT name FROM businesses WHERE id = google_places.business_id) AS business_name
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
    // saved: 사진을 받아 둠 / none: 받아 봤지만 구글에 사진이 없음 / pending: 아직 안 받음
    photoState: Number(r.photo_count) > 0 ? 'saved' : r.photos_at ? 'none' : 'pending',
    businessId: r.business_id || '',
    businessName: r.business_name || '',
    stale: isStale(String(r.fetched_at))
  }))
})
