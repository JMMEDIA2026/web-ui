import { isValidContactString } from '../../../../../../shared/utils/contact'
import { isLinkableCategory } from '../../../../../utils/googleBusiness'
import { hoursKo } from '../../../../../../shared/utils/osm'

// 관리자: 구글 업체를 "우리 업체"로 등록합니다. 이름·분류·지역·주소·전화번호로 비공개 초안 업체를 만들고, 그 업체에 구글 업체를 연결해요.
// 만든 뒤에는 업체 관리에서 소개·영업시간·사진을 직접 채우고 공개하면 됩니다(사진·정보를 우리가 직접 관리할 수 있어요).
// - 구글 업체: 구글의 평점·후기·사진·좌표는 복사하지 않습니다(연결로만 이어져요). 좌표는 업체 관리에서 직접 넣어 주세요.
// - OSM 업체: OpenStreetMap 데이터는 쓸 수 있어서 좌표와 영업시간도 함께 복사해요. (출처: © OpenStreetMap contributors)
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  const db = useDB(event)
  const place = await db
    .prepare('SELECT id, name, category, area, address, phone, maps_url, business_id, source, lat, lng, hours FROM google_places WHERE id = ?')
    .bind(id)
    .first<{ id: string, name: string, category: string, area: string, address: string, phone: string, maps_url: string, business_id: string, source: string, lat: number | null, lng: number | null, hours: string }>()
  if (!place) throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
  if (place.business_id) throw createError({ statusCode: 400, statusMessage: '이미 우리 업체와 연결돼 있어요. 먼저 연결을 풀어 주세요' })
  if (!isLinkableCategory(place.category)) throw createError({ statusCode: 400, statusMessage: '회원전용·KTV 분류는 구글 업체로 등록할 수 없어요' })

  // 주소용 ID: 영문·숫자가 있으면 그 이름을 쓰고, 없으면(한글·라오어 이름) "shop"에 구글 업체 번호를 붙입니다.
  const hash = id.replace(/^g-/, '').slice(0, 8)
  const ascii = place.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24)
  const base = ascii.length >= 3 ? ascii : 'shop'
  let businessId = `${base}-${hash}`
  for (let i = 2; await db.prepare('SELECT id FROM businesses WHERE id = ?').bind(businessId).first(); i++) {
    businessId = `${base}-${hash}-${i}`
    if (i > 20) throw createError({ statusCode: 409, statusMessage: '업체 ID를 만들지 못했어요. 다시 시도해 주세요' })
  }

  const phone = place.phone.trim()
  const contactJson = phone ? JSON.stringify([{ t: 'phone', v: phone }]) : ''
  const contact = contactJson && isValidContactString(contactJson) ? contactJson : ''
  const osm = place.source === 'osm'
  // 구글 지도 링크는 업체 지도 링크로 그대로 쓰지만, OSM 페이지 주소는 지도 링크로 쓰지 않아요(길찾기는 좌표로 합니다).
  const mapUrl = !osm && /^https:\/\//.test(place.maps_url) ? place.maps_url.slice(0, 500) : ''
  const lat = osm && typeof place.lat === 'number' ? place.lat : null
  const lng = osm && typeof place.lng === 'number' ? place.lng : null
  const hours = osm ? hoursKo(place.hours).slice(0, 200) : ''
  const now = nowIso()
  await db.batch([
    db.prepare(
      `INSERT INTO businesses
        (id, name, category, area, address, lat, lng, description, hours, contact, map_url, partner_id, sponsored, active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, '', ?, ?, ?, NULL, 0, 0, ?, ?)`
    ).bind(businessId, place.name.slice(0, 80), place.category, place.area.slice(0, 60), place.address.slice(0, 200), lat, lng, hours, contact, mapUrl, now, now),
    db.prepare('UPDATE google_places SET business_id = ?, updated_at = ? WHERE id = ?').bind(businessId, now, id)
  ])
  return { ok: true, businessId }
})
