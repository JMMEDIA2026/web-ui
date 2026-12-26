// 검색 엔진용 주소(대표 주소, canonical)와 구조화 데이터(JSON-LD)를 만드는 공통 코드.
import type { Business, CategoryKey } from '~/data/businesses'
import type { Guide } from '~/data/guides'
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

/** 빵부스러기(경로) 구조화 데이터. items 는 위에서부터 [이름, 경로] 순서이고, 마지막이 현재 페이지입니다. */
export function breadcrumbJsonLd(items: Array<[name: string, path: string]>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': items.map(([name, path], i) => ({ '@type': 'ListItem', 'position': i + 1, name, 'item': canonicalUrl(path) }))
  }
}

/**
 * 가이드 상세의 구조화 데이터(Article).
 * 작성일은 따로 기록하지 않으므로 넣지 않고, "내용을 마지막으로 확인한 날"만 수정일(dateModified)로 씁니다.
 */
export function guideJsonLd(g: Guide): Record<string, unknown> {
  const url = canonicalUrl(`/guides/${encodeURIComponent(g.slug)}`)
  const image = /^https?:\/\//i.test(g.cover) ? g.cover : `${SITE_URL}${g.cover.startsWith('/') ? '' : '/'}${g.cover}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    'headline': g.title.slice(0, 110),
    'description': g.summary,
    'image': [image],
    'dateModified': g.checkedOn,
    'inLanguage': 'ko',
    'mainEntityOfPage': url,
    'author': { '@type': 'Organization', 'name': '라자', 'url': SITE_URL },
    'publisher': { '@type': 'Organization', 'name': '라자', 'url': SITE_URL }
  }
}

/**
 * 질문·답변 게시판의 글 한 개를 QAPage 로 만듭니다. 답변(댓글)이 하나도 없으면 만들지 않습니다.
 * 채택 답변 기능이 없어서 모든 답변을 suggestedAnswer 로 둡니다. 작성자는 화면에 이미 보이는 별명만 씁니다.
 */
export function qaPageJsonLd(
  post: { id: string, title: string, body: string, author: string, createdAt: string },
  answers: Array<{ body: string, author: string, createdAt: string }>
): Record<string, unknown> | null {
  if (!answers.length) return null
  const url = canonicalUrl(`/community/${encodeURIComponent(post.id)}`)
  const person = (name: string) => ({ '@type': 'Person', name })
  return {
    '@context': 'https://schema.org',
    '@type': 'QAPage',
    'mainEntity': {
      '@type': 'Question',
      'name': post.title,
      'text': post.body.slice(0, 1000),
      'answerCount': answers.length,
      'dateCreated': post.createdAt,
      'author': person(post.author),
      'suggestedAnswer': answers.slice(0, 10).map(a => ({
        '@type': 'Answer',
        'text': a.body.slice(0, 1000),
        'dateCreated': a.createdAt,
        'author': person(a.author),
        'url': url
      }))
    }
  }
}
