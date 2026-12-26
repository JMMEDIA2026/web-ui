import { isStale } from '../../../utils/google'
import { normName } from '../../../../shared/utils/osm'

// 관리자: 구글·OpenStreetMap(OSM)에서 가져온 업체 목록
// - 구글 업체만 갱신 기한(stale)을 따집니다.
// - OSM 업체는 이미 있는 업체(구글 업체·우리 업체)와 이름이 같으면 duplicateOf 로 알려 줘서 중복 공개를 막아요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB(event)
  const sql = (extra: string) => `SELECT id, place_id, name, category, area, address, phone, maps_url, rating, rating_count, status, query, fetched_at, created_at,
                (SELECT COUNT(*) FROM google_photos WHERE place_id = google_places.id) AS photo_count,
                photos_at, business_id${extra},
                (SELECT name FROM businesses WHERE id = google_places.business_id) AS business_name
         FROM google_places
         ORDER BY CASE status WHEN 'review' THEN 0 WHEN 'pending' THEN 1 WHEN 'approved' THEN 2 ELSE 3 END, COALESCE(rating_count, 0) DESC, name
         LIMIT 3000`
  let rows
  try {
    // 015-osm-source.sql 을 적용했으면 source·hours 도 함께 읽습니다. 아직이면 구글 업체만 읽어요.
    try {
      rows = await db.prepare(sql(', source, hours, flag')).all<Record<string, unknown>>()
    } catch {
      try {
        rows = await db.prepare(sql(', source, hours')).all<Record<string, unknown>>()
      } catch {
        rows = await db.prepare(sql('')).all<Record<string, unknown>>()
      }
    }
  } catch {
    throw createError({ statusCode: 503, statusMessage: '구글 업체 표가 아직 만들어지지 않았어요 (011-google-places.sql 적용 필요)' })
  }

  // 같은 이름 찾기: 우리 업체 + 구글 업체와 비교합니다(글자만 남겨 대소문자·띄어쓰기·기호 무시).
  const taken = new Map<string, { kind: 'business' | 'google', name: string }>()
  const biz = await db.prepare('SELECT name FROM businesses').all<{ name: string }>().catch(() => ({ results: [] as { name: string }[] }))
  for (const b of biz.results) {
    const k = normName(String(b.name))
    if (k.length >= 3 && !taken.has(k)) taken.set(k, { kind: 'business', name: String(b.name) })
  }
  for (const r of rows.results) {
    if (r.source === 'osm') continue
    const k = normName(String(r.name))
    if (k.length >= 3 && !taken.has(k)) taken.set(k, { kind: 'google', name: String(r.name) })
  }

  return rows.results.map((r) => {
    const source = r.source === 'osm' ? 'osm' : 'google'
    // 이미 우리 업체로 연결·등록한 OSM 업체는 같은 이름이어도 중복으로 보지 않습니다.
    const dup = source === 'osm' && !r.business_id ? taken.get(normName(String(r.name))) : undefined
    return {
      id: r.id,
      placeId: r.place_id,
      source,
      name: r.name,
      category: r.category,
      area: r.area,
      address: r.address,
      phone: r.phone,
      hours: String(r.hours ?? ''),
      // 필수 검토로 보낸 이유(상태가 "필수 검토"일 때만 의미가 있어요)
      flag: String(r.flag ?? ''),
      mapsUrl: r.maps_url,
      rating: r.rating,
      ratingCount: r.rating_count,
      status: r.status,
      query: r.query,
      fetchedAt: r.fetched_at,
      photoCount: r.photo_count,
      // saved: 사진을 받아 둠 / none: 받아 봤지만 구글에 사진이 없음 / pending: 아직 안 받음 (OSM 업체는 받을 사진이 없어서 항상 none)
      photoState: Number(r.photo_count) > 0 ? 'saved' : (r.photos_at || source === 'osm') ? 'none' : 'pending',
      businessId: r.business_id || '',
      businessName: r.business_name || '',
      stale: source === 'google' && isStale(String(r.fetched_at)),
      duplicateOf: dup ? { kind: dup.kind, name: dup.name } : null
    }
  })
})
