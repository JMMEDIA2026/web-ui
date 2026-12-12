import type { D1Database } from './db'
import type { PublicBusiness } from './business'
import { GOOGLE_STALE_DAYS } from './google'

// 관리자가 "공개"로 승인한 구글 업체를 사이트 업체 목록에 합칩니다.
// - 구글 정책상 오래된 정보를 계속 보여 주지 않도록, 갱신 기한(GOOGLE_STALE_DAYS)이 지난 업체는 갱신될 때까지 숨깁니다.
// - 구글 데이터는 구글 지도가 아닌 지도에 올리면 안 돼서 좌표는 내보내지 않습니다(주소만).
// - 표(google_places)가 아직 없으면(DB 변경 전) 조용히 빈 목록을 돌려줍니다.

const COLUMNS = 'id, name, category, area, address, phone, maps_url, rating, rating_count, fetched_at'

export const googleCutoffIso = () => new Date(Date.now() - GOOGLE_STALE_DAYS * 86400 * 1000).toISOString()

function toGoogleBusiness(r: Record<string, unknown>): PublicBusiness {
  const phone = String(r.phone ?? '').trim()
  return {
    slug: String(r.id),
    name: String(r.name),
    category: String(r.category),
    area: String(r.area ?? ''),
    address: String(r.address ?? ''),
    lat: null,
    lng: null,
    description: '',
    hours: '',
    contact: phone ? JSON.stringify([{ t: 'phone', v: phone }]) : '',
    mapUrl: String(r.maps_url ?? ''),
    sponsored: false,
    updatedAt: String(r.fetched_at ?? ''),
    partnerId: null,
    photos: [],
    source: 'google',
    googleRating: typeof r.rating === 'number' ? r.rating : null,
    googleRatingCount: typeof r.rating_count === 'number' ? r.rating_count : null,
    example: false
  }
}

export async function approvedGoogleBusinesses(db: D1Database): Promise<PublicBusiness[]> {
  try {
    const { results } = await db
      .prepare(`SELECT ${COLUMNS} FROM google_places WHERE status = 'approved' AND fetched_at >= ? ORDER BY COALESCE(rating_count, 0) DESC, name`)
      .bind(googleCutoffIso())
      .all<Record<string, unknown>>()
    return results.map(toGoogleBusiness)
  } catch {
    return []
  }
}

export async function approvedGoogleBusiness(db: D1Database, id: string): Promise<PublicBusiness | null> {
  try {
    const row = await db
      .prepare(`SELECT ${COLUMNS} FROM google_places WHERE id = ? AND status = 'approved' AND fetched_at >= ?`)
      .bind(id, googleCutoffIso())
      .first<Record<string, unknown>>()
    return row ? toGoogleBusiness(row) : null
  } catch {
    return null
  }
}
