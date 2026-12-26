import type { D1Database } from './db'
import type { PublicBusiness } from './business'
import { GOOGLE_STALE_DAYS } from './google'
import { LOCKED_CATEGORIES } from './constants'
import { hoursKo } from '../../shared/utils/osm'

// 관리자가 "공개"로 승인한 구글·OpenStreetMap(OSM) 업체를 사이트 업체 목록에 합칩니다.
// - 구글 정책상 오래된 정보를 계속 보여 주지 않도록, 갱신 기한(GOOGLE_STALE_DAYS)이 지난 구글 업체는 갱신될 때까지 숨깁니다. (OSM 업체는 이 기한이 없어요)
// - 구글 데이터는 구글 지도가 아닌 지도에 올리면 안 돼서 구글 업체는 좌표를 내보내지 않습니다(주소만). OSM 업체는 좌표를 내보내 지도에 핀을 찍어요.
// - 표(google_places)가 아직 없으면(DB 변경 전) 조용히 빈 목록을 돌려줍니다.

const COLUMNS = 'id, name, category, area, address, phone, maps_url, rating, rating_count, fetched_at, source, hours, lat, lng'
// 구글 업체만 갱신 기한을 따집니다.
const FRESH_SQL = "(source = 'osm' OR fetched_at >= ?)"

// 우리 업체에 붙여서 보여 주는 경우(공개 중인 일반 업체에 연결)만 구글 업체를 따로 내지 않습니다.
const LOCKED_SQL = LOCKED_CATEGORIES.map(c => `'${c}'`).join(',')
const NOT_SHOWN_AS_LINK = `(business_id = '' OR NOT EXISTS (SELECT 1 FROM businesses b WHERE b.id = google_places.business_id AND b.active = 1 AND b.category NOT IN (${LOCKED_SQL})))`

export const googleCutoffIso = () => new Date(Date.now() - GOOGLE_STALE_DAYS * 86400 * 1000).toISOString()

function toGoogleBusiness(r: Record<string, unknown>): PublicBusiness {
  const phone = String(r.phone ?? '').trim()
  const osm = r.source === 'osm'
  return {
    slug: String(r.id),
    name: String(r.name),
    category: String(r.category),
    area: String(r.area ?? ''),
    address: String(r.address ?? ''),
    lat: osm && typeof r.lat === 'number' ? r.lat : null,
    lng: osm && typeof r.lng === 'number' ? r.lng : null,
    description: '',
    hours: osm ? hoursKo(String(r.hours ?? '')) : '',
    contact: phone ? JSON.stringify([{ t: 'phone', v: phone }]) : '',
    mapUrl: String(r.maps_url ?? ''),
    sponsored: false,
    updatedAt: String(r.fetched_at ?? ''),
    partnerId: null,
    photos: [],
    source: osm ? 'osm' : 'google',
    googleRating: !osm && typeof r.rating === 'number' ? r.rating : null,
    googleRatingCount: !osm && typeof r.rating_count === 'number' ? r.rating_count : null,
    example: false
  }
}

// 업체마다 받아 둔 사진(대표 사진이 맨 앞)을 붙입니다. 표가 없으면(DB 변경 전) 사진 없이 보여 줍니다.
async function withPhotos(db: D1Database, list: PublicBusiness[]): Promise<PublicBusiness[]> {
  if (!list.length) return list
  try {
    const { results } = await db
      .prepare('SELECT id, place_id, author FROM google_photos ORDER BY place_id, idx')
      .all<{ id: string, place_id: string, author: string }>()
    const by = new Map<string, { id: string, author: string }[]>()
    for (const r of results) by.set(r.place_id, [...(by.get(r.place_id) ?? []), r])
    for (const b of list) {
      const ps = by.get(b.slug) ?? []
      b.photos = ps.map(p => p.id)
      b.photoCredits = ps.map(p => p.author)
    }
  } catch {
    // 사진 표가 없으면 그대로 둡니다.
  }
  return list
}

/** 회원전용·KTV 업체에는 구글 정보를 붙이지 않습니다(연결도 막아요). */
export const isLinkableCategory = (category: string): boolean => !(LOCKED_CATEGORIES as readonly string[]).includes(category)

/**
 * 우리 업체에 연결된 구글 업체의 평점·후기 수·구글 ID를 붙입니다. 우리 업체에 사진이 없으면 받아 둔 구글 사진을 대신 보여 줍니다.
 * 공개 상태이고 갱신 기한이 지나지 않은 연결만 반영해요. 표가 없으면(DB 변경 전) 그대로 돌려줍니다.
 */
export async function attachGoogleLinks(db: D1Database, list: PublicBusiness[]): Promise<PublicBusiness[]> {
  if (!list.length) return list
  try {
    const { results } = await db
      .prepare("SELECT id, business_id, rating, rating_count FROM google_places WHERE business_id != '' AND status = 'approved' AND source = 'google' AND fetched_at >= ?")
      .bind(googleCutoffIso())
      .all<{ id: string, business_id: string, rating: number | null, rating_count: number | null }>()
    if (!results.length) return list
    const byBusiness = new Map(results.map(r => [r.business_id, r]))
    const linked = list.filter(b => byBusiness.has(b.slug) && isLinkableCategory(b.category))
    if (!linked.length) return list

    let photoRows: { id: string, place_id: string, author: string }[] = []
    if (linked.some(b => !b.photos.length)) {
      photoRows = (await db.prepare('SELECT id, place_id, author FROM google_photos ORDER BY place_id, idx').all<{ id: string, place_id: string, author: string }>()).results
    }
    for (const b of linked) {
      const g = byBusiness.get(b.slug)!
      b.googleId = g.id
      b.googleRating = g.rating
      b.googleRatingCount = g.rating_count
      if (!b.photos.length) {
        const ps = photoRows.filter(p => p.place_id === g.id)
        b.photos = ps.map(p => p.id)
        b.photoCredits = ps.map(p => p.author)
      }
    }
  } catch {
    // 연결 정보를 못 읽어도 업체 목록은 그대로 보여 줍니다.
  }
  return list
}

export async function approvedGoogleBusinesses(db: D1Database): Promise<PublicBusiness[]> {
  try {
    const { results } = await db
      .prepare(`SELECT ${COLUMNS} FROM google_places WHERE status = 'approved' AND ${NOT_SHOWN_AS_LINK} AND ${FRESH_SQL} ORDER BY CASE source WHEN 'osm' THEN 1 ELSE 0 END, COALESCE(rating_count, 0) DESC, name`)
      .bind(googleCutoffIso())
      .all<Record<string, unknown>>()
    return await withPhotos(db, results.map(toGoogleBusiness))
  } catch {
    return []
  }
}

export async function approvedGoogleBusiness(db: D1Database, id: string): Promise<PublicBusiness | null> {
  try {
    const row = await db
      .prepare(`SELECT ${COLUMNS} FROM google_places WHERE id = ? AND status = 'approved' AND ${NOT_SHOWN_AS_LINK} AND ${FRESH_SQL}`)
      .bind(id, googleCutoffIso())
      .first<Record<string, unknown>>()
    return row ? (await withPhotos(db, [toGoogleBusiness(row)]))[0]! : null
  } catch {
    return null
  }
}
