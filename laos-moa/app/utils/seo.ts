// 검색 엔진용 주소(대표 주소, canonical)와 구조화 데이터(JSON-LD)를 만드는 공통 코드.
import type { Business, CategoryKey } from '~/data/businesses'
import { parseContacts } from '../../shared/utils/contact'
import { hasCoords } from './business'

export const SITE_URL = 'https://laja.joybox.day'

/** 쿼리(?…)와 끝의 / 를 뺀 대표 주소. 예: /businesses?category=food → https://laja.joybox.day/businesses */
export function canonicalUrl(path: string): string {
  const clean = (path.split(/[?#]/)[0] ?? '').replace(/\/+$/, '')
  return `${SITE_URL}${clean || '/'}`
}

// 업체 분류 → schema.org 업종. 맞는 업종이 없으면 LocalBusiness 로 둡니다.
// (회원전용·KTV 는 검색에 나가지 않으므로 여기에 없습니다.)
const SCHEMA_TYPE: Partial<Record<CategoryKey, string>> = {
  food: 'Restaurant',
  mart: 'GroceryStore',
  massage: 'DaySpa',
  golf: 'SportsActivityLocation',
  hospital: 'MedicalBusiness',
  school: 'EducationalOrganization',
  rent: 'RealEstateAgent',
  job: 'EmploymentAgency'
}

/**
 * 업체 상세의 구조화 데이터(schema.org). 화면에 이미 공개된 정보만 담습니다.
 * 평점·후기·영업시간은 넣지 않습니다. (자기 사이트의 후기는 구글 검색 별점으로 쓸 수 없고,
 * 구글 평점은 구글 것이며, 영업시간은 자유 글이라 형식에 맞게 바꿀 수 없어요.)
 */
export function businessJsonLd(b: Business): Record<string, unknown> | null {
  // 예시(데모) 업체, 구글에서 가져온 업체, 회원전용·KTV 는 만들지 않습니다.
  if (b.example || b.source === 'google' || b.locked || b.category === 'members' || b.category === 'ktv') return null
  const url = canonicalUrl(`/businesses/${encodeURIComponent(b.slug)}`)
  const phone = parseContacts(b.contact).find(c => c.type === 'phone')?.value
  // 구글 사진(gp-)은 구글 정책상 쓰지 않습니다. 직접 올린 사진만 넣어요.
  const images = (b.photos ?? []).filter(id => !id.startsWith('gp-')).slice(0, 3).map(id => `${SITE_URL}/api/photos/${id}`)
  const address: Record<string, string> = { '@type': 'PostalAddress', 'addressCountry': 'LA' }
  if (b.address) address.streetAddress = b.address
  if (b.area) address.addressLocality = b.area

  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[b.category] ?? 'LocalBusiness',
    '@id': `${url}#business`,
    'name': b.name,
    url,
    address
  }
  if (b.description) ld.description = b.description.slice(0, 500)
  if (phone) ld.telephone = phone
  if (images.length) ld.image = images
  if (hasCoords(b)) ld.geo = { '@type': 'GeoCoordinates', 'latitude': b.lat, 'longitude': b.lng }
  if (/^https:\/\//i.test(b.mapUrl ?? '')) ld.hasMap = b.mapUrl
  return ld
}

/** <script type="application/ld+json"> 안에 안전하게 넣을 문자열. 글 안의 < > & 는 모두 이스케이프해서 태그가 끊기지 않게 합니다. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
