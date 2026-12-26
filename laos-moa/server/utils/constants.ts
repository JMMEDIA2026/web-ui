export const RESERVATION_STATUSES = ['pending', 'confirmed', 'declined', 'completed', 'cancelled'] as const
export type ReservationStatus = (typeof RESERVATION_STATUSES)[number]

// 협력업체가 직접 바꿀 수 있는 상태
export const PARTNER_STATUSES = ['confirmed', 'declined', 'completed'] as const

export const PARTNER_CATEGORIES = ['환전', '골프', '마사지', '오토바이 렌트', '티켓·여행코스', '식당', '기타'] as const

export const INQUIRY_STATUSES = ['new', 'done'] as const

// 사이트 업체 분류. 화면(app/data/businesses.ts)의 category key와 같게 유지하세요.
export const BUSINESS_CATEGORIES = ['food', 'mart', 'ktv', 'massage', 'golf', 'hospital', 'school', 'rent', 'job', 'members'] as const

// 공개 API가 돌려주는 업체 필드 (협력업체 로그인 정보는 포함하지 않습니다)
export const BUSINESS_SELECT = `
  b.id, b.name, b.category, b.area, b.address, b.lat, b.lng, b.description, b.hours, b.contact,
  b.map_url, b.sponsored, b.updated_at,
  (SELECT group_concat(id) FROM (SELECT id FROM business_photos WHERE business_id = b.id ORDER BY is_cover DESC, sort_order, created_at)) AS photo_ids,
  CASE WHEN p.id IS NOT NULL THEN p.id ELSE NULL END AS partner_id
`

// 로그인한 회원(과 관리자)에게만 보이는 분야. 공개 목록·사진·외부 API에서는 항상 뺍니다.
export const MEMBERS_CATEGORY = 'members'

// KTV: 분류 아이콘과 업체 사진·이름은 누구에게나 보이고, 나머지 정보(지역·주소·연락처·영업시간·소개·후기)는 로그인한 회원에게만 보입니다.
// 외부 API(/api/v1)에는 나오지 않습니다.
export const KTV_CATEGORY = 'ktv'

/** 회원이 아니면 정보를 볼 수 없는 분류 (members는 목록에서도 숨기고, ktv는 사진·이름만 보여 줍니다) */
export const LOCKED_CATEGORIES = [MEMBERS_CATEGORY, KTV_CATEGORY] as const
