import type { Tone } from './tones'

export type CategoryKey = 'food' | 'mart' | 'ktv' | 'massage' | 'golf' | 'hospital' | 'school' | 'rent' | 'job' | 'members'

export interface Category {
  key: CategoryKey
  label: string
  description: string
  emoji: string
  tone: Tone
  /** 얇은 선 아이콘(Lucide) 이름 */
  icon: string
}

export interface Business {
  slug: string
  name: string
  category: CategoryKey
  area: string
  description: string
  hours: string
  contact: string
  address?: string
  lat?: number | null
  lng?: number | null
  mapUrl?: string
  /** 정보를 마지막으로 확인·수정한 시각(ISO) */
  updatedAt?: string
  /** 예약을 받을 수 있는(활성 협력업체와 연결된) 업체의 협력업체 ID */
  partnerId?: string | null
  /** 사진 ID 목록. 맨 앞이 대표(썸네일) 사진입니다. */
  photos?: string[]
  sponsored?: boolean
  /** 실제 업체 정보로 교체되기 전까지 true. 화면에 "예시" 배지가 표시됩니다. */
  example: boolean
  /** true면 회원 전용 정보가 가려진 상태입니다. 이름과 사진만 보입니다. */
  locked?: boolean
  /** 'google'이면 구글 지도에서 가져온 업체입니다. 예약을 받지 않고 평점·후기는 구글 것입니다. */
  source?: 'google' | 'osm'
  googleRating?: number | null
  googleRatingCount?: number | null
  /** 구글 사진을 올린 사람(출처 표기). photos와 같은 순서입니다. */
  photoCredits?: string[]
  /** 이 업체와 연결된 구글 업체의 ID. 있으면 상세 화면에서 구글 평점·후기를 보여 줍니다. */
  googleId?: string
}

export const categories: Category[] = [
  { key: 'food', icon: 'i-lucide-utensils', label: '한식당', description: '한식당·카페·배달', emoji: '/emoji/food.webp', tone: 'peach' },
  { key: 'mart', icon: 'i-lucide-shopping-basket', label: '마트', description: '한인 마트·식료품', emoji: '/emoji/mart.webp', tone: 'mint' },
  { key: 'ktv', icon: 'i-lucide-mic-vocal', label: 'KTV', description: 'KTV·노래방 (회원 전용)', emoji: '/emoji/ktv.webp', tone: 'sun' },
  { key: 'massage', icon: 'i-lucide-flower-2', label: '마사지', description: '마사지·스파', emoji: '/emoji/massage.webp', tone: 'lilac' },
  { key: 'golf', icon: 'i-lucide-flag', label: '골프', description: '골프장·부킹·픽업', emoji: '/emoji/golf.webp', tone: 'mint' },
  { key: 'hospital', icon: 'i-lucide-stethoscope', label: '병원·약국', description: '한국어 진료·약국', emoji: '/emoji/hospital.webp', tone: 'pink' },
  { key: 'school', icon: 'i-lucide-book-open', label: '학교·학원', description: '국제학교·학원', emoji: '/emoji/school.webp', tone: 'lilac' },
  { key: 'rent', icon: 'i-lucide-house', label: '렌트·부동산', description: '주거·사무실 임대', emoji: '/emoji/house.webp', tone: 'sky' },
  { key: 'job', icon: 'i-lucide-briefcase-business', label: '구인·구직', description: '일자리·인력', emoji: '/emoji/job.webp', tone: 'peach' },
  { key: 'members', icon: 'i-lucide-lock-keyhole', label: '회원전용', description: '회원만 볼 수 있는 업체', emoji: '/emoji/members.webp', tone: 'sky' }
]

export const categoryMap = Object.fromEntries(categories.map(c => [c.key, c])) as Record<CategoryKey, Category>

// 아래 업체는 화면 구성을 위한 예시입니다. 실제 업체 정보로 교체하세요.
export const businesses: Business[] = [
  {
    slug: 'example-korean-restaurant',
    name: '예시 한식당 A',
    category: 'food',
    area: '비엔티안',
    description: '메뉴, 영업시간, 위치를 한눈에 보여주는 업체 카드 예시입니다.',
    hours: '영업시간 등록 예정',
    contact: '연락처 등록 예정',
    sponsored: true,
    example: true
  },
  {
    slug: 'example-korean-mart',
    name: '예시 한인 마트 B',
    category: 'mart',
    area: '비엔티안',
    description: '한국 식품과 생활용품 취급 여부, 환전 가능 여부를 표시하는 예시입니다.',
    hours: '영업시간 등록 예정',
    contact: '연락처 등록 예정',
    example: true
  },
  {
    slug: 'example-clinic',
    name: '예시 병원 C',
    category: 'hospital',
    area: '비엔티안',
    description: '진료 과목과 한국어 가능 여부, 응급 연락 방법을 안내하는 예시입니다.',
    hours: '진료시간 등록 예정',
    contact: '연락처 등록 예정',
    example: true
  },
  {
    slug: 'example-school',
    name: '예시 학원 D',
    category: 'school',
    area: '비엔티안',
    description: '수업 과목, 대상 연령, 상담 방법을 소개하는 예시입니다.',
    hours: '상담시간 등록 예정',
    contact: '연락처 등록 예정',
    example: true
  },
  {
    slug: 'example-rental',
    name: '예시 부동산 E',
    category: 'rent',
    area: '비엔티안',
    description: '원룸·주택·사무실 임대 정보를 소개하는 예시입니다.',
    hours: '상담시간 등록 예정',
    contact: '연락처 등록 예정',
    example: true
  },
  {
    slug: 'example-recruit',
    name: '예시 구인 F',
    category: 'job',
    area: '비엔티안',
    description: '채용 공고와 지원 방법을 안내하는 예시입니다.',
    hours: '접수시간 등록 예정',
    contact: '연락처 등록 예정',
    example: true
  }
]
