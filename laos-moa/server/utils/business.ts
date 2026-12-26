import { normalizeCategory } from '../../shared/utils/category'
import { BUSINESS_CATEGORIES, KTV_CATEGORY } from './constants'

// DB 행을 화면에서 쓰는 모양으로 바꿉니다.
export interface PublicBusiness {
  slug: string
  name: string
  category: string
  area: string
  address: string
  lat: number | null
  lng: number | null
  description: string
  hours: string
  contact: string
  mapUrl: string
  sponsored: boolean
  updatedAt: string
  partnerId: string | null
  /** 사진 ID 목록. 맨 앞이 대표(썸네일) 사진입니다. */
  photos: string[]
  /** true면 회원 전용 정보가 가려진 상태입니다(이름·사진만 있음). */
  locked?: boolean
  /** 'google'이면 구글 지도, 'osm'이면 OpenStreetMap에서 가져온 업체입니다(둘 다 예약 불가). 평점·후기는 구글 업체만 있어요. */
  source?: 'google' | 'osm'
  googleRating?: number | null
  googleRatingCount?: number | null
  /** 구글 사진을 올린 사람(출처 표기). photos와 같은 순서입니다. */
  photoCredits?: string[]
  /** 이 업체와 연결된 구글 업체의 ID(g-...). 있으면 상세 화면에서 구글 후기를 불러옵니다. */
  googleId?: string
  example: false
}

export function toPublicBusiness(row: Record<string, unknown>): PublicBusiness {
  return {
    slug: String(row.id),
    name: String(row.name),
    category: normalizeCategory(String(row.category)),
    area: String(row.area ?? ''),
    address: String(row.address ?? ''),
    lat: typeof row.lat === 'number' ? row.lat : null,
    lng: typeof row.lng === 'number' ? row.lng : null,
    description: String(row.description ?? ''),
    hours: String(row.hours ?? ''),
    contact: String(row.contact ?? ''),
    mapUrl: String(row.map_url ?? ''),
    sponsored: row.sponsored === 1,
    updatedAt: String(row.updated_at ?? ''),
    partnerId: row.partner_id ? String(row.partner_id) : null,
    photos: row.photo_ids ? String(row.photo_ids).split(',') : [],
    example: false
  }
}

/** 사이트 화면에 내보낼 수 있는 분류인지 (분류에서 빠진 옛 값은 화면에서 숨깁니다) */
export const isShownCategory = (category: string): boolean => (BUSINESS_CATEGORIES as readonly string[]).includes(category)

/**
 * 비회원에게 KTV 업체를 보여 줄 때: 이름과 사진만 남기고 나머지는 서버에서 비웁니다.
 * 화면에서 숨기는 것이 아니라 응답 자체에 들어 있지 않아서, 개발자 도구로도 볼 수 없습니다.
 */
export function lockBusiness(b: PublicBusiness): PublicBusiness {
  return {
    slug: b.slug,
    name: b.name,
    category: b.category,
    area: '',
    address: '',
    lat: null,
    lng: null,
    description: '',
    hours: '',
    contact: '',
    mapUrl: '',
    sponsored: false,
    updatedAt: '',
    partnerId: null,
    photos: b.photos,
    locked: true,
    example: false
  }
}

/** 회원이 아니면 KTV 업체의 정보를 가립니다. */
export const forViewer = (b: PublicBusiness, isMember: boolean): PublicBusiness =>
  b.category === KTV_CATEGORY && !isMember ? lockBusiness(b) : b
