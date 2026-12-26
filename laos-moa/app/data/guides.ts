import type { Tone } from './tones'

export interface GuideSection {
  emoji: string
  title: string
  items: string[]
}

export interface GuideContact {
  label: string
  value: string
  /** tel: 또는 mailto: 링크 */
  href: string
}

export interface GuideSource {
  label: string
  url: string
}

/** 사진 출처 (위키미디어 커먼즈 등). 화면 맨 아래 출처 구역에 작가·라이선스를 표시합니다. */
export interface PhotoCredit {
  author: string
  license: string
  licenseUrl: string
  sourceUrl: string
}

export interface GuidePhoto {
  src: string
  alt: string
  caption?: string
  credit: PhotoCredit
}

export interface GuideLink {
  /** 이동할 가이드의 slug */
  slug: string
  label: string
  note?: string
}

export interface GuideLinkGroup {
  emoji: string
  title: string
  items: GuideLink[]
}

export interface Guide {
  slug: string
  title: string
  summary: string
  emoji: string
  tone: Tone
  /** 얇은 선 아이콘(Lucide) 이름 */
  icon: string
  /** 큰 대표 이미지 */
  cover: string
  /** 대표 이미지가 사진이면 그 출처 */
  coverCredit?: PhotoCredit
  /** 본문 사이에 보여 줄 사진들 */
  gallery?: GuidePhoto[]
  /** 한눈에 보기: 가장 중요한 3가지 */
  keyPoints: string[]
  /** 다른 가이드로 바로 가는 링크 묶음 (지역 지도 허브 등) */
  linkGroups?: GuideLinkGroup[]
  sections: GuideSection[]
  /** 꼭 알아 두세요 */
  warning: string
  contacts?: GuideContact[]
  /** 내용을 확인한 출처 */
  sources: GuideSource[]
  /** 내용을 마지막으로 확인한 날 (YYYY-MM-DD) */
  checkedOn: string
}

// 제도·요금·연락처는 바뀔 수 있어서, 공식 안내나 여러 출처에서 함께 확인된 내용만 적었습니다.
// 확인하지 못한 항목(금액, 절차의 세부 서류 등)은 숫자를 지어내지 않고 "확인하세요"로 남겼습니다.
const CHECKED = '2026-11-26'
const EMBASSY_HOME = { label: '주라오스 대한민국 대사관', url: 'https://overseas.mofa.go.kr/la-en/index.do' }

export const guides: Guide[] = [
  {
    slug: 'visa',
    icon: 'i-lucide-id-card',
    title: '비자·거주증',
    summary: '비자 종류와 신청 순서, 필요 서류를 정리합니다.',
    emoji: '/emoji/visa.webp',
    tone: 'sky',
    cover: '/images/guides/visa.jpg',
    gallery: [{"src": "/images/places/visa-1.webp", "alt": "치앙센 국경의 라오스 출입국 심사장", "caption": "국경 출입국 심사장", "credit": {"author": "Slleong", "license": "CC0", "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Chiang_Saen_Checkpoint_Laos_Crossing_1.jpg"}}],
    keyPoints: [
      '한국 여권은 관광 목적이면 30일까지 비자 없이 머물 수 있어요',
      '여권 유효기간이 6개월 이상 남아 있어야 해요',
      '일하거나 사업을 하려면 관광과 다른 비자가 따로 필요해요'
    ],
    sections: [
      {
        emoji: '🛬',
        title: '입국할 때',
        items: [
          '입국 심사에서 여권에 찍어 주는 체류 기한 도장을 꼭 확인하세요. 그 날짜가 머물 수 있는 마지막 날이에요.',
          '여권 유효기간은 입국일부터 최소 6개월 이상 남아 있어야 해요.',
          '2026년에 디지털 입국 신고서(LDIF) 도입이 진행되고 있다는 안내가 있어요. 출발 전에 대사관 공지에서 필요한지 확인해 보세요.'
        ]
      },
      {
        emoji: '⏳',
        title: '더 머물고 싶다면',
        items: [
          '관광으로 입국한 사람은 비엔티안 등 주요 도시의 이민청에서 체류 연장을 신청할 수 있다는 안내가 많아요.',
          '연장 수수료와 가능한 기간은 출처마다 달라서 금액은 적지 않았어요. 이민청이나 대사관에서 직접 확인해 주세요.',
          '체류 기한을 넘기면 출국할 때 벌금을 내야 해요. 기한 3일 전에는 연장을 알아보세요.'
        ]
      },
      {
        emoji: '💼',
        title: '일하거나 오래 살 때',
        items: [
          '취업·사업 목적이면 관광 입국과 달리 목적에 맞는 비자와 거주 허가가 필요해요.',
          '필요 서류와 절차는 회사(고용주)와 대사관 안내를 따라야 해요. 라자에는 확인된 내용만 올릴게요.'
        ]
      }
    ],
    warning: '비자 제도는 바뀔 수 있어요. 출국 전에 주라오스 대한민국 대사관 공지를 꼭 확인하세요.',
    contacts: [
      { label: '대사관 영사과', value: '+856-21-255-770', href: 'tel:+85621255770' },
      { label: '영사콜센터 (24시간)', value: '+82-2-3210-0404', href: 'tel:+82232100404' }
    ],
    sources: [
      EMBASSY_HOME,
      { label: '대사관 공지: 입국 관련', url: 'https://www.mofa.go.kr/la-ko/brd/m_27006/view.do?seq=1337683' }
    ],
    checkedOn: CHECKED
  },
  {
    slug: 'driving',
    icon: 'i-lucide-bike',
    title: '운전면허·오토바이',
    summary: '면허 전환과 차량·오토바이 등록 방법을 안내합니다.',
    emoji: '/emoji/scooter.webp',
    tone: 'peach',
    cover: '/images/guides/driving.jpg',
    gallery: [{"src": "/images/places/driving-1.webp", "alt": "비엔티안 탓루앙 앞의 뚝뚝(툭툭)", "caption": "비엔티안의 뚝뚝", "credit": {"author": "Christophe95", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tuk-tuks_in_Vientiane.jpg"}}],
    keyPoints: [
      '한국 운전면허증만으로는 라오스에서 운전할 수 없어요',
      '한국에서 발급받은 국제운전면허증이 필요해요',
      '오토바이는 국제면허에 A 확인 도장이 있어야 해요'
    ],
    sections: [
      {
        emoji: '🪪',
        title: '어떤 면허가 필요해요?',
        items: [
          '라오스는 한국 영문 운전면허증을 인정하지 않아요. 한국에서 국제운전면허증을 발급받아 오세요.',
          '국제면허는 한국 면허증과 함께 들고 다녀야 해요.',
          '번호판이 있는 오토바이(이륜차)는 A 확인 도장이 있어야 해요. B 도장은 승용차와 소형 화물차만 해당돼요.'
        ]
      },
      {
        emoji: '🛵',
        title: '오토바이를 빌릴 때',
        items: [
          '렌트숍이 면허를 확인하지 않는 경우도 있지만, 그게 합법이라는 뜻은 아니에요.',
          '사고가 나면 무면허 운전으로 처벌받고 보험금을 받지 못할 수 있어요.',
          '헬멧은 꼭 쓰고, 현지 교통 규칙을 지켜 주세요.'
        ]
      },
      {
        emoji: '📅',
        title: '오래 살 때',
        items: [
          '장기 체류 허가를 받은 뒤에는 외국 면허 사용 허가증을 받거나 라오스 면허를 따는 방법이 있어요.',
          '라오스 면허는 보통 필기와 실기 시험을 봐요.',
          '3개월 이상 머물 예정이면 현지 면허를 권하는 안내가 있어요. (민간 대행 업체 안내라서 대사관에서 한 번 더 확인하세요.)'
        ]
      }
    ],
    warning: '면허 종류가 맞지 않으면 보험금이 거절될 수 있어요. 빌리기 전에 국제면허의 A 도장부터 확인하세요.',
    contacts: [
      { label: '대사관 긴급전화', value: '+856-20-5839-0080', href: 'tel:+8562058390080' }
    ],
    sources: [
      { label: '대사관 공지: 운전면허 관련', url: 'https://www.mofa.go.kr/la-ko/brd/m_27006/view.do?seq=1337649' },
      { label: '국제운전면허 안내 (민간)', url: 'https://idaoffice.org/ko/countries/laos/' }
    ],
    checkedOn: CHECKED
  },
  {
    slug: 'telecom',
    icon: 'i-lucide-smartphone',
    title: '심카드·인터넷',
    summary: '통신사별 요금과 개통 방법을 비교합니다.',
    emoji: '/emoji/phone.webp',
    tone: 'lilac',
    cover: '/images/guides/telecom.jpg',
    keyPoints: [
      '통신사는 Unitel, Lao Telecom, TPlus, ETL 네 곳이에요',
      '전국에서 잘 터지는 곳으로 Unitel을 꼽는 안내가 많아요',
      '심카드를 살 때 여권이 필요해요'
    ],
    sections: [
      {
        emoji: '📱',
        title: '통신사 고르기',
        items: [
          'Unitel: 전국 커버리지가 넓다는 평이 많아요. 도시 밖으로 다닌다면 먼저 고려해 보세요.',
          'Lao Telecom: 관광객용 심카드 상품이 따로 있어요.',
          'TPlus(예전 이름 Beeline): 요금이 저렴한 편이지만 시골에서는 잘 안 터질 수 있다는 평이 있어요.',
          'ETL: 네 번째 통신사예요.'
        ]
      },
      {
        emoji: '🛒',
        title: '어디서 사요?',
        items: [
          '공항 입국장 부스: 바로 개통해 주지만 시내보다 비싼 편이에요.',
          '시내 통신사 매장: 보통 더 저렴해요. 여권 원본을 가져가세요.',
          '출국 전 eSIM: Unitel 등에서 eSIM 상품을 팔아요. 도착하자마자 바로 쓸 수 있어요.'
        ]
      },
      {
        emoji: '💸',
        title: '요금',
        items: [
          '심카드 자체는 1~2만 킵대이고, 관광객용 패키지는 그보다 훨씬 비싸다는 안내가 있어요.',
          '출처마다 금액 차이가 커서 정확한 숫자는 적지 않았어요. 사기 전에 매장에서 가격표를 확인하세요.'
        ]
      }
    ],
    warning: '요금은 자주 바뀌어요. 이 내용은 여행 안내 글을 바탕으로 해서 공식 가격이 아니에요. 매장에서 한 번 더 확인하세요.',
    sources: [
      { label: '라오스 심카드 안내 (Expedia)', url: 'https://www.expedia.com.sg/stories/tips-inspiration/laos-sim-card' },
      { label: '라오스 심카드 가이드 (esim.net)', url: 'https://www.esim.net/sim-card-guides/laos-sim-card-guide' }
    ],
    checkedOn: CHECKED
  },
  {
    slug: 'health',
    icon: 'i-lucide-heart-pulse',
    title: '병원·응급',
    summary: '응급 연락처와 진료받는 방법을 안내합니다.',
    emoji: '/emoji/pill.webp',
    tone: 'pink',
    cover: '/images/guides/health.jpg',
    gallery: [{"src": "/images/places/health-1.webp", "alt": "비엔티안 마호솟 병원 입구", "caption": "비엔티안 마호솟 병원", "credit": {"author": "Torbenbrinker", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:VientianeHospital.jpg"}}],
    keyPoints: [
      '경찰 191 · 소방 190 · 구급 195',
      '큰 병이나 사고는 태국 병원으로 가는 경우가 많아요',
      '여행자 보험은 출발 전에 꼭 가입하세요'
    ],
    sections: [
      {
        emoji: '🚨',
        title: '응급 연락처',
        items: [
          '경찰 191 · 소방 190 · 구급 195 (자료에 따라 1191·1190·1195로 적힌 곳도 있어요.)',
          '비엔티안 관광경찰 021 251 128',
          '비엔티안 구조대 1623. 구급대를 부를 때는 공식 표식이 있는 대원인지 확인하세요.',
          '번호가 연결되지 않으면 대사관 긴급전화 +856-20-5839-0080으로 연락하세요.'
        ]
      },
      {
        emoji: '🏥',
        title: '병원 이용',
        items: [
          '라오스는 지방 의료시설이 부족해요. 가벼운 증상이 아니면 태국 병원을 권하는 안내가 많아요.',
          '큰 사고나 병이 생기면 보험사에 바로 연락해서 이송과 치료 절차를 확인하세요.'
        ]
      },
      {
        emoji: '💊',
        title: '약과 보험',
        items: [
          '먹던 약은 한국에서 충분히 챙겨 오세요.',
          '해외 치료비와 긴급 이송비가 크니 의료비와 긴급 이송이 포함된 여행자 보험에 가입하세요.'
        ]
      }
    ],
    warning: '응급 번호는 자료마다 표기가 달라요. 큰 사고라면 대사관 긴급전화와 보험사 번호를 먼저 누르세요.',
    contacts: [
      { label: '대사관 긴급전화', value: '+856-20-5839-0080', href: 'tel:+8562058390080' },
      { label: '영사콜센터 (24시간)', value: '+82-2-3210-0404', href: 'tel:+82232100404' },
      { label: '비엔티안 관광경찰', value: '021 251 128', href: 'tel:021251128' }
    ],
    sources: [
      { label: '영국 외무부: 라오스 도움받기', url: 'https://gov.uk/foreign-travel-advice/laos/getting-help' },
      { label: '호주 대사관: 라오스 의료 안내', url: 'https://laos.embassy.gov.au/vtan/MD02.html' }
    ],
    checkedOn: CHECKED
  },
  {
    slug: 'embassy',
    icon: 'i-lucide-landmark',
    title: '대사관·영사 서비스',
    summary: '여권, 공증, 긴급 도움 요청 방법을 안내합니다.',
    emoji: '/emoji/embassy.webp',
    tone: 'mint',
    cover: '/images/guides/embassy.jpg',
    gallery: [{"src": "/images/places/embassy-1.webp", "alt": "비엔티안 대사관 거리의 외국 공관 담장", "caption": "비엔티안의 외국 공관", "credit": {"author": "Portmoresby", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:German_Embassy_at_R%C3%A9publique_D%C3%A9mocratique_Populaire_Lao.JPG"}}],
    keyPoints: [
      '대사관은 비엔티안 시사타낙 구 왓낙 마을에 있어요',
      '평일 오전 8시 30분부터 오후 5시까지 (점심시간 제외)',
      '긴급 상황은 24시간 영사콜센터가 도와요'
    ],
    sections: [
      {
        emoji: '📍',
        title: '위치와 시간',
        items: [
          '주소: Lao-Thai Friendship Road, Watnak Village, Sisattanak District, Vientiane (라오스국립대 공대 근처)',
          '대사관이 이전한 적이 있어요. 방문 전에 공식 페이지에서 주소를 한 번 더 확인하세요.',
          '업무시간은 평일 오전 8시 30분부터 오후 5시까지이고, 점심시간은 제외돼요.'
        ]
      },
      {
        emoji: '🧾',
        title: '도움받을 수 있는 일',
        items: [
          '여권 분실·재발급 같은 영사 업무',
          '공증과 영사확인',
          '재외국민 등록과 긴급 상황 연락',
          '필요한 서류와 수수료는 대사관 공지에서 확인하세요.'
        ]
      }
    ],
    warning: '긴급한 일이면 방문하기 전에 전화부터 하세요. 밤이나 휴일에는 긴급전화와 영사콜센터를 이용하세요.',
    contacts: [
      { label: '영사과', value: '+856-21-255-770', href: 'tel:+85621255770' },
      { label: '긴급전화', value: '+856-20-5839-0080', href: 'tel:+8562058390080' },
      { label: '영사콜센터 (24시간)', value: '+82-2-3210-0404', href: 'tel:+82232100404' },
      { label: '이메일', value: 'laos@mofa.go.kr', href: 'mailto:laos@mofa.go.kr' }
    ],
    sources: [
      EMBASSY_HOME,
      { label: '대사관 안내 페이지', url: 'https://overseas.mofa.go.kr/la-en/wpge/m_1890/contents.do' }
    ],
    checkedOn: CHECKED
  },
  {
    slug: 'banking',
    icon: 'i-lucide-banknote',
    title: '은행·환전·송금',
    summary: '계좌 개설과 환전, 한국 송금 방법을 정리합니다.',
    emoji: '/emoji/money.webp',
    tone: 'sun',
    cover: '/images/guides/banking.jpg',
    gallery: [{"src": "/images/places/banking-1.webp", "alt": "비엔티안의 라오스 중앙은행 건물", "caption": "라오스 중앙은행", "credit": {"author": "Spencer", "license": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Bank_of_the_Lao_PDR.jpg"}}, {"src": "/images/places/banking-2.webp", "alt": "라오스 개발은행 ATM 부스", "caption": "시내의 ATM", "credit": {"author": "GuillaumeG", "license": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Lao_Development_Bank_-_ATM.JPG"}}],
    keyPoints: [
      '환전은 은행 창구나 허가된 환전소에서만 하세요',
      '길거리 환전은 불법이라 문제가 생길 수 있어요',
      '환율은 BCEL 은행의 공식 고시로 확인할 수 있어요'
    ],
    sections: [
      {
        emoji: '💱',
        title: '환전',
        items: [
          '외화 환전은 공인 은행 창구에서만 허용된다는 안내가 있어요. 길거리 환전은 불법이에요.',
          '비엔티안 공항에는 여권으로 본인 확인을 하는 BCEL 자동 환전기가 있어요.',
          '원화를 바로 바꾸는 것보다 달러를 가져가 킵으로 바꾸는 쪽이 유리할 수 있다는 계산이 있어요. 하지만 날마다 고시 환율이 달라요. 라자 환율 화면과 BCEL 고시를 함께 비교해 보세요.'
        ]
      },
      {
        emoji: '🏦',
        title: '계좌와 송금',
        items: [
          '외국인 계좌 개설에 필요한 서류와 한국 송금 수수료는 아직 공식 자료로 확인하지 못했어요. 확인되면 올릴게요.',
          '라오스에는 예금자 보호 제도가 없다는 안내가 있어요. 큰돈을 오래 두기보다 필요한 만큼만 두세요.'
        ]
      }
    ],
    warning: '환율은 매일 달라요. 환전하기 전에 은행 고시 환율을 확인하세요.',
    sources: [
      { label: '호주 대사관: 라오스 은행과 통화', url: 'https://laos.embassy.gov.au/vtan/AEV0001001.html' },
      { label: '미국 상무부: 라오스 금융 안내', url: 'https://trade.gov/country-commercial-guides/laos-trade-financing' },
      { label: 'BCEL 환율 고시', url: 'https://www.bcel.com.la/bcel/exchange-rate.html?lang=en' }
    ],
    checkedOn: CHECKED
  }
]

// ── 공공데이터포털 '현지 생활정보'(라오스, 2024년 자료)를 일반 거주자·여행자 눈높이로 다시 정리한 가이드 ──
// 원문은 파견 봉사단원 대상 글이라, 단원 전용 내용은 빼고 누구에게나 쓸모 있는 내용만 내 말로 옮겼습니다.
const PUBLIC_DATA = { label: '공공데이터포털 "현지 생활정보" (라오스, 2024년 자료를 정리)', url: 'https://www.data.go.kr' }
const CHECKED_PUBLIC = '2026-11-27'

const publicGuides: Guide[] = [
  {
    slug: 'packing',
    icon: 'i-lucide-luggage',
    title: '출국 전 짐싸기',
    summary: '라오스에서 구하기 어렵거나 비싼 물건, 안 가져와도 되는 물건을 정리합니다.',
    emoji: '/emoji/packing.webp',
    tone: 'sky',
    cover: '/images/guides/packing.jpg',
    keyPoints: [
      '평소 먹는 약, 안경·렌즈, 쓰던 화장품은 꼭 챙기세요',
      '한국산 전자제품과 화장품은 라오스에서 더 비싸요',
      '12~2월은 쌀쌀하고 우기는 습해서 옷과 신발도 신경 쓰세요'
    ],
    sections: [
      {
        emoji: '🧳',
        title: '꼭 챙길 것',
        items: [
          '노트북과 외장하드: 일이나 서류 처리가 많다면 필수예요.',
          '먹는 약과 처방약, 비타민: 약국은 있지만 한국 제약사 제품은 거의 없어요. 성분을 알면 같은 성분의 태국·프랑스 약을 구할 수 있지만 수도 중심이에요. 자료에는 처방약을 6개월 치까지 가져올 수 있다고 안내돼요.',
          '안경과 렌즈: 안경점은 있지만 품질에 비해 값이 비싸요. 난시 렌즈는 태국에서 주문 제작해 일주일 넘게 걸려요. 여분 안경 1~2개, 렌즈는 일회용을 넉넉히 챙기세요. 공기가 좋지 않아 렌즈보다 안경이 낫다는 조언도 있어요.',
          '밥솥: 라오스 쌀은 길쭉한 장립종이라 한국식 밥맛을 내려면 한국 압력밥솥이 좋아요. 집에 밥솥이 있어도 보온·취사만 되는 경우가 많고 잘 눌어붙어요.',
          '선크림·선글라스·화장품: 관세 때문에 한국보다 비싸요. 헤어 에센스는 현지에서 구하기 어려워요.'
        ]
      },
      {
        emoji: '🌦️',
        title: '옷과 신발',
        items: [
          '우기가 길고 비가 많아서 물에 젖어도 괜찮은 샌들과 편한 운동화 한 켤레가 있으면 좋아요.',
          '12월~2월에는 전국 최저기온이 15℃ 아래로 내려가는 날이 있어요. 난방이 없는 집이 많아 실내도 춥게 느껴지니 긴소매, 바람막이, 두꺼운 겉옷, 수면 양말을 챙기세요. 북부는 경량 패딩이 필요해요.',
          '현지 행사나 모임에는 라오스 전통 의상을 입으면 좋아한다고 해요. 단정한 가방과 구두를 하나쯤 챙기면 어울려요.'
        ]
      },
      {
        emoji: '🏠',
        title: '있으면 편한 것',
        items: [
          '믹서기, 에어프라이어: 현지에서도 팔지만 값이 많이 비싸요.',
          '방충망 스티커와 문틈막이: 창에 방충망이 없거나 찢어진 집이 많고, 문틈으로 벌레와 먼지가 들어와요.',
          '샤워기 연수 헤드: 물에 석회질이 많아 피부나 머릿결이 민감하다면 도움이 돼요.',
          '스테인리스 텀블러, 양우산: 더운 날씨에 얼음이 오래 가는 텀블러를 현지에서 구하기 어려워요. 아침엔 비, 낮엔 햇볕인 날이 많아 양우산이 편해요. 우비는 현지 시장에서 싸게 살 수 있어요.',
          '운동화·축구화, 스포츠 테이프, 탐폰: 현지에서 구하기 어렵거나 정품인지 알기 어려워요. 평소 쓰던 것을 챙기세요.'
        ]
      },
      {
        emoji: '🙅',
        title: '안 가져와도 되는 것',
        items: [
          '두통약·감기약 같은 일반 의약품은 현지 약국에서 충분히 살 수 있어요. 꼭 먹는 약만 챙기세요.',
          '드라이클리닝이 필요한 옷: 세탁소가 드물어 관리가 어려워요.',
          '가죽 가방과 가죽 제품: 우기가 약 5개월 이어져 습도가 높아 곰팡이가 피기 쉬워요.'
        ]
      }
    ],
    warning: '약은 나라마다 반입 규정이 달라요. 처방약은 처방 내용을 함께 챙기고, 출국 전에 항공사와 입국 규정을 확인하세요.',
    sources: [PUBLIC_DATA],
    checkedOn: CHECKED_PUBLIC
  },
  {
    slug: 'post',
    icon: 'i-lucide-mailbox',
    title: '우체국·EMS',
    summary: '한국과 우편·EMS를 주고받는 방법, 지방에서 물건 받는 방법을 정리합니다.',
    emoji: '/emoji/post.webp',
    tone: 'mint',
    cover: '/images/guides/post.jpg',
    gallery: [{"src": "/images/places/post-1.webp", "alt": "라오스 우정공사(EMS) 건물", "caption": "라오스 우정공사(EMS)", "credit": {"author": "Christophe95", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Entreprise_des_Postes_Lao.jpg"}}],
    keyPoints: [
      '우체국에서 엽서·편지·등기·EMS를 해외로 보낼 수 있어요',
      '한국에서 라오스로 EMS는 보통 3~4일 걸려요',
      '집까지 배달하는 우체부가 없어서, 우체국에서 전화가 오면 찾으러 가야 해요'
    ],
    sections: [
      {
        emoji: '📮',
        title: '우체국에서 할 수 있는 일',
        items: [
          '엽서, 편지, 등기, EMS를 외국으로 보낼 수 있어요.',
          '각종 세금 납부도 우체국에서 할 수 있어요.'
        ]
      },
      {
        emoji: '📦',
        title: '한국에서 온 EMS 받기',
        items: [
          '한국에서 보내면 약 3~4일 만에 도착한다고 해요.',
          '라오스에는 집 앞까지 배달하는 우체부가 없어요. 물건이 지역 우체국에 도착하면 받는 사람 전화번호로 연락이 와서 직접 찾으러 가야 해요.',
          '받는 사람 이름과 전화번호를 정확히 적으세요. 보낸 지 3~7일쯤엔 모르는 번호로 전화가 올 수 있으니 당황하지 말고 받으세요.',
          '찾을 때는 여권이나 신분증이 필요하고, 크기에 따라 정해진 수수료를 내요.'
        ]
      },
      {
        emoji: '🚌',
        title: '지방에서 물건 받는 다른 방법',
        items: [
          '공항 화물 서비스: 우체국 EMS보다 싸게 받을 수 있지만 공항까지 직접 가서 찾아야 해요. 거리, 교통비, 물건 무게를 따져 보세요.',
          '버스 배송: 비엔티안 버스터미널에서 받는 사람 이름·전화번호·주소를 적어 해당 지역 버스 기사님께 맡기고, 도착 시간에 그 지역 터미널에서 찾아요. 비포장도로가 많아 먼 지역은 물건이 깨질 수 있어요. 방비엥은 당일 발송·수령이 가능해 많이 쓴다고 해요.',
          '택배 회사: 라오스에는 여러 택배 회사가 있어요. 냉동 상품은 받아 주는 곳이 한 곳뿐이라는 안내가 있고, 비엔티안~루앙프라방 냉동 택배는 55,000킵이었어요(2024년 2월 기준).',
          '한인 마트 중에는 메신저로 주문하면 지방까지 택배로 보내 주는 곳도 있어요.'
        ]
      }
    ],
    warning: '우편·택배 요금과 수령 수수료는 크기, 무게, 시기에 따라 달라요. 보내기 전에 우체국이나 택배 회사에 요금을 먼저 물어보세요.',
    sources: [PUBLIC_DATA],
    checkedOn: CHECKED_PUBLIC
  },
  {
    slug: 'prices',
    icon: 'i-lucide-receipt',
    title: '물가·생활비',
    summary: '식비와 생필품 물가, 환율 흐름, 한국에서 가져오면 좋은 물건을 정리합니다.',
    emoji: '/emoji/prices.webp',
    tone: 'peach',
    cover: '/images/guides/prices.jpg',
    gallery: [{"src": "/images/places/prices-1.webp", "alt": "비엔티안 시장에서 짐을 나르는 모습", "caption": "비엔티안 재래시장", "credit": {"author": "Pierre André Leclercq", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Talat_Khuadin_Market_Ventiane_Laos.jpg"}}, {"src": "/images/places/prices-2.webp", "alt": "메콩강변에서 채소를 파는 노점", "caption": "메콩강변 노점 시장", "credit": {"author": "Christophe95", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Market_along_the_Mekong_in_Vientiane.jpg"}}],
    keyPoints: [
      '쌀국수·볶음밥은 보통 2만~3만 킵이고 2천 원이 채 안 돼요',
      '쌀·채소·과일은 싸고, 수입 공산품은 비싸요',
      '낍 가치가 크게 떨어져서 달러·바트·위안을 선호해요'
    ],
    sections: [
      {
        emoji: '🍜',
        title: '식비',
        items: [
          '가장 흔한 볶음밥이나 쌀국수는 20,000~30,000킵 정도예요(2024년 자료). 방비엥·루앙프라방 같은 관광지에서는 45,000킵까지 받는 곳도 있어요.',
          '쌀은 1kg에 약 22,000킵, 찹쌀은 약 17,000킵이에요(같은 자료).',
          '곡식, 채소, 과일 같은 농수산물은 한국보다 훨씬 싸요. 직접 해 먹으면 샤브샤브 한 끼를 7천 원 아래로 푸짐하게 먹을 수 있다고 해요.'
        ]
      },
      {
        emoji: '💱',
        title: '환율과 물가 흐름',
        items: [
          '2024년 자료에서는 코로나 이후 경제 성장은 2%대인데 물가는 23% 가까이 올랐다고 해요.',
          '2024년 4월 기준으로 1달러가 약 21,403킵(BCEL)이고, 10,000킵이 한화로 550원쯤이에요. 2019년에는 10,000킵이 1,300원쯤이었어요.',
          '1997년 외환위기 때 낍 가치가 크게 떨어진 경험 때문에 현지인들은 낍보다 달러, 태국 바트, 중국 위안을 선호해요. 비엔티안과 루앙프라방의 일부 가게는 달러를 환전 없이 받아요.',
          '정부가 외화의 시장 유통을 막는 캠페인과 사설 환전소 이용 제한을 계속하고 있어요. 환전은 은행이나 허가된 곳에서 하세요.'
        ]
      },
      {
        emoji: '🛒',
        title: '공산품과 생필품',
        items: [
          '"딱딱한 물건은 전부 수입한다"는 말이 있을 만큼 대부분의 공산품을 들여와요. 수입 관세가 붙어 가격 대비 성능이 좋지 않아요.',
          '에어프라이어, 밥솥, 화장품 같은 물건은 한국에서 가져오는 쪽이 이득이에요. 자세한 목록은 "출국 전 짐싸기" 가이드를 보세요.'
        ]
      }
    ],
    warning: '가격과 환율은 시기와 장소에 따라 크게 달라요. 여기 적은 금액은 2024년 자료 기준 참고용이에요. 오늘 환율은 라자의 환율 화면에서 확인하세요.',
    sources: [PUBLIC_DATA],
    checkedOn: CHECKED_PUBLIC
  },
  {
    slug: 'festivals',
    icon: 'i-lucide-party-popper',
    title: '축제·명절',
    summary: '라오스의 큰 명절과 축제를 시기와 함께 소개합니다.',
    emoji: '/emoji/festival.webp',
    tone: 'pink',
    cover: '/images/places/festivals-cover.jpg',
    coverCredit: {"author": "Darren On The Road", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Lao_New_Year,_banners.jpg"},
    gallery: [{"src": "/images/places/festivals-1.webp", "alt": "억판사 축제를 준비하는 모습", "caption": "억판사 축제 준비", "credit": {"author": "ASITRAC", "license": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Preparing_Ok_Phansa_festival.jpg"}}, {"src": "/images/places/festivals-2.webp", "alt": "삐마이 행렬의 가면 춤", "caption": "삐마이 행렬의 가면 춤", "credit": {"author": "Darren On The Road", "license": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Lao_New_Year,_dancers.jpg"}}],
    keyPoints: [
      '가장 큰 명절은 4월 중순 새해 "삐마이"(물 뿌리기 축제)예요',
      '대부분 라오스 음력과 불교 달력을 따라 해마다 날짜가 달라요',
      '큰 명절에는 문을 닫는 곳이 있을 수 있으니 미리 확인하세요'
    ],
    sections: [
      {
        emoji: '💦',
        title: '삐마이 (라오스 새해, 4월 중순)',
        items: [
          '전통적으로 절에서 공덕을 쌓고, 집을 청소하고, 불상과 어른, 스님께 물을 뿌려 한 해의 복을 빌어요.',
          '요즘은 사흘 동안 거리에서 물을 뿌리며 즐기는 축제로 유명해요. 새해 미녀 선발대회와 행렬도 열려요.',
          '루앙프라방이 전통과 현대 모습을 함께 보기 좋은 곳으로 소개돼요.'
        ]
      },
      {
        emoji: '🚀',
        title: '분파이 (로켓 축제)',
        items: [
          '모내기 전, 비를 부르려고 직접 만든 대나무 로켓을 하늘로 쏘아 올려요. 음악과 잔치가 함께해요.',
          '날짜는 농사 일정에 맞춰 지역마다 달라요.'
        ]
      },
      {
        emoji: '🕯️',
        title: '불교 안거와 물의 축제',
        items: [
          '카오판사: 7월쯤 석 달간의 불교 안거(우기 수행)가 시작돼요. 스님들은 한 절에 머물고, 사람들은 아침에 시주를 해요.',
          '억판사: 안거가 끝나는 날이에요. 저녁에 바나나 줄기에 꽃과 초를 꾸민 배를 강에 띄워요. 루앙프라방에서는 불 켠 배 행렬, 비엔티안에서는 보트 경주가 열려요.',
          '분카틴: 스님께 새 가사와 공양물을 올려요. 비엔티안 탓루앙에서 일주일 동안 큰 축제가 열려 전국에서 사람들이 모여요.'
        ]
      },
      {
        emoji: '🌾',
        title: '그 밖의 전통 명절',
        items: [
          '분콩카오: 추수가 끝난 뒤 쌀의 영혼에게 감사하는 축제로, 사야부리 피앙 지역의 커다란 볏단이 유명해요.',
          '분카오찌: 찰밥을 긴 막대에 구워 스님께 올려요.',
          '분파벳: 스님이 전생 이야기를 낭송하고 마을 사람들이 행렬을 지어 절로 가요. 절마다 날짜가 달라요.',
          '분살락과 분사랑: 돌아가신 가족의 공덕을 빌고, 마을을 지키는 영혼에게 한 해의 평안을 빌어요.',
          '분카오깜: 12월쯤 라오스 달력이 시작되는 때로, 스님들이 수행에 들어가요.',
          '바시(Baci) 의식: 먼 여행을 떠나기 전, 큰 병에서 회복한 뒤, 아기가 태어났을 때 같은 중요한 일에 32개의 수호 영혼을 몸에 묶어 두는 의식이에요. 불교가 공식 종교이지만 이런 정령 신앙이 함께 섞여 있어요.'
        ]
      }
    ],
    warning: '축제 날짜는 라오스 음력과 불교 달력에 따라 해마다 바뀌어요. 이 가이드는 시기를 대략만 알려 드려요. 일정을 잡기 전에 현지 공지를 꼭 확인하세요.',
    sources: [
      { label: '라오스 문화관광부 관광홍보국: Twelve Annual Festival Highlights (2023-09-21)', url: 'https://www.tourismlaos.org/2023/09/21/twelve-annual-festival-highlights-that-showcase-the-rich-heritage-of-laos/' },
      { label: '위키보야지 "Laos" (CC BY-SA 4.0)의 문화 항목을 번역·요약했어요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요', url: 'https://en.wikivoyage.org/wiki/Laos' }
    ],
    checkedOn: CHECKED_PUBLIC
  }
]

guides.push(...publicGuides)

// ── 위키보야지(CC BY-SA 4.0) 번역·요약 + 위키미디어 커먼즈 사진: 도시별 여행 가이드 ──
// 글은 같은 조건(CC BY-SA 4.0)으로 이용할 수 있고, 사진은 사진마다 작가와 라이선스를 화면에 표시합니다.
const cityGuides: Guide[] = [
  {
    "slug": "vientiane",
    "icon": "i-lucide-landmark",
    "title": "비엔티안 여행 정보",
    "summary": "수도 비엔티안의 볼거리, 교통, 날씨, 안전 정보를 정리합니다.",
    "emoji": "/emoji/vientiane.webp",
    "tone": "sky",
    "cover": "/images/places/vientiane-cover.jpg",
    "coverCredit": {
      "author": "Kenichiro Yamada.V",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Patuxai1.jpg"
    },
    "gallery": [
      {
        "src": "/images/places/vientiane-1.webp",
        "alt": "탓루앙 경내의 나가 조각",
        "caption": "탓루앙 경내의 나가(뱀신) 조각",
        "credit": {
          "author": "Jakub Hałun",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171118_Pha_That_Luang_Vientiane_3184_DxO.jpg"
        }
      },
      {
        "src": "/images/places/vientiane-2.webp",
        "alt": "부다 파크의 거대한 석상들",
        "caption": "부다 파크의 석상들",
        "credit": {
          "author": "Christophe95",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Buddha_Park_01.jpg"
        }
      }
    ],
    "keyPoints": [
      "메콩강변에서 맥주 한 잔 하며 노을을 보는 것이 비엔티안의 대표 즐길 거리예요",
      "11~2월이 건기라 여행하기 가장 좋고, 3~5월에는 40℃까지 올라요",
      "걸어서 다니기 쉽지만 보도 구멍과 가방 날치기는 조심하세요"
    ],
    "linkGroups": [
      {
        "emoji": "🗺️",
        "title": "하루 코스로 둘러보기",
        "items": [
          {
            "slug": "vientiane-day",
            "label": "비엔티안 하루 코스",
            "note": "아침 시장부터 밤 강변까지, 걸어서 이어지는 순서"
          }
        ]
      }
    ],
    "sections": [
      {
        "emoji": "🏙️",
        "title": "도시 한눈에",
        "items": [
          "비엔티안은 메콩강 북동쪽 기슭을 따라 길게 이어진 라오스의 수도예요. 2020년 조사 기준 인구가 약 75만 명으로, 2000년 이후 두 배 넘게 늘었어요.",
          "강변과 나란히 파응움로, 셋타티랏로, 삼센타이로가 이어지고, 관청·호텔·식당은 대부분 찬타불리 구역에 모여 있어요.",
          "옛 프랑스풍 건물과 금빛 사원, 새로 지은 건물이 섞여 있어요. 사원은 루앙프라방이 더 볼만하다는 평이 있어서, 보통 이틀 안팎이면 충분하다고 해요."
        ]
      },
      {
        "emoji": "🛕",
        "title": "가볼 만한 곳",
        "items": [
          "탓루앙(Pha That Luang): 라오스의 상징이자 가장 중요한 종교 건축물이에요. 3층으로 된 금빛 탑이고, 자료에는 매일 08:00~17:00 운영이라고 적혀 있어요.",
          "빠뚜싸이(Patuxai): 란쌍로 끝에 있는 승리의 문이에요.",
          "부다 파크(Xieng Khuan): 시내에서 약 24km 떨어진 공원으로, 커다란 불교·힌두 석상이 모여 있어요. 입장료는 15,000낍(자료 기준)이고, 시내버스 14번이 간다고 안내돼요.",
          "코프(COPE) 방문자 센터: 전쟁 때 남은 불발탄 피해와 재활 치료를 소개하는 곳이에요. 무료이고 모든 연령이 볼 수 있어요.",
          "일부 사원은 5,000낍 안팎의 입장료를 받고 08:00~16:00(점심시간 휴무)에 열어요. 입장료가 없는 곳은 작은 시주를 하면 좋아해요."
        ]
      },
      {
        "emoji": "🚕",
        "title": "교통",
        "items": [
          "시내에서는 툭툭과 점보를 많이 써요. 타기 전에 요금을 먼저 정하세요. 짧은 거리는 1인 10,000낍 안팎이 적당하다고 하지만, 강변 식당 앞에서는 30,000~50,000낍을 부르기도 해요. 몇 블록만 걸어 나가면 훨씬 싸져요.",
          "와타이 공항은 시내에서 서쪽으로 약 3km예요. 국제선과 국내선이 같은 건물의 다른 구역을 써요. 온라인 체크인 탑승권은 인정되지 않는다는 안내(2024년 12월)가 있어서, 공항 카운터에서 체크인해야 해요. 출국할 때는 출국 신고서도 써야 해요.",
          "기차역이 두 곳이고 15km 떨어져 있어요. 둘 다 도심에서 멀고 서로 철도로 이어져 있지 않으니, 탈 기차가 어느 역에서 출발하는지 꼭 확인하세요.",
          "장거리 버스는 여행사에서 표를 사면 터미널까지 가는 차편이 포함돼요. 방비엥행 버스는 탈랏사오 터미널에서 35,000낍(자료 기준)이고 붐벼요."
        ]
      },
      {
        "emoji": "🛍️",
        "title": "먹고 사고 통신하기",
        "items": [
          "식당 종류가 다양해요. 현지 음식뿐 아니라 중식, 채식 식당도 많아요.",
          "탈랏사오(아침 시장)는 1층에 직물과 전자제품, 2층에 의류와 금은방이 있어요. 전자제품과 브랜드 상품은 가품이 많다는 경고가 있고, 흥정으로 10~33% 정도 깎을 수 있다고 해요.",
          "공항 환전소 환율이 생각보다 좋은 편이라고 해요.",
          "유심은 공항과 시내에서 살 수 있어요. 2025년 초 기준 5G는 코프 센터 주변 약 1km²에서만 되는데, 폰이 약한 5G에 붙어 불편하면 4G 전용으로 바꿔 보세요."
        ]
      },
      {
        "emoji": "🌦️",
        "title": "날씨",
        "items": [
          "건기(11~2월): 낮 30℃ 안팎, 밤 20℃ 안팎에 비가 드물어 가장 좋지만 사람도 가장 많아요.",
          "더운 시기(3~5월): 최고 40℃까지 오르고 습도가 높아 체감은 훨씬 더워요.",
          "우기(5~10월): 30℃ 안팎이고 7~8월에는 소나기가 잦아요. 해에 따라 메콩강이 넘치기도 해요."
        ]
      }
    ],
    "warning": "가방 날치기가 늘고 있어요. 카페 앞 의자나 자전거 바구니에 가방을 두지 마세요. 소매치기를 당하면 바로 크게 소리치세요. 라오스에는 외국인이 배우자가 아닌 라오스 국민과 성관계를 맺는 것을 금지하는 법이 있다고 안내돼요. 벌금과 추방, 구금 등 처벌을 받을 수 있으니 조심하세요.",
    "sources": [
      {
        "label": "위키보야지 \"Vientiane\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
        "url": "https://en.wikivoyage.org/wiki/Vientiane"
      }
    ],
    "checkedOn": "2026-12-05"
  },
  {
    "slug": "vientiane-day",
    "icon": "i-lucide-landmark",
    "title": "비엔티안 하루 코스",
    "summary": "아침 시장에서 밤 강변까지, 하루에 비엔티안을 둘러보는 순서를 시간대별로 정리했어요.",
    "emoji": "/emoji/vientiane.webp",
    "tone": "sky",
    "cover": "/images/places/vientiane-cover.jpg",
    "coverCredit": {
      "author": "Kenichiro Yamada.V",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Patuxai1.jpg"
    },
    "gallery": [
      {
        "src": "/images/places/vientiane-1.webp",
        "alt": "탓루앙 경내의 나가 조각",
        "caption": "탓루앙 경내의 나가(뱀신) 조각",
        "credit": {
          "author": "Jakub Hałun",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171118_Pha_That_Luang_Vientiane_3184_DxO.jpg"
        }
      }
    ],
    "keyPoints": [
      "더운 낮에는 사원과 박물관처럼 실내·그늘 일정을, 아침과 해 질 무렵에는 걷는 일정을 넣으세요",
      "강변에서 저녁 노을을 보고, 밤에는 강변 야시장으로 이어 가는 것이 대표적인 하루 흐름이에요",
      "시간·입장료·요금은 바뀔 수 있어요. 출발 전에 현지에서 꼭 확인하세요"
    ],
    "linkGroups": [
      {
        "emoji": "📚",
        "title": "함께 보면 좋은 가이드",
        "items": [
          {
            "slug": "vientiane",
            "label": "비엔티안 여행 정보",
            "note": "교통·날씨·안전 정보"
          },
          {
            "slug": "banking",
            "label": "은행·환전",
            "note": "현금이 필요할 때"
          },
          {
            "slug": "telecom",
            "label": "통신·유심",
            "note": "지도 앱을 쓰려면"
          },
          {
            "slug": "festivals",
            "label": "축제",
            "note": "탓루앙에서 열리는 큰 행사"
          }
        ]
      }
    ],
    "sections": [
      {
        "emoji": "🌅",
        "title": "아침 — 시장 구경과 강변 산책",
        "items": [
          "더위가 오르기 전인 이른 아침이 걷기에 가장 좋아요. 건기에는 낮 30℃ 안팎이지만 3~5월에는 40℃까지 올라요.",
          "탈랏사오(아침 시장)에서는 1층에서 직물과 전자제품, 2층에서 의류와 금은방을 볼 수 있어요. 전자제품과 브랜드 상품은 가품이 많다는 경고가 있으니 사는 물건은 신중히 고르세요.",
          "시장에서는 흥정으로 10~33% 정도 깎을 수 있다고 해요. 먼저 둘러보고 비교한 뒤에 사는 것이 좋아요.",
          "아침 식사와 카페는 숙소 근처나 강변 쪽에서 찾으면 편해요. 이 사이트의 업체 목록에서 식당·카페를 찾아볼 수 있어요."
        ]
      },
      {
        "emoji": "🛕",
        "title": "낮 — 사원과 기념물",
        "items": [
          "탓루앙(Pha That Luang)은 라오스의 상징이자 가장 중요한 종교 건축물이에요. 3층으로 된 금빛 탑이고, 자료에는 매일 08:00~17:00 운영이라고 적혀 있어요. 중심가에서 떨어져 있으니 툭툭으로 가는 것이 편해요.",
          "빠뚜싸이(Patuxai)는 란쌍로 끝에 있는 승리의 문이에요. 1957년에 짓기 시작해 1968년에 완성된 기념물이라고 해요.",
          "일부 사원은 5,000낍 안팎의 입장료를 받고 08:00~16:00(점심시간 휴무)에 열어요. 입장료가 없는 곳은 작은 시주를 하면 좋아해요.",
          "사원마다 규칙이 달라요. 어깨와 무릎을 가리는 옷차림이 무난하니, 들어가기 전에 입구 안내를 확인하세요."
        ]
      },
      {
        "emoji": "🕊️",
        "title": "오후 — 코프(COPE) 방문자 센터",
        "items": [
          "코프(COPE) 방문자 센터는 전쟁 때 남은 불발탄 피해와 재활 치료를 소개하는 곳이에요. 무료이고 모든 연령이 볼 수 있어요.",
          "더운 한낮에 실내에서 쉬면서 이 나라의 역사를 만나기 좋은 일정이에요. 무거운 주제라서 시간 여유를 두고 가세요."
        ]
      },
      {
        "emoji": "🌇",
        "title": "저녁 — 메콩강변 노을",
        "items": [
          "메콩강변에서 맥주 한 잔 하며 노을을 보는 것이 비엔티안의 대표 즐길 거리예요.",
          "강변 식당 앞에서는 툭툭 요금을 높게 부르는 일이 많아요. 몇 블록만 걸어 나가면 훨씬 싸져요.",
          "저녁은 라오 음식으로 드셔 보세요. 찹쌀밥(카오니아오)에 라프나 라오 소시지를 곁들이는 식사가 대표적이에요. 입맛에 맞는 곳은 업체 목록의 후기를 참고하세요."
        ]
      },
      {
        "emoji": "🌙",
        "title": "밤 — 강변 야시장",
        "items": [
          "해가 진 뒤에는 강변 야시장을 걸어 보세요. 열리는 시간은 날씨와 계절에 따라 달라질 수 있어서 가기 전에 확인하는 것이 좋아요.",
          "밤에는 가방 날치기를 특히 조심하세요. 카페 앞 의자나 자전거 바구니에 가방을 두지 마세요.",
          "숙소로 돌아갈 때 타는 툭툭은 타기 전에 요금을 먼저 정하세요. 짧은 거리는 1인 10,000낍 안팎이 적당하다고 해요."
        ]
      },
      {
        "emoji": "⏱️",
        "title": "하루 일정표 (예시)",
        "items": [
          "이른 아침: 탈랏사오 시장 구경과 아침 식사",
          "오전: 탓루앙 (툭툭 이동)",
          "점심 후: 코프 방문자 센터와 빠뚜싸이",
          "저녁: 메콩강변에서 노을 보며 식사",
          "밤: 강변 야시장 산책 후 숙소로 이동",
          "하루에 다 돌기 힘들면 탓루앙과 코프만 남기고 나머지는 다음 날로 미루세요."
        ]
      }
    ],
    "warning": "이 글의 시간·입장료·요금은 자료 기준이라 바뀔 수 있어요. 문 닫는 날이나 행사로 시간이 달라지기도 하니 가기 전에 현지에서 확인하세요. 가방 날치기에 주의하고, 툭툭은 타기 전에 요금을 정하세요.",
    "sources": [
      {
        "label": "위키보야지 \"Vientiane\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
        "url": "https://en.wikivoyage.org/wiki/Vientiane"
      },
      {
        "label": "위키백과 \"Patuxai\" (CC BY-SA 4.0) — 건립 시기",
        "url": "https://en.wikipedia.org/wiki/Patuxai"
      }
    ],
    "checkedOn": "2026-12-24"
  },
  {
    "slug": "luang-prabang",
    "icon": "i-lucide-castle",
    "title": "루앙프라방 여행 정보",
    "summary": "유네스코 세계유산 도시 루앙프라방의 볼거리, 가는 방법, 먹거리, 주의사항을 정리합니다.",
    "emoji": "/emoji/luang-prabang.webp",
    "tone": "peach",
    "cover": "/images/places/luang-prabang-cover.jpg",
    "coverCredit": {
      "author": "Jakub Hałun",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171111_Luang_Prabang_1466_DxO.jpg"
    },
    "gallery": [
      {
        "src": "/images/places/luang-prabang-1.webp",
        "alt": "꽝시 폭포의 에메랄드빛 물",
        "caption": "꽝시 폭포",
        "credit": {
          "author": "Balon Greyjoy",
          "license": "Public domain",
          "licenseUrl": "https://commons.wikimedia.org/wiki/File:20191212_Kuang_Si_Falls_cascading_falls-1.jpg",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:20191212_Kuang_Si_Falls_cascading_falls-1.jpg"
        }
      },
      {
        "src": "/images/places/luang-prabang-2.webp",
        "alt": "하우 파방 사원",
        "caption": "하우 파방(Haw Pha Bang) 사원",
        "credit": {
          "author": "Jakub Hałun",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171111_Haw_Pha_Bang_Temple_Luang_Prabang_1329_DxO.jpg"
        }
      }
    ],
    "keyPoints": [
      "유네스코 세계유산 도시예요. 구시가가 길이 1.5km, 폭 500m라 걸어서 다닐 수 있어요",
      "가장 큰 볼거리는 도시 남쪽 29km의 꽝시 폭포와 푸시 언덕이에요",
      "새벽 탁발은 조용히 거리를 두고 보는 것이 예절이에요"
    ],
    "linkGroups": [
      {
        "emoji": "🗺️",
        "title": "하루 코스로 둘러보기",
        "items": [
          {
            "slug": "luang-prabang-day",
            "label": "루앙프라방 하루 코스",
            "note": "새벽 탁발부터 강변 저녁까지, 걸어서 이어지는 순서"
          }
        ]
      }
    ],
    "sections": [
      {
        "emoji": "🏯",
        "title": "도시 한눈에",
        "items": [
          "루앙프라방은 라오스의 옛 수도예요. 전통 목조 가옥과 프랑스풍 건물, 금빛 지붕의 사원이 어우러져 있고, 두 강이 도시를 거의 감싸고 있어요.",
          "유네스코가 관광객이 몰리는 압력을 관리하는 데 깊이 관여하고 있어요. 큰길의 식당은 고급 여행자 위주이고, 더 현지다운 가게는 메콩강변에서 찾을 수 있어요.",
          "2월 말~4월에는 화전 농업 연기로 하늘이 뿌옇고 눈과 목이 불편할 수 있어요."
        ]
      },
      {
        "emoji": "🛕",
        "title": "볼거리",
        "items": [
          "푸시 언덕: 걸어서만 오를 수 있고, 올라가면 도시와 강이 한눈에 보여요.",
          "왕궁 박물관(하우캄): 08:00~11:30, 13:30~16:00에 열어요. 사진·영상 촬영과 가방, 신발은 들고 들어갈 수 없고 보관함이 있어요.",
          "탁발(새벽 공양): 매일 05:00~06:00에 스님들이 거리에서 쌀 공양을 받아요. 일부 상인이 오래되거나 상한 음식을 팔아 스님들이 아픈 적도 있다고 해요. 참여하려면 음식을 직접 준비하고, 사진을 마구 찍거나 가까이 서서 플래시를 터뜨리지 말고 멀리서 조용히 지켜보세요.",
          "꽝시 폭포: 시내에서 남쪽으로 29km, 차로 약 45분이에요. 석회암 계단을 따라 물이 흘러내리고, 물색은 우윳빛 푸른색에서 짙은 청록색까지 다양해요. 폭우 뒤에는 갈색이 되기도 해요. 수영할 수 있는 웅덩이가 세 곳 있어요."
        ]
      },
      {
        "emoji": "🚆",
        "title": "가는 방법",
        "items": [
          "기차: 가장 빠르고 편한 방법이에요. 역은 구시가에서 동쪽으로 12km 떨어져 있고, 비엔티안에서 약 2시간이 걸려요. 시내 표 판매소는 표 한 장당 20,000낍의 수수료가 있고, 역에서 시내까지 공용 버스는 40,000낍(고정, 자료 기준)이에요.",
          "공항: 시내에서 북쪽으로 4km예요. 택시는 1~2명 기준 정액 80,000낍(2022년 12월 기준)이라는 안내가 있고, 도착장에 ATM이 있어요.",
          "버스: 터미널이 두 곳이에요. 여행사나 호텔에서 사면 터미널 창구보다 최대 100,000낍 비쌀 수 있어요. 방비엥까지는 6~7시간 걸리고 길이 매우 구불구불해서 기차를 권해요.",
          "슬로보트(메콩강): 시속 20~30km로 천천히 가요. 선착장이 시내에서 멀어서 공유 툭툭(40,000낍, 2024년 12월 기준)을 타야 해요."
        ]
      },
      {
        "emoji": "🚲",
        "title": "시내 이동",
        "items": [
          "구시가는 걸어서 충분하고, 평지라 자전거도 좋아요(하루 약 60,000낍 안내). 다만 차가 늘어서 위험할 때가 있어요.",
          "툭툭은 요금을 먼저 흥정하고, 로카(Loca) 호출 앱도 쓸 수 있어요.",
          "꽝시 폭포까지는 그린 버스(편도 45,000낍, 왕복 90,000낍, 2025년 10월 기준)가 편해요."
        ]
      },
      {
        "emoji": "🍜",
        "title": "먹거리",
        "items": [
          "큰길과 강변에 식당이 늘어서 있고, 시장 노점에서는 바게트, 크레페, 팬케이크를 값싸게 먹을 수 있어요.",
          "맥주 라오는 큰 병 45,000낍, 작은 병 35,000낍 안팎이에요. 가게마다 음식 값 차이가 크니 먼저 가격을 물어보세요.",
          "카이팬: 메콩강 김을 말려 참깨와 고추로 맛을 낸 간식이에요. 날것이 아니라 기름에 살짝 튀겨 먹어야 맛있어요.",
          "어람: 허브와 향신료(사칸)를 넣은 순한 돼지고기 스튜로, 얼얼한 향이 특징이에요. 라오식 튀김 스프링롤도 추천받아요."
        ]
      }
    ],
    "warning": "스쿠터 사고가 관광객 사이에서 많아요. 운전 경험이 없다면 빌리지 마세요. 자동변속 오토바이는 가파른 언덕에서 멈출 수 있어요. 심한 병이나 부상은 방콕에서 치료받는 것이 낫다는 안내가 있어요.",
    "sources": [
      {
        "label": "위키보야지 \"Luang Prabang\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
        "url": "https://en.wikivoyage.org/wiki/Luang_Prabang"
      }
    ],
    "checkedOn": "2026-12-05"
  },
  {
    "slug": "luang-prabang-day",
    "icon": "i-lucide-castle",
    "title": "루앙프라방 하루 코스",
    "summary": "새벽 탁발부터 왕궁 박물관, 푸시 언덕, 강변 저녁까지 하루에 둘러보는 순서를 정리했어요.",
    "emoji": "/emoji/luang-prabang.webp",
    "tone": "peach",
    "cover": "/images/places/luang-prabang-cover.jpg",
    "coverCredit": {
      "author": "Jakub Hałun",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171111_Luang_Prabang_1466_DxO.jpg"
    },
    "gallery": [
      {
        "src": "/images/places/luang-prabang-2.webp",
        "alt": "하우 파방 사원",
        "caption": "하우 파방(Haw Pha Bang) 사원",
        "credit": {
          "author": "Jakub Hałun",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171111_Haw_Pha_Bang_Temple_Luang_Prabang_1329_DxO.jpg"
        }
      },
      {
        "src": "/images/places/luang-prabang-1.webp",
        "alt": "꽝시 폭포의 에메랄드빛 물",
        "caption": "꽝시 폭포",
        "credit": {
          "author": "Balon Greyjoy",
          "license": "Public domain",
          "licenseUrl": "https://commons.wikimedia.org/wiki/File:20191212_Kuang_Si_Falls_cascading_falls-1.jpg",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:20191212_Kuang_Si_Falls_cascading_falls-1.jpg"
        }
      }
    ],
    "keyPoints": [
      "구시가는 길이 1.5km, 폭 500m라 하루 일정 대부분을 걸어서 이어 갈 수 있어요",
      "새벽 탁발은 05:00~06:00에 있고, 조용히 멀리서 지켜보는 것이 예절이에요",
      "꽝시 폭포는 시내에서 29km라 반나절이 따로 필요해요. 하루 일정에 넣을지 먼저 정하세요"
    ],
    "linkGroups": [
      {
        "emoji": "📚",
        "title": "함께 보면 좋은 가이드",
        "items": [
          {
            "slug": "luang-prabang",
            "label": "루앙프라방 여행 정보",
            "note": "가는 방법·교통·먹거리"
          },
          {
            "slug": "north-laos",
            "label": "북부 라오스 한눈에 보기",
            "note": "도시 사이 이동 경로와 요금"
          },
          {
            "slug": "prices",
            "label": "물가",
            "note": "여행 경비 가늠하기"
          },
          {
            "slug": "health",
            "label": "건강·병원",
            "note": "아플 때 대처"
          }
        ]
      }
    ],
    "sections": [
      {
        "emoji": "🌄",
        "title": "새벽 — 탁발 지켜보기",
        "items": [
          "탁발(새벽 공양)은 매일 05:00~06:00에 스님들이 거리에서 쌀 공양을 받는 의식이에요.",
          "참여하려면 음식을 직접 준비하세요. 일부 상인이 오래되거나 상한 음식을 팔아 스님들이 아픈 적도 있다고 해요.",
          "사진을 마구 찍거나 가까이 서서 플래시를 터뜨리지 말고, 멀리서 조용히 지켜보세요."
        ]
      },
      {
        "emoji": "🥖",
        "title": "아침 — 시장 노점",
        "items": [
          "시장 노점에서 바게트, 크레페, 팬케이크를 값싸게 먹을 수 있어요.",
          "탁발을 본 뒤라면 일찍 문 여는 노점에서 가볍게 먹고 숙소에서 잠깐 쉬었다 나오는 것도 좋아요."
        ]
      },
      {
        "emoji": "🏛️",
        "title": "오전 — 왕궁 박물관과 사원",
        "items": [
          "왕궁 박물관(하우캄)은 08:00~11:30, 13:30~16:00에 열어요. 점심시간에는 닫으니 오전 안에 가는 것이 좋아요.",
          "사진·영상 촬영과 가방, 신발은 들고 들어갈 수 없고 보관함이 있어요.",
          "구시가는 길이 1.5km, 폭 500m라 걸어서 충분해요. 사원은 걷다가 마주치는 곳을 편하게 들러 보세요."
        ]
      },
      {
        "emoji": "⛰️",
        "title": "오후 — 푸시 언덕",
        "items": [
          "푸시 언덕은 걸어서만 오를 수 있고, 올라가면 도시와 강이 한눈에 보여요.",
          "더운 시간은 피하고, 물을 챙겨 가세요. 2월 말~4월에는 화전 농업 연기로 하늘이 뿌옇고 눈과 목이 불편할 수 있어요."
        ]
      },
      {
        "emoji": "🍽️",
        "title": "저녁 — 강변에서 먹기",
        "items": [
          "큰길의 식당은 고급 여행자 위주이고, 더 현지다운 가게는 메콩강변에서 찾을 수 있어요.",
          "가게마다 음식 값 차이가 크니 먼저 가격을 물어보세요. 맥주 라오는 큰 병 45,000낍, 작은 병 35,000낍 안팎이에요.",
          "카이팬은 메콩강 김을 말려 참깨와 고추로 맛을 낸 간식이에요. 날것이 아니라 기름에 살짝 튀겨 먹어야 맛있어요.",
          "어람은 허브와 향신료(사칸)를 넣은 순한 돼지고기 스튜로, 얼얼한 향이 특징이에요."
        ]
      },
      {
        "emoji": "💦",
        "title": "하루 더 있다면 — 꽝시 폭포",
        "items": [
          "꽝시 폭포는 시내에서 남쪽으로 29km, 차로 약 45분이에요. 반나절은 잡으세요.",
          "석회암 계단을 따라 물이 흘러내리고, 폭우 뒤에는 물이 갈색이 되기도 해요. 수영할 수 있는 웅덩이가 세 곳 있어요.",
          "그린 버스는 편도 45,000낍, 왕복 90,000낍이에요(2025년 10월 기준)."
        ]
      },
      {
        "emoji": "⏱️",
        "title": "하루 일정표 (예시)",
        "items": [
          "05:00~06:00: 탁발을 멀리서 지켜보기",
          "아침: 시장 노점에서 가벼운 식사",
          "오전: 왕궁 박물관(11:30 전에 나오기)과 구시가 산책",
          "오후: 푸시 언덕",
          "저녁: 메콩강변에서 식사",
          "꽝시 폭포를 넣으려면 오전~낮을 폭포에 쓰고 푸시 언덕은 다음 날로 미루세요."
        ]
      }
    ],
    "warning": "이 글의 시간·요금은 자료 기준이라 바뀔 수 있어요. 문 닫는 날이나 행사로 시간이 달라지기도 하니 가기 전에 현지에서 확인하세요. 스쿠터 사고가 관광객 사이에서 많아요. 운전 경험이 없다면 빌리지 마세요.",
    "sources": [
      {
        "label": "위키보야지 \"Luang Prabang\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
        "url": "https://en.wikivoyage.org/wiki/Luang_Prabang"
      }
    ],
    "checkedOn": "2026-12-24"
  },
  {
    "slug": "vang-vieng",
    "icon": "i-lucide-mountain",
    "title": "방비엥 여행 정보",
    "summary": "비엔티안과 루앙프라방 사이 남송강변의 모험 여행지 방비엥의 가는 방법, 동굴과 라군, 튜빙, 그리고 꼭 알아야 할 안전·마약 주의점을 정리합니다.",
    "emoji": "/emoji/vang-vieng.webp",
    "tone": "mint",
    "cover": "/images/places/vang-vieng-cover.jpg",
    "coverCredit": {
      "author": "James Shannon",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/File:Nam_song_river_vang_vieng.jpg",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nam_song_river_vang_vieng.jpg"
    },
    "gallery": [
      {
        "src": "/images/places/vang-vieng-1.webp",
        "alt": "남쏭강의 붉은 철교와 산",
        "caption": "남쏭강의 붉은 철교",
        "credit": {
          "author": "Basile Morin",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Red_metal_bridge_over_the_Nam_Song_River_front_view_in_Vang_Vieng_Laos.jpg"
        }
      },
      {
        "src": "/images/places/vang-vieng-2.webp",
        "alt": "해 질 무렵의 방비엥 마을",
        "caption": "해 질 무렵의 방비엥",
        "credit": {
          "author": "Shenzybaby",
          "license": "CC0",
          "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vang_Vieng_skyline_at_dusk_2026_06_07.jpg"
        }
      },
      {
        "src": "/images/places/vang-vieng-3.webp",
        "alt": "석회암 산을 배경으로 한 주황색 현수교",
        "caption": "탐장 다리와 석회암 산",
        "credit": {
          "author": "Christophe95",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tham_Jang_bridge.jpg"
        }
      },
      {
        "src": "/images/places/vang-vieng-4.webp",
        "alt": "튜브를 타고 남송강을 내려가는 사람들",
        "caption": "남송강 튜빙",
        "credit": {
          "author": "Christophe95",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tubing_in_Vang_Vieng.jpg"
        }
      },
      {
        "src": "/images/places/vang-vieng-5.webp",
        "alt": "남송강가의 카약과 카약을 준비하는 사람들",
        "caption": "남송강 카약",
        "credit": {
          "author": "Christophe95",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Kayaking_in_Vang_Vieng.jpg"
        }
      }
    ],
    "keyPoints": [
      "방비엥은 비엔티안과 루앙프라방 사이 남송강변의 작은 마을로, 석회암 산과 동굴, 카약, 라군을 즐기는 '모험의 수도'예요. 2014년 단속 뒤 술 파티 중심에서 다양한 야외 활동으로 바뀌었어요",
      "고속철도 방비엥역은 시내에서 북쪽으로 약 3km예요. 역 앞 미니밴은 40,000낍이지만 조금 걸어 나가면 20,000낍, 큰 도로에서는 10,000낍까지 내려간다고 해요(자료 기준)",
      "안전이 가장 중요해요. 2024년 가짜 술로 6명이 메탄올 중독으로 숨졌고, 마약은 불법이에요. 경찰에 걸리면 여권을 잡히고 300만~500만 낍 벌금을 내는 일이 있다고 해요(자료 기준)"
    ],
    "linkGroups": [
      {
        "emoji": "🗺️",
        "title": "하루 코스로 둘러보기",
        "items": [
          {
            "slug": "vang-vieng-day",
            "label": "방비엥 하루 코스",
            "note": "블루 라군부터 선셋 힐까지, 하루에 고르는 순서"
          }
        ]
      }
    ],
    "sections": [
      {
        "emoji": "🏞️",
        "title": "어떤 곳일까요",
        "items": [
          "한때는 비엔티안과 루앙프라방 사이 버스 정류장에 가까웠지만, 지금은 그 자체가 목적지가 됐어요. 배낭여행자 코스에서 빠지지 않는 곳이에요.",
          "2014년부터 튜빙과 술 위주에서 동굴 탐험, 카약, 짚라인, 열기구, 패러모터, 폭포·라군 수영, 오프로드 버기, 아이용 포니 트레킹 같은 야외 활동으로 넓어졌어요. 시내 곳곳에 투어 회사가 있어요.",
          "밤 문화는 여전히 활발해서 일부 구역은 시끄러운 배낭여행자 거리예요.",
          "우기(5~10월)에는 강물이 흙탕물에 유속이 빨라지고 결막염에 걸릴 위험이 높아져요. 대신 모든 게 푸르고 여행자가 줄어요."
        ]
      },
      {
        "emoji": "🛟",
        "title": "튜빙은 지금은 이래요",
        "items": [
          "튜빙은 시내에서 몇 km 상류에서 시작해 강변 '튜빙 바'를 거치며 내려오는 놀이였어요. 점심부터 시끄러운 음악과 술 게임이 이어졌어요.",
          "2014년까지는 평균 한 달에 두 명꼴로 관광객이 술과 익사 관련 사고로 숨졌고, 몇 나라와 외교 마찰도 있었어요. 2014년 정부가 강변 바 상당수를 닫으면서 분위기가 크게 바뀌었어요.",
          "지금은 훨씬 차분하고 정돈된 방식으로 해요. 위험한 높은 도약대와 그네, 미끄럼틀 일부가 철거됐지만, 상식은 여전히 필요해요.",
          "12~14시쯤 출발하면 적당해요. 그보다 이르면 다들 자고 있어요. 튜브는 18시까지 반납해야 하고 늦으면 보증금에서 20,000낍이 빠져요. 겨울에는 16시부터 쌀쌀하니 일찍 시작하세요.",
          "바에서 쉬는 동안 튜브를 도난당할 수 있어요. 튜브가 쌓이는 모습을 살피고, 처음 몇 곳 바에서 특히 조심하세요.",
          "술을 마셨다면 강에 들어가지 마세요. 남송강은 바 직원이 바위를 치운 곳 말고는 깊지 않고, 물살도 센 곳이 많아요. 남을 밀어 넣지 마세요. 그러다 숨진 사람이 있어요."
        ]
      },
      {
        "emoji": "🚆",
        "title": "가는 방법",
        "items": [
          "철도: 라오스–중국 고속철도가 가장 빠르고 편해요. 쿤밍과는 10시간이고, 루앙프라방과 비엔티안과도 이어져요.",
          "방비엥역은 시내에서 북쪽 3km예요. 역에서 숙소까지 미니밴이나 초록 미니버스는 40,000낍인데 바가지예요. 역에서 조금 걸어 나가면 20,000낍, 남북 큰 도로에서는 10,000낍까지 내려간다고 해요. 택시는 100,000낍쯤이에요(자료상 2026년 11월).",
          "버스: 비엔티안에서 13번 국도로 새 고속도로 덕에 1시간 30분~2시간, 180,000~200,000낍이에요. 루앙프라방까지는 6~8시간이에요. 멀미가 있으면 미니밴보다 느린 버스가 훨씬 나아요. 폰사반행 미니밴도 있어요.",
          "북부 버스터미널은 주로 미니버스가 서요. 거기까지 갈 이유는 별로 없어요. 숙소에서 예약하는 게 가격이 비슷하거나 낫고 숙소 픽업이 포함돼요. 남부 터미널은 지금은 거의 쓰지 않아요(자료상 2026년 12월).",
          "차량: 13번 국도는 두 차선 포장도로예요. 방비엥~루앙프라방은 산길로 풍경이 멋지지만 길 상태가 좋지 않고, 방비엥~비엔티안은 평탄하고 상태가 아주 좋아요(자료상 2025년 1월).",
          "비엔티안에서 온 버스는 옛 활주로(지금은 자갈 공터)나 큰길 호텔 앞에 내려 줘요. 북쪽에서 오는 버스는 시내 북쪽 2km의 새 터미널에 서요."
        ]
      },
      {
        "emoji": "🛵",
        "title": "시내에서 다니기",
        "items": [
          "마을이 작아서 걸어서 다 닿아요. 강가의 섬과 방갈로까지도 걸어서 10분쯤이에요.",
          "자전거는 반나절~하루 60,000낍, 24시간 80,000낍 정도예요(2025년 11월). 전동 스쿠터는 150,000낍이에요.",
          "오토바이는 아침부터 저녁까지 150,000낍쯤이고 종일은 조금 더 해요(2026년 말 기준). 빌리기 전에 상태와 계약서를 꼼꼼히 확인하세요. 정상 마모로 고장 나도 전부 내 책임이라는 조건이 많아요.",
          "여권이나 큰돈을 맡기라고 해요. 방비엥 군 밖으로는 나가지 못하게 하는 곳이 많아서 25km 넘게는 못 간다고 생각하세요. 교통 규칙만 지키면 경찰은 보통 여행자를 건드리지 않는다고 해요.",
          "툭툭은 시내 어디든 1인 10,000낍이면 충분하고 튜빙 바까지도 같아요. 거스름돈을 잘못 주는 기사가 많으니 잔돈을 미리 맞추세요. 하루 전세는 2024년에 약 400,000낍이었어요. 호출 앱 Xanh도 시내에서 써요."
        ]
      },
      {
        "emoji": "⛰️",
        "title": "동굴과 라군, 전망대",
        "items": [
          "계곡 오토바이 투어: 지금 가장 많이 하는 일일 코스예요. 서쪽 큰 계곡을 도는 코스는 동굴, 수영장(라군), 하이킹, 전망대를 넣으면 50km쯤 돼요. 곳마다 입장료가 약 30,000낍이라 다 가면 비싸고 시간도 모자라요. 가고 싶은 곳만 고르세요.",
          "라군은 수준 차가 커요. 아주 조용하고 아름다운 곳도 있고, 큰 인공 수영장에 맥주 마시는 배낭여행자가 가득한 곳도 있어요(자료상 2026년 12월).",
          "탐푸캄(블루 라군): 시내 서쪽 7km, 8~18시예요. 석회암 동굴 아래 샘물이 모이는 호수예요. 수영과 로프 스윙을 할 수 있고, 잉어가 먹이를 받아먹어요. 위쪽 동굴은 대나무 사다리로 100m쯤 올라가면 '잠자는 황금 부처'와 석순이 나와요. 입장 10,000낍, 헤드랜턴 대여 10,000낍이에요.",
          "선셋 힐(파응언): 30분쯤 걷는 아주 가파른 길이에요. 계단, 난간, 줄이 잘 정비돼 있고 정상에서 360도 전망을 볼 수 있어요. 16~16:30에 입구에 도착하면 일몰에 맞춰 올라가요. 입장 10,000낍이고 신발은 튼튼한 걸로 신으세요.",
          "파뎅 동굴과 링 동굴: 강 건너 흰 깃발(쓰레기 봉지)을 따라 1.5km를 걸어가요. 입구 입장료는 10,000낍인데, 나올 때 가이드 50,000낍, 램프 1개당 50,000낍을 요구한다는 후기가 있어요. 들어가기 전에 요금을 확인하세요. 가장 작은 산의 사다리는 낡아서 위험해요.",
          "쌍 동굴: 조명이 잘돼 있고 계단이 있어 혼자 보기 편하지만, 입장료 15,000낍에 다리 통행료가 따로 붙어서 다른 동굴을 이미 봤다면 아깝다는 평이에요.",
          "낭우아캄 동굴은 블루 라군 쪽 동굴보다 낫다고 평가돼요. 입구가 좁지만 그 뒤로는 걷기 쉬워요. 길 안내 표지가 부정확해서 찾기 어려울 수 있어요.",
          "탐남(물 동굴): 시내 북쪽 15km 나다오 마을 근처예요. 튜브를 타고 동굴 안으로 들어가는 게 핵심이에요. 끝까지 15~30분, 돌아오는 데 같은 시간이 걸려요. 안에 밧줄이 두 개 있으니 둘 다 따라가세요. 물이 꽤 차요.",
          "카약: 튜빙과 같은 구간(더 상류의 덜 알려진 구간 포함)을 다녀요. 점심과 여러 동굴이 포함되고, 일부 동굴은 박쥐와 함께 걷는 데만 한 시간이 넘어요."
        ]
      },
      {
        "emoji": "🍽️",
        "title": "먹고 마시기",
        "items": [
          "식당 종류가 다양해요. 라오, 태국, 미국, 유럽, 한국, 중국, 인도 음식이 섞여 있고 팬케이크와 샌드위치 노점도 많아요. 더운 날 오래 둔 음식은 위생이 걱정되니 배탈에 주의하세요.",
          "푸드코트는 선택지가 많고 싸요. 입구 오른쪽 작은 가게에서 큰 비어라오를 30,000낍쯤에 팔아요(자료상 2025년 11월).",
          "예전에는 '해피' 쉐이크와 피자가 있었는데 지금은 거의 사라졌어요. 하지만 메뉴에 '해피', '스페셜', '엑스터시' 같은 말이 있으면 대마나 환각 버섯이 들었다고 생각하세요. 사복 경찰이 돌아다닌다고 해요.",
          "술은 비어라오가 어디에나 있고, 인기 있는 건 라오 위스키와 탄산음료를 섞은 플라스틱 양동이예요. 라오 위스키가 탄산음료보다 싸서 아주 독하고 금방 취해요.",
          "'섬'(The Island)의 바는 튜빙을 마친 사람들이 마지막에 모여요. 갑자기 결막염이라며 안약을 사려는 취한 관광객에게 정상가의 5배를 받는 일이 있어요. 대부분의 바는 자정에 문을 닫아요."
        ]
      },
      {
        "emoji": "🛏️",
        "title": "묵을 곳과 돈",
        "items": [
          "더블룸은 10달러부터이고, 돈을 내기 전에 방과 욕실을 꼭 보세요. 현지 분위기의 저렴한 곳은 시장 근처, 반짝이는 숙소는 큰길에 있어요.",
          "파티족이 많이 묵던 강가 섬 방갈로는 다리가 줄면서 대부분 문을 닫았어요.",
          "소유권과 부패 문제로 배낭여행자에게 피하라고 권하는 호스텔이 있다는 안내가 있어요. 예약 전에 최근 후기를 확인하세요.",
          "ATM은 주요 카드를 받는 곳이 늘었지만 현금이 자주 떨어져요. 마에스트로(마스터카드) 계열 카드만 되는 경우도 보고됐어요. 큰 건물의 BCEL 은행 ATM이 안전한 선택이고, 2층에서 환전도 좋은 환율로 해 줘요. 라오 개발은행도 환전과 카드 현금 서비스를 해요.",
          "관광 상품은 낍, 달러, 가끔 바트로 가격이 표시돼요. 식당과 숙소는 대부분 낍이에요.",
          "방수 가방(3·5·10리터)이 인기예요. 물 활동이 많아서 쓸모가 커요."
        ]
      },
      {
        "emoji": "⚠️",
        "title": "안전과 법",
        "items": [
          "해마다 수천 명이 무사히 다녀가지만, 야외 활동과 술, 약물이 겹쳐서 동남아에서 가장 위험한 여행지 중 하나로 꼽히기도 해요.",
          "큰길 인도에도 배수구로 이어지는 큰 구멍이 울타리 없이 뚫려 있어요. 밤에 특히 조심하세요.",
          "마을 병원은 기본 수준이에요. 큰 부상은 비엔티안으로, 가능하면 태국으로 가는 게 낫다고 해요.",
          "가짜 술: 2024년 방비엥에서 배낭여행자 6명이 가짜 술의 메탄올 중독으로 숨졌어요. 안전하게 하려면 믿을 만한 곳에서 산 술이나 비어라오만 드세요.",
          "마약은 라오스에서 불법이에요. 바와 식당의 '매직 메뉴'로 대마, 환각 버섯, 아편이 공공연히 팔리는 곳도 있지만 안전하지 않아요. 야바(메스암페타민과 카페인)는 중독성이 아주 강하고 다른 물질이 섞여 있을 수 있어요.",
          "사복 경찰이 대마를 피운 관광객을 경찰서로 데려가는 일이 잦아요. 보통 여권을 압수하고 300만~500만 낍의 벌금을 낸 뒤에야 돌려받아요(자료 기준). 처벌 수위는 상황에 따라 달라요.",
          "결막염: 강이나 다른 사람에게서 옮는 '방비엥 역병'이에요. 피곤하고 눈이 잘 안 떠지면 바로 안약을 사세요. 늦은 밤 안약 값은 최대 20,000낍 정도예요. 일주일 넘게 가면 병원에 가세요.",
          "택시 보트 사기: 튜빙 후 춥고 어두워지면 10,000낍에 데려다준다는 배가 있어요. 중간에 멈춰서 엔진을 떼고 가 버리고, 대기 중인 툭툭에 비싼 값을 내게 만들어요. 아니면 걸어서 돌아가야 해요.",
          "세탁소 저울을 조작해 빨랫감 무게와 요금을 두 배 넘게 부풀리는 일이 흔해요."
        ]
      },
      {
        "emoji": "➡️",
        "title": "다음 행선지",
        "items": [
          "다음 목적지는 보통 루앙프라방이나 비엔티안이에요. 비엔티안은 버스, 루앙프라방은 기차를 타세요.",
          "오토바이를 빌려 싸이솜분주 쪽으로 모험해 볼 수도 있어요.",
          "강을 따라 카약으로 비엔티안까지 가는 상품은 170,000~220,000낍이에요. 이른 아침에 출발해 18시쯤 도착하는데, 대부분은 차로 이동하고 160km 전부를 카약으로 가는 건 아니에요.",
          "베트남행 버스는 예상보다 오래 걸리기로 악명이 높아요. 산사태와 교통 체증으로 이틀까지 걸리기도 해요.",
          "방비엥이 좋았다면 하노이 남쪽 닌빈도 비슷한 석회암 풍경이에요."
        ]
      }
    ],
    "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 마약과 술은 법·안전 문제가 크니 현지 최신 상황과 대사관 안내를 먼저 확인하세요.",
    "sources": [
      {
        "label": "위키보야지 \"Vang Vieng\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
        "url": "https://en.wikivoyage.org/wiki/Vang_Vieng"
      }
    ],
    "checkedOn": "2026-12-11"
  },
  {
    "slug": "vang-vieng-day",
    "icon": "i-lucide-mountain",
    "title": "방비엥 하루 코스",
    "summary": "블루 라군과 동굴, 튜빙, 선셋 힐 중에서 하루에 고르는 순서와 꼭 지킬 안전 수칙을 정리했어요.",
    "emoji": "/emoji/vang-vieng.webp",
    "tone": "mint",
    "cover": "/images/places/vang-vieng-cover.jpg",
    "coverCredit": {
      "author": "James Shannon",
      "license": "Public domain",
      "licenseUrl": "https://commons.wikimedia.org/wiki/File:Nam_song_river_vang_vieng.jpg",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nam_song_river_vang_vieng.jpg"
    },
    "gallery": [
      {
        "src": "/images/places/vang-vieng-4.webp",
        "alt": "튜브를 타고 남송강을 내려가는 사람들",
        "caption": "남송강 튜빙",
        "credit": {
          "author": "Christophe95",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tubing_in_Vang_Vieng.jpg"
        }
      },
      {
        "src": "/images/places/vang-vieng-3.webp",
        "alt": "석회암 산을 배경으로 한 주황색 현수교",
        "caption": "탐장 다리와 석회암 산",
        "credit": {
          "author": "Christophe95",
          "license": "CC BY-SA 4.0",
          "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tham_Jang_bridge.jpg"
        }
      },
      {
        "src": "/images/places/vang-vieng-2.webp",
        "alt": "해 질 무렵의 방비엥 마을",
        "caption": "해 질 무렵의 방비엥",
        "credit": {
          "author": "Shenzybaby",
          "license": "CC0",
          "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
          "sourceUrl": "https://commons.wikimedia.org/wiki/File:Vang_Vieng_skyline_at_dusk_2026_06_07.jpg"
        }
      }
    ],
    "keyPoints": [
      "마을이 작아서 걸어서 다닐 수 있어요. 블루 라군은 시내에서 서쪽으로 7km예요",
      "하루에 튜빙과 선셋 힐을 모두 넣기는 빠듯해요. 둘 중 하나를 고르세요",
      "술은 믿을 만한 곳에서만 드세요. 2024년 가짜 술로 6명이 숨졌고, 마약은 불법이에요"
    ],
    "linkGroups": [
      {
        "emoji": "📚",
        "title": "함께 보면 좋은 가이드",
        "items": [
          {
            "slug": "vang-vieng",
            "label": "방비엥 여행 정보",
            "note": "가는 방법·시내 교통·안전"
          },
          {
            "slug": "vientiane-day",
            "label": "비엔티안 하루 코스",
            "note": "방비엥 가기 전후에 들르기 좋아요"
          },
          {
            "slug": "luang-prabang-day",
            "label": "루앙프라방 하루 코스",
            "note": "다음 행선지로 많이 가요"
          },
          {
            "slug": "health",
            "label": "건강·병원",
            "note": "아플 때 대처"
          }
        ]
      }
    ],
    "sections": [
      {
        "emoji": "🌅",
        "title": "아침 — 이동 수단 정하기",
        "items": [
          "마을이 작아서 걸어서 다 닿지만, 블루 라군까지는 7km라 이동 수단이 필요해요.",
          "자전거는 반나절~하루 60,000낍, 24시간 80,000낍 정도예요(2025년 11월). 툭툭은 시내 어디든 1인 10,000낍이면 충분하다고 해요. 거스름돈을 잘못 주는 기사가 많으니 잔돈을 미리 맞추세요.",
          "오토바이를 빌린다면 상태와 계약서를 꼼꼼히 확인하세요. 정상 마모로 고장 나도 전부 내 책임이라는 조건이 많아요. 운전 경험이 없다면 빌리지 마세요.",
          "물 활동이 많아서 방수 가방(3·5·10리터)이 쓸모가 커요."
        ]
      },
      {
        "emoji": "💧",
        "title": "오전 — 탐푸캄(블루 라군)",
        "items": [
          "탐푸캄은 시내 서쪽 7km에 있고 08:00~18:00에 열어요. 석회암 동굴 아래 샘물이 모이는 호수예요.",
          "수영과 로프 스윙을 할 수 있고, 잉어가 먹이를 받아먹어요. 입장은 10,000낍이에요.",
          "위쪽 동굴은 대나무 사다리로 100m쯤 올라가면 '잠자는 황금 부처'와 석순이 나와요. 헤드랜턴 대여는 10,000낍이에요.",
          "라군마다 수준 차가 커요. 아주 조용하고 아름다운 곳도 있고, 큰 인공 수영장에 맥주 마시는 배낭여행자가 가득한 곳도 있어요."
        ]
      },
      {
        "emoji": "🍽️",
        "title": "점심 — 시내에서 먹기",
        "items": [
          "식당 종류가 다양해요. 라오, 태국, 미국, 유럽, 한국, 중국, 인도 음식이 섞여 있고 팬케이크와 샌드위치 노점도 많아요.",
          "푸드코트는 선택지가 많고 싸요. 입구 오른쪽 작은 가게에서 큰 비어라오를 30,000낍쯤에 팔아요(2025년 11월 기준).",
          "더운 날 오래 둔 음식은 위생이 걱정되니 배탈에 주의하세요."
        ]
      },
      {
        "emoji": "🛟",
        "title": "오후 ① — 튜빙",
        "items": [
          "12~14시쯤 출발하면 적당해요. 그보다 이르면 다들 자고 있어요.",
          "튜브는 18시까지 반납해야 하고 늦으면 보증금에서 20,000낍이 빠져요. 겨울에는 16시부터 쌀쌀하니 일찍 시작하세요.",
          "바에서 쉬는 동안 튜브를 도난당할 수 있어요. 처음 몇 곳 바에서 특히 조심하세요.",
          "술을 마셨다면 강에 들어가지 마세요. 남송강은 깊지 않은 곳이 많고 물살도 센 곳이 많아요. 남을 밀어 넣지 마세요.",
          "튜빙 후 춥고 어두울 때 10,000낍에 데려다준다는 보트는 조심하세요. 중간에 멈춰서 엔진을 떼고 가 버리는 사기가 있어요."
        ]
      },
      {
        "emoji": "🌇",
        "title": "오후 ② — 선셋 힐 (튜빙 대신)",
        "items": [
          "선셋 힐(파응언)은 30분쯤 걷는 아주 가파른 길이에요. 계단, 난간, 줄이 잘 정비돼 있고 정상에서 360도 전망을 볼 수 있어요.",
          "16~16:30에 입구에 도착하면 일몰에 맞춰 올라가요. 입장은 10,000낍이고, 신발은 튼튼한 걸로 신으세요.",
          "튜빙을 하면 18시까지 튜브를 반납해야 해서 같은 날 선셋 힐까지 넣기는 빠듯해요. 하나를 고르는 것을 권해요."
        ]
      },
      {
        "emoji": "🌙",
        "title": "저녁 — 시내에서 마무리",
        "items": [
          "술은 비어라오가 어디에나 있어요. 라오 위스키를 탄산음료와 섞은 양동이는 아주 독하고 금방 취해요.",
          "2024년 방비엥에서 배낭여행자 6명이 가짜 술의 메탄올 중독으로 숨졌어요. 믿을 만한 곳에서 산 술이나 비어라오만 드세요.",
          "대부분의 바는 자정에 문을 닫아요.",
          "큰길 인도에도 배수구로 이어지는 큰 구멍이 울타리 없이 뚫려 있어요. 밤에 특히 조심하세요."
        ]
      },
      {
        "emoji": "⚠️",
        "title": "하루 동안 꼭 지킬 것",
        "items": [
          "마약은 라오스에서 불법이에요. 메뉴에 '해피', '스페셜', '엑스터시' 같은 말이 있으면 대마나 환각 버섯이 들었다고 생각하고 시키지 마세요.",
          "사복 경찰이 대마를 피운 관광객을 경찰서로 데려가는 일이 잦아요. 보통 여권을 압수하고 300만~500만 낍의 벌금을 낸 뒤에야 돌려받아요(자료 기준).",
          "피곤하고 눈이 잘 안 떠지면 결막염일 수 있어요. 바로 안약을 사고, 일주일 넘게 가면 병원에 가세요.",
          "마을 병원은 기본 수준이에요. 큰 부상은 비엔티안으로, 가능하면 태국으로 가는 게 낫다고 해요."
        ]
      },
      {
        "emoji": "⏱️",
        "title": "하루 일정표 (예시)",
        "items": [
          "아침: 자전거나 툭툭 정하기, 방수 가방 챙기기",
          "오전: 탐푸캄(블루 라군)에서 수영과 동굴",
          "점심: 시내 푸드코트에서 식사",
          "오후: 튜빙(12~14시 출발, 18시 전 반납) 또는 선셋 힐(16~16:30 입구 도착) 중 하나",
          "저녁: 시내에서 식사, 술은 믿을 만한 곳에서",
          "동굴과 라군을 더 보고 싶다면 계곡 오토바이 투어나 카약을 다른 날로 잡으세요."
        ]
      }
    ],
    "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 마약과 술은 법·안전 문제가 크니 현지 최신 상황과 대사관 안내를 먼저 확인하세요.",
    "sources": [
      {
        "label": "위키보야지 \"Vang Vieng\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
        "url": "https://en.wikivoyage.org/wiki/Vang_Vieng"
      }
    ],
    "checkedOn": "2026-12-24"
  }
]


// 라오스 음식 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const foodGuide: Guide = {
  "slug": "laos-food",
  "icon": "i-lucide-soup",
  "title": "라오스 음식 가이드",
  "summary": "찰밥, 라프, 땀막훙부터 비어라오·라오 커피, 식사 예절과 주의할 점까지 정리합니다.",
  "emoji": "/emoji/laos-food.webp",
  "tone": "peach",
  "cover": "/images/places/laos-food-cover.jpg",
  "coverCredit": {
    "author": "Jpatokal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:LaoFood_StickyRicePapayaSalad.JPG"
  },
  "gallery": [
    {
      "src": "/images/places/laos-food-1.webp",
      "alt": "라프(다진 고기 허브 샐러드)",
      "caption": "라프: 다진 고기와 허브 샐러드",
      "credit": {
        "author": "Jpatokal",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:LaoFood_LarbNeua.JPG"
      }
    },
    {
      "src": "/images/places/laos-food-2.webp",
      "alt": "탁자 위의 비어라오 맥주",
      "caption": "비어라오",
      "credit": {
        "author": "Grayswoodsurrey",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Beerlao.JPG"
      }
    }
  ],
  "keyPoints": [
    "주식은 찰밥(카오니아오)이고, 오른손으로 뭉쳐서 먹어요",
    "국민 음식은 라프(다진 고기 허브 샐러드), 땀막훙(파파야 샐러드)은 태국보다 짜고 진해요",
    "수돗물은 마시지 말고, 라오라오(쌀 증류주)는 밀봉된 공장 제품만 드세요"
  ],
  "sections": [
    {
      "emoji": "🍚",
      "title": "기본 식사",
      "items": [
        "라오스 음식은 태국 북동부(이산) 음식과 비슷해요. 맵고, 단맛보다 쓴맛이 많고, 신선한 허브와 생채소를 많이 써요. 곁들이는 생채소가 매운맛을 식혀 줘요.",
        "주식은 찰밥(카오니아오)이에요. 작은 대나무 바구니(팁카오)에 담겨 나오고, 오른손으로 조금 떼어 납작하게 뭉친 뒤 소스에 찍거나 반찬을 싸서 먹어요. 왼손은 쓰지 않아요.",
        "찰밥은 문화적으로도 중요해요. 스님께 올리는 기본 공양이고, 라오 사람들은 스스로를 \"찰밥의 자식들\"이라고 부르기도 해요."
      ]
    },
    {
      "emoji": "🥗",
      "title": "꼭 먹어 볼 대표 음식",
      "items": [
        "라프(Laap): 라오스의 국민 음식이에요. 다진 고기나 생선에 허브, 향신료, 라임즙, 고추를 섞은 \"샐러드\"예요. 태국식과 달리 날고기로 만든 것도 있어요. 처음이라면 익힌 것으로 고르세요.",
        "땀막훙: 매운 그린 파파야 샐러드예요. 태국의 솜땀과 비슷하지만, 발효한 게와 진한 생선 소스(빠댁)로 맛을 내서 더 강하고 짠 편이에요.",
        "핑까이(매운 구이 닭), 목빠(바나나 잎에 싸서 찐 생선)도 인기 있는 요리예요.",
        "소시지: 사이우아는 돼지고기, 찰밥, 허브로 만든 구이 소시지로 맥주 안주로 좋아요. 사이꼭과 냄은 날돼지고기를 발효해서 신맛이 강하니 도전하는 분만 드세요.",
        "디저트: 카놈꼭(코코넛 밀크, 타피오카, 쌀가루로 만든 작은 푸딩), 쌍카야 마유(커스터드를 채워 찐 호박), 망고 찰밥이 있어요."
      ]
    },
    {
      "emoji": "🥖",
      "title": "아침과 간식",
      "items": [
        "카오찌빠떼: 파테를 넣은 프랑스식 바게트로 아침에 많이 먹어요.",
        "퍼(foe): 쌀국수예요. 가는 면(베트남 퍼)과 넓적한 면(태국의 꾸어이띠여우) 둘 다 이렇게 불러요.",
        "아침 시장에는 국수와 속을 채운 바게트 같은 가벼운 음식이 많아요."
      ]
    },
    {
      "emoji": "🌙",
      "title": "어디서 먹을까",
      "items": [
        "비엔티안과 루앙프라방에는 서양식 레스토랑과 빵집이 많아요. 프랑스 음식이 특히 잘 자리 잡았고, 중국 투자가 늘면서 본격적인 중식당도 많아졌어요.",
        "규모가 있는 도시에는 해 질 무렵부터 22시쯤까지 야시장이 열려요. 꼬치와 맥주를 싸게 즐길 수 있지만, 위생이 좋지 않은 곳도 있으니 잘 보고 고르세요.",
        "채식이나 식이 제한이 있다면 어려운 나라예요. 생선·새우 소스가 거의 어디에나 들어가고, 스님도 보통 고기를 먹어요. 유제품은 전통 요리에 쓰지 않아 피하기 쉬워요."
      ]
    },
    {
      "emoji": "🍺",
      "title": "마실 것",
      "items": [
        "비어라오: 라오스산 재스민 쌀로 만든 국민 맥주예요. 큰 병(640ml)은 식당에서 1~2달러 안팎(자료 기준)이고, 라이트, 다크, 화이트, IPA까지 종류가 늘었어요.",
        "라오라오(쌀 증류주): 750ml 한 병이 0.3달러도 안 될 만큼 싸지만 품질이 들쭉날쭉해요. 2024년 방비엥에서 메탄올 중독 사고가 있었어요. 공장에서 만든 밀봉 제품만 드세요.",
        "라오 커피: 남부 볼라벤 고원에서 키우고 품질이 높다고 평가받아요. 싸구려 인스턴트가 나오지 않게 \"카페 퉁\"을 달라고 하세요. 저렴한 가게에서는 설탕과 연유가 기본으로 들어가요. 블랙은 \"카페 담\", 우유 커피는 \"카페 놈\"이라고 해요.",
        "코코넛 주스와 편의점 두유도 맛있고 값이 싸요.",
        "수돗물은 어디서도 마실 수 없어요. 생수는 싸게 살 수 있고(5,000~6,000낍, 자료 기준), 사원이나 호텔의 정수 항아리 물은 안전하지만 먼저 물어보고 드세요.",
        "전국적으로 통행 제한이 있어서 술집은 23시쯤 문을 닫아요."
      ]
    },
    {
      "emoji": "🙏",
      "title": "식사와 생활 예절",
      "items": [
        "사원이나 개인 집에 들어갈 때는 긴바지와 소매 있는 옷을 입고 신발을 벗으세요.",
        "발바닥을 다른 사람에게 보이는 것은 아주 무례해요. 사람의 머리는 만지지 마세요.",
        "술이 싸도 길에서 취한 모습은 체면을 잃는 일로 여겨요.",
        "일이 느리고 약속대로 되지 않는 경우가 많아요. 화를 내면 모두가 체면을 잃어요. 웃으며 침착하게 기다리는 편이 빨라요."
      ]
    }
  ],
  "warning": "날것으로 먹는 라프, 길거리 음식, 출처를 모르는 술은 배탈이나 중독 위험이 있으니 조심하세요. 가격과 영업 규칙은 시기마다 달라요.",
  "sources": [
    {
      "label": "위키보야지 \"Laos\" (CC BY-SA 4.0)의 음식·음료·예절 항목을 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Laos"
    }
  ],
  "checkedOn": "2026-12-05"
}


// 팍세·남부 라오스 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const southGuide: Guide = {
  "slug": "pakse-south",
  "icon": "i-lucide-waves",
  "title": "팍세·남부 라오스 여행 정보",
  "summary": "팍세를 거점으로 볼라벤 고원, 시판돈(4000개 섬), 왓푸를 둘러보는 방법을 정리합니다.",
  "emoji": "/emoji/pakse-south.webp",
  "tone": "sun",
  "cover": "/images/places/pakse-south-cover.jpg",
  "coverCredit": {
    "author": "Alexkom000",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:2024-11-15_View_from_Vat_Phou_1.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/pakse-south-1.webp",
      "alt": "팍세 시내와 산",
      "caption": "팍세 전경",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Pakse_from_Le_Panorama.jpg"
      }
    },
    {
      "src": "/images/places/pakse-south-2.webp",
      "alt": "볼라벤 고원의 탓판 폭포",
      "caption": "볼라벤 고원의 탓판 폭포",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tad_Fane_2.jpg"
      }
    },
    {
      "src": "/images/places/pakse-south-3.webp",
      "alt": "돈뎃의 메콩강 저녁 풍경",
      "caption": "시판돈 돈뎃의 메콩강",
      "credit": {
        "author": "Jakub Hałun",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171121_Mekong_Don_Det_3775_DxO.jpg"
      }
    },
    {
      "src": "/images/places/pakse-south-4.webp",
      "alt": "콘파펭 폭포",
      "caption": "콘파펭 폭포",
      "credit": {
        "author": "Jakub Hałun",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171122_Khone_Phapheng_Falls_3906_DxO.jpg"
      }
    }
  ],
  "keyPoints": [
    "팍세는 남부 교통의 중심이에요. 볼라벤 고원, 시판돈, 왓푸로 가는 길목이에요",
    "볼라벤 고원은 폭포와 커피 농장, 시판돈은 메콩강의 느긋한 섬 마을이에요",
    "왓푸는 유네스코 세계유산인 크메르 사원 유적이고, 팍세에서 하루 일정으로 다녀올 수 있어요"
  ],
  "sections": [
    {
      "emoji": "🏙️",
      "title": "팍세: 남부의 관문",
      "items": [
        "팍세는 챔파삭주의 주도이자 남부 라오스에서 가장 큰 도시예요(2020년 인구 약 11만 6천 명, 자료 기준). 관광지 자체보다는 볼라벤 고원, 시판돈, 왓푸로 가는 거점이에요.",
        "프랑스가 1905년에 세운 도시예요. 메콩강에 세돈강이 흘러드는 곳이라 이름이 \"강어귀\"라는 뜻이에요.",
        "빅 부다(왓 푸살라오): 2011년에 세운 큰 불상이에요. 300계단을 올라가면 강과 도시가 한눈에 보여요.",
        "다오흐앙 시장에는 먹거리 노점이 많고, 식당은 메콩강과 나란한 길에 50곳 넘게 모여 있어요. 라오·베트남 음식이 많고 영어 메뉴도 흔해요.",
        "우기는 4~10월(거의 매일 비), 건기는 11~3월이에요. 3~4월이 가장 더워요."
      ]
    },
    {
      "emoji": "✈️",
      "title": "가는 방법",
      "items": [
        "팍세 국제공항(PKZ)은 시내 북서쪽 5km예요. 남부의 유일한 국제공항으로 방콕, 호치민, 루앙프라방, 씨엠립, 비엔티안 노선이 있고, 한국 항공사의 인천 직항도 있다고 안내돼요(2025년 2월 기준). 시내까지 툭툭이나 오토바이 택시로 1~3달러예요.",
        "태국 우본랏차타니에서 총멕 국경을 통해 육로로 오는 길이 비엔티안에서 오는 것보다 훨씬 쉬워요.",
        "버스터미널이 두 곳이에요. 북쪽 터미널(시내에서 10km)은 비엔티안·타켁·사바나켓 방면이고, 남쪽 터미널(8km)은 시판돈과 챔파삭 방면이에요. 툭툭 기사에게 목적지만 말하면 맞는 터미널로 데려다줘요.",
        "시판돈: 팍세에서 반 나까상까지 버스로 3~4시간(30,000낍, 자료 기준)이고, 거기서 배를 타고 돈뎃·돈콩으로 건너가요. 배는 여럿이면 1인 20,000낍, 혼자면 40,000낍이에요. 숙소 픽업까지 포함한 버스+배 묶음표는 190,000낍(2026년 11월 기준)이라는 안내가 있어요."
      ]
    },
    {
      "emoji": "🌿",
      "title": "볼라벤 고원",
      "items": [
        "볼라벤 고원은 시원한 기후, 고원 커피 농장, 외딴 마을, 그리고 폭포가 유난히 많은 곳이에요. 보통 오토바이로 \"볼라벤 루프\"를 돌지만, 대중교통이나 투어로도 많이 갈 수 있어요. 도로는 아주 좋은 곳도, 몹시 거친 곳도 있어요.",
        "탓 유앙: 팍세에서 40km. \"네 자매\" 폭포 중 가장 인상적이라는 평이고 입장료는 40,000낍(자료 기준)이에요.",
        "탓 판: 팍세에서 38km. 입장료 30,000낍이고 호텔, 카페, 짚라인(약 40달러)이 있어요.",
        "탓 참피: 팍세에서 38km. 입장료 30,000낍이고, 수영해도 안전한 곳 표지가 있어요. 탓 에투는 35km에 입장료 5,000낍인데 주변이 낡았다는 평이에요.",
        "입장료와 주차비는 폭포마다 따로 받고 물가 때문에 빨리 오를 수 있어요(2025년 8월 기준).",
        "여행자들의 팁: 오토바이 운전에 익숙하지 않다면 다시 생각하세요. 빌리기 전에 오토바이를 꼼꼼히 점검하고, 오프라인 지도 앱을 준비하세요. 12월에는 길이 건조해서 먼지가 많으니 짐과 신발을 비닐로 싸 두세요. 풍경 대부분이 카사바 농장이라, 아름다운 길과 소수민족 마을은 현지 정보를 구하세요."
      ]
    },
    {
      "emoji": "🏝️",
      "title": "시판돈(4000개 섬)",
      "items": [
        "메콩강에 흩어진 섬 무리예요. 주요 섬은 셋이에요. 돈콩은 가장 크지만 할 게 많지 않고, 돈뎃과 돈콘은 숙소가 싸고 큰 메콩 폭포까지 직접 걸어서 갈 수 있어요.",
        "할 거리: 자전거로 두 섬 돌기(대여 약 1.5달러), 돈콘의 리피 폭포(입장료 있음), 동남아시아에서 가장 크다는 콘파펭 폭포(입장료 30,000낍, 본토 반 나까상에서 툭툭), 보트 투어(약 5달러부터).",
        "숙소는 동남아 기준으로도 아주 싸요. 강가 방갈로에 모기장, 더블 침대, 베란다가 있고 화장실과 샤워실은 공용인 곳이 많아요. 가끔 정전이 있어요. 돈콘은 돈뎃보다 조용하고 현지다운 분위기예요.",
        "식당은 라오 음식과 여행자 메뉴(바나나 팬케이크, 팟타이 등)가 기본이에요. 한 끼에 3달러를 넘기기 어려워요. 라오 음식이 맛있고, 서양식 피자는 품질이 떨어진다는 평이 있어요.",
        "라오스의 마지막 강 돌고래는 2022년에 죽었고, 소수가 국경 너머 캄보디아 크라티에에 남아 있다고 해요."
      ]
    },
    {
      "emoji": "🛕",
      "title": "왓푸(챔파삭 문화경관)",
      "items": [
        "왓푸는 12세기쯤 크메르 제국 때 앙코르 양식으로 지은 힌두 사원이에요. 지금은 불교 성지로 쓰이고, 유네스코 세계유산(챔파삭 문화경관)으로 등록돼 있어요.",
        "입장료는 사원과 박물관 30,000낍이고, 입구에서 사원까지 약 800m라 골프 카트(15,000낍)를 탈 수 있어요. 개방 시간은 보통 09:00~17:00예요(자료 기준).",
        "팍세에서 남쪽으로 약 43km예요. 챔파삭 마을을 거쳐 가고, 하루 일정으로 잡되 사원에서 최소 3시간은 머무르길 권해요.",
        "팍세 남쪽 터미널에서 챔파삭행 썽태우를 타면 약 2시간, 20,000낍이에요(자료 기준). 오토바이로 갈 때는 메콩강을 건너는 배에 타고 내리기가 까다로울 수 있으니 도움을 받으세요."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "주의할 점",
      "items": [
        "오토바이를 빌릴 때는 대부분 여권을 담보로 맡겨야 하고, 여권 사본이나 현금 보증금은 받지 않아요. 요금은 수동 50,000~70,000낍, 자동 90,000~100,000낍(하루, 자료 기준)이에요.",
        "2026년 2월 기준으로, 팍세에서 오토바이를 탄 관광객이 이유 없이 단속당해 벌금 명목으로 200,000~400,000낍을 요구받았다는 보고가 있어요. 당황하지 말고 침착하게 대응하세요.",
        "볼라벤 루프용 오토바이나 버스표를 사면서, 실제로는 없는 버스표를 파는 사기 사례가 보고돼 있어요. 업체 이름이 자주 바뀐다고 하니 평판을 꼭 확인하세요.",
        "돈뎃에서는 마리화나와 버섯이 일부 강변 식당에서 묵인되기도 하지만, 어디서나 허용되는 것이 아니고 법적으로 허용된 것도 아니에요. 가까이하지 마세요.",
        "돈뎃 북쪽 선착장에서 촛불, 기타, 북을 들고 여는 해변 파티는 당국과 주민, 다른 여행자에게 민폐라고 여겨져요."
      ]
    }
  ],
  "warning": "입장료와 교통 요금, 도로 상태는 자주 바뀌어요. 이 가이드의 금액은 자료 기준이니 현지에서 다시 확인하세요. 오토바이 운전 경험이 없다면 볼라벤 루프는 권하지 않아요.",
  "sources": [
    {
      "label": "위키보야지 \"Pakse\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Pakse"
    },
    {
      "label": "위키보야지 \"Bolaven Plateau\" (CC BY-SA 4.0)를 번역·요약했어요",
      "url": "https://en.wikivoyage.org/wiki/Bolaven_Plateau"
    },
    {
      "label": "위키보야지 \"Si Phan Don\" (CC BY-SA 4.0)를 번역·요약했어요",
      "url": "https://en.wikivoyage.org/wiki/Si_Phan_Don"
    },
    {
      "label": "위키보야지 \"Champasak\" (CC BY-SA 4.0)를 번역·요약했어요",
      "url": "https://en.wikivoyage.org/wiki/Champasak"
    }
  ],
  "checkedOn": "2026-12-06"
}

const xiengGuide: Guide = {
  "slug": "xieng-khouang",
  "icon": "i-lucide-mountain-snow",
  "title": "씨엥쿠앙·항아리 평원 여행 정보",
  "summary": "폰사반을 거점으로 항아리 평원(유네스코 세계유산)과 전쟁의 흔적을 안전하게 둘러보는 방법을 정리합니다.",
  "emoji": "/emoji/xieng-khouang.webp",
  "tone": "mint",
  "cover": "/images/places/xieng-khouang-cover.jpg",
  "coverCredit": {
    "author": "François Bianco",
    "license": "CC BY-SA 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Plain_of_jars_(12847458614).jpg"
  },
  "gallery": [
    {
      "src": "/images/places/xieng-khouang-1.webp",
      "alt": "항아리 평원의 큰 돌항아리들",
      "caption": "항아리 평원의 돌항아리",
      "credit": {
        "author": "Allazad",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Laos_phonsavan_plain_of_jars_5.jpg"
      }
    },
    {
      "src": "/images/places/xieng-khouang-2.webp",
      "alt": "지뢰 제거 단체 MAG가 설치한 표지 벽돌",
      "caption": "MAG 표지 벽돌(흰색 쪽이 안전)",
      "credit": {
        "author": "Drewsloan (위키보야지 공유)",
        "license": "Public domain",
        "licenseUrl": "",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:MAG_Marker_Brick.jpg"
      }
    },
    {
      "src": "/images/places/xieng-khouang-3.webp",
      "alt": "폰사반에 쌓여 있는 폭탄 껍데기",
      "caption": "폰사반의 전쟁 고철",
      "credit": {
        "author": "Adam Jones Adam63",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phonsavanh_Laos_-_War_Scrap.JPG"
      }
    },
    {
      "src": "/images/places/xieng-khouang-4.webp",
      "alt": "안개 낀 평원 위의 뚜껑 덮인 돌항아리",
      "caption": "안개 낀 아침의 항아리",
      "credit": {
        "author": "Emmanuel Campos",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Topped_jar_in_the_Plain_of_Jars.jpg"
      }
    }
  ],
  "keyPoints": [
    "폰사반은 씨엥쿠앙주의 중심 도시이고, 항아리 평원으로 가는 거점이에요",
    "항아리 평원은 수천 개의 돌항아리가 흩어진 유네스코 세계유산이에요. 1번 유적이 가장 가깝고 보기 좋아요",
    "전쟁 때 묻힌 불발탄이 아직 남아 있어요. 반드시 표지가 있는 안전 구역 안에서만 다니세요"
  ],
  "sections": [
    {
      "emoji": "🏺",
      "title": "항아리 평원",
      "items": [
        "해발 높은 고원의 골짜기와 언덕에 돌항아리가 수천 개 흩어져 있어요. 누가 언제 만들었는지는 거의 알려지지 않았어요.",
        "항아리 주변에서 화장한 유골과 도기가 나와서, 시신을 1~2년 보관한 뒤 화장해 묻는 데 쓰였다는 설이 있어요. 1번 유적에는 화장에 쓴 동굴도 있어요.",
        "유적마다 입장료가 따로예요. 1번 유적 35,000낍, 2·3번 유적은 각 30,000낍이에요(자료 기준). 2·3번 유적 사이에는 가족도 걷기 쉬운 길이 있어요. 2007년에 불발탄을 제거한 길이라 붉은색·흰색 표지를 따라가라고 해요.",
        "1번 유적은 폰사반에서 8~15km로, 자전거로도 갈 수 있어요(지도에 따라 거리가 달라요). 주차는 입장료와 별도로 2,000낍이에요. 오전 7시 전에 도착하면 사람이 없고 요금을 받는 사람도 없다고 해요.",
        "2·3번 유적은 안내 표지판이 적어요. 길을 모르면 주민에게 물어보세요. 비가 오면 길이 까다로워져요.",
        "항아리 위에 올라가면 안 돼요. 관광객이 올라가서 닳고 있다는 지적이 있어요."
      ]
    },
    {
      "emoji": "💣",
      "title": "안전: 불발탄(UXO)",
      "items": [
        "1959~1975년 라오스 내전(\"비밀 전쟁\") 때 이 지역에 폭격이 집중됐고 지뢰도 많이 묻혔어요. 지금도 불발탄이 남아 사람이 다치거나 숨지고 있어요.",
        "국제 단체 MAG가 1994년부터 이곳에서 지뢰를 제거했고, 항아리 평원 유적은 방문객이 안전하도록 우선 정리했어요.",
        "MAG 표지 벽돌을 꼭 기억하세요. 흰색 면이 안전한 쪽이고, 빨간색 면은 아직 확인하지 않은 구역이에요.",
        "표지가 있는 길과 유적 안에서만 다니세요. 지름길이나 풀숲으로 들어가지 마세요. 금속 조각이 보여도 만지지 마세요.",
        "폰사반 중심의 MAG 불발탄 방문자 센터(식당 크레이터스 맞은편)에 가면 활동을 자세히 볼 수 있어요. 개방 시간이 바뀔 수 있으니 확인하세요."
      ]
    },
    {
      "emoji": "🏔️",
      "title": "폰사반: 거점 도시",
      "items": [
        "폰사반은 1970년대 후반에 새로 만든 도시예요. 옛 씨엥쿠앙이 전쟁으로 파괴돼서 대신 세웠어요. 해발 약 1,100m라 일 년 내내 선선하고, 겨울밤은 쌀쌀해요.",
        "주민은 푸안, 몽, 크무, 따이담 등 여러 민족이에요. 몽족의 새해 축제가 라오스 전역에 알려져 있어요.",
        "식당은 중국·베트남·라오 음식이 흔하고, 쌀국수집이 많아요. 서양식은 크레이터스 같은 곳이 있어요. 현지 식당 한 곳은 메뉴가 2~4달러 수준이라고 소개돼요(자료 기준).",
        "시장에는 이 지역 고원에서만 나는 과일(배, 패션프루트, 복숭아, 자두)과 버섯이 있어요. 솔숲 버섯으로 만든 술도 이 지역 특산이에요.",
        "기념품: 천연 염색 직물, 뽕잎 종이 우산, 몽족 자수, 바구니 등이 있어요. 뽕나무 실크 농장(반 리)은 무료 견학이 있다고 해요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "비행기: 씨엥쿠앙 공항(XKH)에 비엔티안에서 오는 노선이 있어요. 항공사와 요일이 시기마다 바뀌어요(2024~2026년 자료 기준).",
        "버스: 비엔티안 북부 터미널에서 10~12시간, 방비엥에서 7~10시간이 걸려요. 도로 정비가 부족해서 예전보다 오래 걸린다고 해요. 2024년 5월 에이전트를 통한 숙소 픽업 포함 표가 1인 250,000낍이었어요.",
        "루앙프라방에서는 미니밴으로 10~11시간(약 260km)이고, 2025년 12월 기준 약 270,000낍이에요. 길 상태가 아주 나쁘다고 해요.",
        "베트남 빈에서 남카 국경을 통해 육로로 올 수도 있어요. 국경은 매일 06:00~18:00 열어요. 비자 가능 여부는 시기마다 달라서 미리 확인하세요.",
        "폰사반에는 버스터미널이 세 곳이에요. 어느 터미널에 내리는지 미리 물어 두세요."
      ]
    },
    {
      "emoji": "🛵",
      "title": "다니는 방법",
      "items": [
        "시내는 걸어서도 다닐 만해요. 시내 한 바퀴 투어는 약 100,000낍 수준이라고 해요(자료 기준).",
        "자전거는 하루 20,000~50,000낍, 스쿠터는 하루 약 100,000~200,000낍이에요. 항아리 평원 유적까지 가는 길은 포장돼 있거나 상태가 좋은 편이에요.",
        "미니밴 대여는 하루 50~100달러, 사륜구동은 100달러 이상이에요. 연료 포함 여부는 업체마다 달라요.",
        "여행사가 폰사반에 여럿 있어서 당일 투어(항아리 유적, 마을, 폭포)를 잡기 쉬워요."
      ]
    },
    {
      "emoji": "🕯️",
      "title": "전쟁의 흔적과 마을",
      "items": [
        "탐피우 동굴: 전쟁 때 주민들이 피난한 동굴이에요. 1969년 11월 로켓 한 발로 약 374명이 숨진 곳으로 알려져 있어요. 조용히 예의를 지키며 방문하세요.",
        "탐쌩 동굴: 혁명군이 병원과 무기고로 쓴 동굴이에요. 아름다운 석회암 지대에 있고, 몽족 마을(반 따)이 관리하며 안내해 줘요.",
        "반 카이, 타족 마을 등에서는 포탄 껍데기를 기둥, 울타리, 화분으로 다시 쓰는 모습을 볼 수 있어요.",
        "UXO 생존자 정보센터(QLA)는 불발탄 사고 생존자들이 직접 설명해 줘요. 기부와 기념품 구매가 도움이 돼요."
      ]
    },
    {
      "emoji": "🌿",
      "title": "자연과 쉬어 가기",
      "items": [
        "노천 온천 보 냐이(폰사반에서 약 67km)는 리조트로 개발돼 있고, 근처 항아리 유적 반 남 홈은 항아리를 만든 채석장 모습을 보여 줘요.",
        "농 탕 호수(약 48km)는 석회암 절벽에 둘러싸인 호수로, 현지인의 소풍 장소예요.",
        "폰사반 북쪽 3km의 옛 묘지 언덕에서는 해 질 무렵 풍경이 좋아요. 따이담, 가톨릭, 중국, 불교 무덤이 섞여 있어요.",
        "건기(겨울)에는 언덕이 붉은 갈색으로 변하고 해바라기와 포인세티아가 피어요."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "주의할 점",
      "items": [
        "고철 기념품(포탄 고철로 만든 숟가락 등)을 살 때는 한 번 더 생각하세요. 불발탄을 찾아 팔면 큰돈이 돼서 사고가 이어진다는 지적이 있어요. 판매자 말을 그대로 믿기 어려워요.",
        "골동품을 사서 반출하는 것은 불법일 수 있어요.",
        "고원이라 일교차가 커요. 겨울에는 긴 옷과 겉옷을 준비하세요.",
        "오토바이는 도로 상태가 나쁜 구간이 있어요. 비가 오는 날은 2·3번 유적 길이 미끄러워요."
      ]
    }
  ],
  "warning": "불발탄은 지금도 위험해요. 표지(흰색 쪽)가 있는 안전 구역과 길을 벗어나지 마세요. 요금, 교통 시간, 개방 시간은 자주 바뀌니 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Phonsavan\" (CC BY-SA 4.0)을 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Phonsavan"
    },
    {
      "label": "위키보야지 \"Plain of Jars\" (CC BY-SA 4.0)를 번역·요약했어요",
      "url": "https://en.wikivoyage.org/wiki/Plain_of_Jars"
    }
  ],
  "checkedOn": "2026-12-09"
}

// 여행자 유입을 위해 도시·지역 가이드와 음식 가이드를 목록 맨 앞에 둡니다.
const thakhekGuide: Guide = {
  "slug": "thakhek",
  "icon": "i-lucide-bike",
  "title": "타켁·콩로 동굴 루프 여행 정보",
  "summary": "메콩강변 소도시 타켁을 거점으로 오토바이 \"타켁 루프\"와 콩로 동굴을 다녀오는 방법을 정리합니다.",
  "emoji": "/emoji/thakhek.webp",
  "tone": "sky",
  "cover": "/images/places/thakhek-cover.jpg",
  "coverCredit": {
    "author": "Jakub Hałun",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171120_Kong_Lor_cave_3665_DxO.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/thakhek-1.webp",
      "alt": "콩로 동굴 입구에 줄지어 선 긴 나룻배",
      "caption": "콩로 동굴의 나룻배",
      "credit": {
        "author": "Busy",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Konglor_cave_laos.JPG"
      }
    },
    {
      "src": "/images/places/thakhek-2.webp",
      "alt": "조명이 비치는 콩로 동굴 안의 종유석",
      "caption": "콩로 동굴 안",
      "credit": {
        "author": "Jakub Hałun",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171120_Kong_Lor_Caves_3526_DxO.jpg"
      }
    },
    {
      "src": "/images/places/thakhek-3.webp",
      "alt": "네온 조명이 달린 낭엔 동굴 입구",
      "caption": "낭엔 동굴(네온 조명)",
      "credit": {
        "author": "Adriaan Castermans",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:10_Nang_Aen_cane_-_panoramio.jpg"
      }
    },
    {
      "src": "/images/places/thakhek-4.webp",
      "alt": "타켁 시내와 멀리 보이는 석회암 산",
      "caption": "타켁 시내 전경",
      "credit": {
        "author": "Penyulap",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:View_of_Thakhek_and_Mountains_full.jpg"
      }
    }
  ],
  "keyPoints": [
    "타켁은 캄무안주의 주도로, 오토바이 \"타켁 루프\"(약 500km)의 출발점이에요",
    "루프는 보통 3~4일이고, 하이라이트는 7km 지하 강을 배로 지나는 콩로 동굴이에요",
    "도로는 많이 좋아졌지만 비, 가축, 먼지가 변수예요. 국제운전면허와 오토바이 점검이 필수예요"
  ],
  "sections": [
    {
      "emoji": "🏘️",
      "title": "타켁: 메콩강의 작은 도시",
      "items": [
        "타켁은 캄무안주의 주도이고, 메콩강 건너 태국 나콘파놈과 마주 보는 작은 도시예요. 여행자 대부분은 타켁 루프를 하러 와요.",
        "시내는 걸어서 다닐 만해요. 뚝뚝(툭툭)은 보통 5,000~10,000낍이에요(자료 기준). 자전거는 숙소에서 빌릴 수 있어요.",
        "시장은 로터리 모퉁이 가게들 뒤편에 숨어 있어요. 좁은 골목을 따라 들어가면 큰 노천시장이 나오고, 뱀·다람쥐·개구리·박쥐 같은 낯선 고기도 가끔 보여요.",
        "먹거리: 강변 길에는 기본 메뉴의 카페가 늘어서 있어요. 시장 안쪽 지붕 아래에서는 국수가 괜찮고, 분수 광장 근처 노점에서는 바게트에 돼지고기를 넣은 샌드위치를 살 수 있어요. 저녁은 21시 전에 먹는 게 좋아요. 21시 반이 넘으면 문 연 곳을 찾기 어려워요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "태국에서: 나콘파놈 버스터미널과 타켁을 잇는 태국-라오스 국제버스가 08:00~17:30에 하루 8번 다녀요(60~90분 간격). 다리는 걸어서 건널 수 없어요. 나콘파놈 쪽 버스비는 바트로만 받고, 양쪽 국경 절차에 1시간 반쯤 잡으세요.",
        "비엔티안에서: 남부 터미널에서 오전에 1~2시간마다 출발하고, 약 7시간이 걸려요. 일반 60,000낍, VIP 80,000낍이에요(자료 기준). 비엔티안 시내에서 예약하는 숙소 픽업 버스는 약 130,000낍으로 훨씬 비싸요.",
        "터미널이 세 곳이에요. 시외버스(남부) 터미널은 시내에서 동쪽으로 약 5km 떨어져 있고, 뚝뚝 요금을 외국인에게 1인 50,000낍(2024년)으로 정해 놓았어요. 시장 옆 터미널에서는 근교 썽태우와 락사오행 미니밴이 떠나요."
      ]
    },
    {
      "emoji": "🏍️",
      "title": "타켁 루프",
      "items": [
        "12번 도로로 동쪽, 북쪽으로 돈 뒤 13번 도로로 돌아오는 약 500km 일주 코스예요. 대부분 시계 반대 방향으로 돌고, 지루한 13번 도로 100km(약 2시간)를 마지막에 둬요. 보통 3~4일이 걸리고, 2일에도 가능하지만 일찍 출발해서 어두워지기 전에 도착해야 해요.",
        "길은 많이 좋아져서 특별한 기술이 필요한 구간은 드물어요(몇몇 다리는 밀고 건너도 돼요). 그래도 비, 소·물소·개, 현지 운전 습관 때문에 빠르게 달릴 수 없어요. 베트남으로 가는 길목에는 대형 트럭도 많아요.",
        "대표 볼거리: 탐농파파(부처 동굴, 입장 시 여성은 신(전통 치마) 착용, 동굴 안 사진 금지), 타팔랑(수영하는 강가), 낭엔 동굴(네온 조명과 계단, 입장료 20,000낍은 2016년 자료), 탈랑(호수), 그리고 가장 유명한 콩로 동굴이에요.",
        "콩로 동굴은 약 7km 지하 강을 모터 나룻배로 지나가요. 건기에는 얕은 곳에서 내려서 뱃사공이 배를 끌어요. 슬리퍼를 챙기세요. 동굴 건너편 골짜기로 나오는 길도 경치가 좋다고 해요.",
        "숙소: 타켁에서 시작해 탈랑에서 1박(첫날 99km), 콩로 동굴 근처에서 1박(다음날 145km), 마지막 날 일찍 동굴을 보고 타켁으로 돌아가는 3일 일정(185km)이 무난하다는 안내가 있어요. 콩로 마을 홈스테이는 저녁·아침 식사 포함 1인 100,000낍 수준이에요(자료 기준)."
      ]
    },
    {
      "emoji": "🛵",
      "title": "오토바이 빌리기",
      "items": [
        "타켁 시내에 대여점이 많아요. 자동 스쿠터는 하루 180,000낍, 수동·반자동은 150,000낍 수준이에요(2024년 자료 기준).",
        "여권을 담보로 맡기는 것이 보통이지만, 약 300달러 보증금으로 대신하는 곳도 있어요. 시동 전에 꼼꼼히 시운전하고 마음에 안 들면 다른 오토바이로 바꿔 달라고 하세요.",
        "빌릴 때 오토바이의 기존 흠집을 영상으로 찍어 두세요. 반납 때 분쟁을 막아요.",
        "루프 전에 브레이크와 라이트를 확인하고, 이정표가 없는 갈림길에 대비해 주행 거리를 재 두세요. 헬멧에 바이저가 없다면 선글라스가 필요해요(먼지와 벌레).",
        "연료통이 비는 구간이 길어요. 여분 휘발유를 챙기면 안심이 돼요. 길가에서 1리터 병으로 파는 연료가 흔한데, 몇 센트 더 비싸거나 양이 조금 적을 수 있어요.",
        "운전면허: 국제운전면허를 준비하세요. 면허가 없으면 단속과 사고 때 곤란해져요. 라오스 운전 규정은 \"운전·교통 가이드\"도 참고하세요."
      ]
    },
    {
      "emoji": "🚐",
      "title": "오토바이가 어렵다면",
      "items": [
        "에어컨이 있는 미니밴에 가이드와 운전사를 붙여 루프의 일부나 전체를 다녀오는 투어가 타켁 여행사마다 있어요. 힌남노 국립공원 일정도 현지에서 잡을 수 있어요.",
        "자전거는 전체 루프에는 맞지 않아요. 기어와 서스펜션이 없어서 매우 불편해요. 탐농파파까지(왕복 하루)나 남쪽 구간 일부 정도가 한계예요.",
        "비엔티안 등에서 미리 예약하는 투어는 현지에서 직접 잡는 것보다 비싸요."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "주의할 점",
      "items": [
        "시내 중심의 한 교차로(강 쪽으로 가는 큰길)에서 경찰이 오토바이를 세워 \"위반\" 명목으로 돈을 요구한다는 보고가 있어요. 규칙을 지켜도 잘못을 만들어 사진을 찍는다고 해요. 대여점에서 그 교차로를 알려 주니 물어보세요. 유효한 (국제)운전면허가 있으면 벌금 없이 넘어가기 쉬워요.",
        "해가 지면 도로가 위험해요. 소·물소·개가 길에 나와 있어요.",
        "우기에는 비와 먼지 섞인 길이 미끄러울 수 있어요. 출발 전에 날씨와 도로 상황을 확인하세요.",
        "동굴 입장 시 복장 규정(여성은 신)과 사진 촬영 금지 구역을 지키세요. 마을을 지날 때는 주민과 아이들에게 예의를 지키세요."
      ]
    }
  ],
  "warning": "요금, 거리, 개방 시간, 도로 상태는 시기마다 크게 달라져요. 이 가이드의 금액은 자료 기준이니 현지에서 다시 확인하세요. 오토바이 운전 경험이 없다면 루프는 권하지 않아요. 국제운전면허를 꼭 준비하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Thakhek\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Thakhek"
    }
  ],
  "checkedOn": "2026-12-09"
}

const savannakhetGuide: Guide = {
  "slug": "savannakhet",
  "icon": "i-lucide-landmark",
  "title": "사바나켓 여행 정보",
  "summary": "라오스 제2의 도시 사바나켓의 프랑스풍 거리, 공룡 박물관, 탓잉항, 가는 방법을 정리합니다.",
  "emoji": "/emoji/savannakhet.webp",
  "tone": "peach",
  "cover": "/images/places/savannakhet-cover.jpg",
  "coverCredit": {
    "author": "Adriaan Castermans",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Saint_Theresa_Catholic_Church_-_panoramio.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/savannakhet-1.webp",
      "alt": "공룡 그림 간판이 걸린 공룡 박물관 입구",
      "caption": "공룡 박물관 입구",
      "credit": {
        "author": "Chaoborus",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:DinoSV2.jpg"
      }
    },
    {
      "src": "/images/places/savannakhet-2.webp",
      "alt": "유리 진열장 속의 공룡 화석",
      "caption": "박물관의 공룡 화석(이크티오베나토르 등)",
      "credit": {
        "author": "Pescov",
        "license": "CC0",
        "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ichthyovenator_laosensis_02.jpg"
      }
    },
    {
      "src": "/images/places/savannakhet-3.webp",
      "alt": "전통 지붕 문이 있는 사바나켓 박물관 입구",
      "caption": "사바나켓 박물관 입구",
      "credit": {
        "author": "Adriaan Castermans",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:New_History_Museum_-_panoramio.jpg"
      }
    }
  ],
  "keyPoints": [
    "사바나켓은 라오스 제2의 도시로, 태국 묵다한과 베트남, 비엔티안과 팍세를 잇는 교통의 길목이에요",
    "프랑스 식민지 시절 건물과 느긋한 분위기가 매력이고, 공룡 박물관과 탓잉항 불탑이 대표 볼거리예요",
    "큰 축제가 일 년 내내 열려요. 12월 탓잉항 축제, 4월 새해, 10월 보트 경주가 특히 유명해요"
  ],
  "sections": [
    {
      "emoji": "🏛️",
      "title": "사바나켓은 어떤 곳",
      "items": [
        "정식 이름은 \"까이손 폼위한\"이에요. 메콩강변에 있고 인구는 약 12만 명으로 추정돼요(자료 기준). 서쪽 태국 묵다한, 동쪽 베트남, 북쪽 비엔티안, 남쪽 팍세로 이어지는 길목이에요.",
        "오래된 프랑스 식민지 건물과 한적한 분위기에 놀라는 여행자가 많아요. 상업적인 관광지(방비엥 등)와 달리 전통 문화가 많이 남아 있어요.",
        "최근 20년 사이 공룡이 도시의 주제가 됐어요. 박물관뿐 아니라 거리 장식에도 공룡이 나와요.",
        "프랑스는 1893년 국경 분쟁 끝에 메콩 동쪽을 얻었고, 이 도시는 강 수송과 우편·통신의 중심이 됐어요. 1920~30년대에 베트남인과 중국인이 모여 살기 시작했고, 지금도 같은 지역에 살아요.",
        "2007년 1월에 라오-태국 제2 우정의 다리(1,600m)가 열려 묵다한과 이어졌어요.",
        "전화 지역번호는 041이에요(+856-41). 묵다한(태국)의 번호와 달라서 헷갈리지 마세요.",
        "관광안내소(PTD)는 메콩 강변과 중앙 광장 사이에 있어요. 무료 시내 지도(꼭 받아 두세요)와 도보·에코 투어 정보를 줘요. 린스 카페도 같은 안내를 해 줘요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "비행기: 시내에서 멀지 않은 공항(ZVK)에 라오항공과 라오스카이웨이가 비엔티안에서 와요.",
        "비엔티안에서 버스로 약 9시간(새로 포장한 도로)이에요. 일반 버스는 아침에 여러 번 출발하고 한 방향 75,000낍이에요. VIP 야간버스는 약 8시간이고 침대형 120,000낍, 좌석형 110,000낍이에요(자료 기준). 침대 한 칸은 2인용이라 혼자면 옆자리도 사는 것을 추천한다고 해요.",
        "지역 버스: 타켁 30,000낍(2~3시간), 팍세 35,000낍(5시간), 시판돈 75,000낍(7시간), 세콩 60,000낍, 살라반 60,000낍, 아타프 70,000낍, 세폰 40,000낍이에요(자료 기준).",
        "태국에서: 묵다한과 사바나켓 사이 버스가 1시간에 한 대쯤 있고, 한 방향 50바트(약 14,000낍)예요. 라오스 입국에서 비자를 처리해야 하면 운전사가 기다려 주지 않으니 미리 말해 두세요.",
        "베트남에서: 라오바오 국경(세폰 경유)행 버스가 5시간, 35,000낍이에요. 동하와 후에행 VIP버스는 평일 10:00에 있어요. 야간 현지 버스는 국경 검문소가 아침 8시에 열릴 때까지 새벽에 기다려야 해서 권하지 않아요.",
        "버스터미널은 시내에서 북쪽으로 약 2km예요. 시내까지 뚝뚝은 50바트 정도예요."
      ]
    },
    {
      "emoji": "🚲",
      "title": "다니는 방법",
      "items": [
        "걷거나 자전거로 다니기가 가장 쉬워요. 뚝뚝도 있으니 탈 때는 타기 전에 요금부터 정하세요.",
        "구도심 바깥 길은 포장이 나쁜 곳이 많아요. 믿을 만한 저렴한 오토바이 대여는 구하기 어려울 수 있어요.",
        "린스 카페에서 자전거 대여와 라오 요리 수업(요청 시)을 해요."
      ]
    },
    {
      "emoji": "🦕",
      "title": "공룡 박물관과 볼거리",
      "items": [
        "공룡 박물관: 08:00~11:30, 13:30~16:30(매일, 자료 기준)이에요. 입장료 10,000낍. 손본리 지역에서 발굴한 화석 세 종(포데, 이구아노돈, 용각류)이 있고, 설명은 라오어와 프랑스어뿐이에요(영어 없음).",
        "구도심: 가톨릭 성당과 중앙 광장 주변에 프랑스식 옛 건물이 모여 있어요. 성 테레사 공동 대성당은 1920년에 지은 식민지 시대 성당이에요.",
        "왓 사야품: 16세기 사원으로, 메콩강변 시내 중심에 있어요. 지금은 사원이자 어린 스님들의 고등학교예요. 새해 축제와 보트 경주가 이곳에서 열려요.",
        "탓잉항 불탑: 시내에서 북동쪽 13km의 16세기 불탑으로, 라오스에서 가장 존경받는 곳 중 하나예요. 12월 \"분 파 탓\" 축제 때 전국에서 불자가 와요. 길은 두 갈래인데, 번잡한 세노 방향 큰길보다 벙바 호수를 지나는 한적한 시골길을 자전거나 오토바이로 가길 권해요. 뚝뚝은 왕복 70,000낍 수준이에요(자료 기준).",
        "동나탓 숲: 탓잉항 불탑 입구 가까이에 있는 8,300헥타르의 지방 보호구역이에요. 가운데에 농롬 호수가 있어서 새와 나비를 볼 수 있어요.",
        "영어 말하기 연습: 왓 사야품의 승가(스님) 고등학교나 교사 양성 학교(TTC)에서 학생들과 이야기할 수 있어요. 미리 선생님께 물어보세요."
      ]
    },
    {
      "emoji": "🎉",
      "title": "축제 달력",
      "items": [
        "2월: 탓폰 축제. 보름달 때 사흘 밤낮으로 열려요. 전통 물건 전시, 스포츠, 춤과 노래가 있고 주민들이 불탑에 공양해요.",
        "3월 중순: 후안힌(돌집) 축제. 크메르 시대 유적 앞에서 조상을 기리는 의식이고, 밤에는 남녀가 큰 원을 그려 추는 람웡 춤이 있어요.",
        "4월 14~16일: 라오 새해(삐마이). 도시에서 가장 크게 열려요. 새해 미녀 선발대회 우승자가 인공 동물을 타고 행진해요.",
        "4월 말~5월 초: 코끼리 행렬과 로켓 축제(55km 떨어진 참폰군). 마을마다 로켓을 준비하고 가장 높이 올리는 마을이 이겨요.",
        "10월 중순: 보트 경주 축제. 안거(우기 수행) 마지막 보름에 메콩강변과 사원에서 열려요. 왓 사야품이 중심이에요.",
        "12월: 탓잉항 축제. 꽃과 바나나 잎 탑을 바치며 스님과 비구니가 손목에 실을 묶어 주는 축복을 해 줘요."
      ]
    },
    {
      "emoji": "🛍️",
      "title": "시장·환전·먹거리",
      "items": [
        "사바나이 시장(싱가포르 시장): 터미널 근처 중심 시장이에요(06:00~17:00). 라오·태국·베트남 식품과 기념품이 있고 2층에는 금 보석 구역이 커요. 북쪽 빵집의 \"카오지\"(라오식 바게트)를 먹어 보세요.",
        "환전: 베트남계·중국계가 하는 보석상 대부분이 환전해요. 은행 쪽 환전은 신분증이 필요해요. 바트로 직접 내면 불리하고, 라오 낍으로 환전해서 내는 편이 대체로 이득이라고 해요(자료 기준).",
        "ATM: 대외상업은행(BCEL)은 해외 카드가 대부분 돼요. 퐁사완 은행 ATM은 마스터카드, 마에스트로, 시러스를 받아요.",
        "식당: 강변 북쪽에 작은 바와 카페가 많고, 라차웡 서 길 노점에서는 잼·달걀·파테를 곁들인 바게트와 로띠를 5,000낍 정도에 팔아요. 가톨릭 성당 근처 프렌치 레스토랑 \"다오 사반\"은 점심 코스가 약 65,000낍이에요(자료 기준)."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "주의할 점",
      "items": [
        "환전과 요금은 자료 기준이고 자주 바뀌어요. 환전소와 ATM 모두 수수료를 먼저 확인하세요.",
        "뚝뚝은 타기 전에 가격을 꼭 정하세요.",
        "베트남행 야간 현지 버스는 새벽 국경에서 오래 기다릴 수 있어요.",
        "공룡 박물관의 설명은 영어가 없으니, 번역 앱이나 안내소의 도움을 받으세요."
      ]
    }
  ],
  "warning": "버스 요금, 박물관 개방 시간, 축제 날짜는 자주 바뀌어요. 이 가이드의 금액은 자료 기준이니 현지 안내소(PTD)에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Savannakhet\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Savannakhet"
    }
  ],
  "checkedOn": "2026-12-09"
}

// 시판돈(4000개 섬) 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const siPhanDonGuide: Guide = {
  "slug": "si-phan-don",
  "icon": "i-lucide-sailboat",
  "title": "시판돈(4000개 섬) 여행 정보",
  "summary": "메콩강 위 섬 마을 돈뎃·돈콘·돈콩에 가는 법, 다니는 법, 폭포와 숙소·식사 정보를 정리합니다.",
  "emoji": "/emoji/si-phan-don.webp",
  "tone": "mint",
  "cover": "/images/places/si-phan-don-cover.jpg",
  "coverCredit": {
    "author": "Basile Morin",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Li_Phi_Falls.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/si-phan-don-1.webp",
      "alt": "메콩강변의 돈콘 마을 집들",
      "caption": "돈콘의 메콩강변 마을",
      "credit": {
        "author": "Dominic Nelson",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Don_Khon_-_houses_along_the_Mekong_-_Aug_2024.jpg"
      }
    },
    {
      "src": "/images/places/si-phan-don-2.webp",
      "alt": "돈콘의 옛 기관차 위에 올라선 염소들",
      "caption": "돈콘의 옛 기관차",
      "credit": {
        "author": "Basile Morin",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Historic_locomotive_hosting_goats_in_Don_Khon,_Si_Phan_Don,_Laos.jpg"
      }
    },
    {
      "src": "/images/places/si-phan-don-3.webp",
      "alt": "모래톱에 정박한 나룻배들",
      "caption": "돈콘 메콩강변의 나룻배",
      "credit": {
        "author": "Basile Morin",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Landscape_of_Don_Khon_with_pirogues_and_children.jpg"
      }
    },
    {
      "src": "/images/places/si-phan-don-4.webp",
      "alt": "돈콘의 프랑스식 건물",
      "caption": "돈콘의 프랑스 식민지 시절 건물",
      "credit": {
        "author": "Adam Jones",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Don_Khon_Island_-_Laos_-_French_Architecture.JPG"
      }
    }
  ],
  "keyPoints": [
    "시판돈은 \"4000개 섬\"이라는 뜻이지만 실제로는 수백 개예요. 강물이 불어나는 우기에는 절반이 물에 잠겨요",
    "돈뎃은 배낭여행자 섬, 돈콘은 더 조용하고 프랑스 식민지 때 유적이 남은 섬, 돈콩은 가장 크고 현지 생활을 보기 좋은 섬이에요",
    "섬 안에서는 걷거나 자전거로 다니고, 본토 반 나까상이 ATM과 물건을 마련할 마지막 기회예요"
  ],
  "sections": [
    {
      "emoji": "🏝️",
      "title": "어떤 섬들일까요",
      "items": [
        "\"시판돈\"은 \"4000개 섬\"이라는 뜻이지만 실제로는 수백 개이고, 메콩강이 불어나는 시기에는 절반이 물에 잠겨요.",
        "돈뎃: 가장 대표적인 여행자 섬이에요. 배낭여행자용 시설이 가장 많아요.",
        "돈콘: 돈뎃보다 조금 더 싸고 조용해요. 프랑스 식민지 시절의 흔적이 남아 있어요.",
        "돈콩: 가장 큰 섬이에요. 관광지는 아니지만 메콩강변의 라오스 생활을 보기에 좋아요.",
        "돈솜: 두 번째로 큰 섬이에요. 마찬가지로 관광지는 아니에요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "라오스 남부에서: 13번 국도를 따라 캄보디아 국경 쪽으로 가는 버스를 타고(예: 팍세 출발) 반 나까상에서 내려요. 그곳 선착장에서 배로 돈콩·돈뎃으로 건너가요.",
        "팍세에서 반 나까상까지 점보(툭툭)는 70,000낍, 반 나까상에서 돈뎃까지 배는 여럿이 타면 1인 20,000낍, 혼자면 40,000낍이에요(자료 기준). 팍세에서 미니버스와 배를 합친 표는 65,000낍이라고 안내돼요.",
        "숙소나 자전거 대여점이 버스와 배를 묶은 표를 팔기도 해요. 숙소 픽업 포함으로 팍세에서 돈콘까지 190,000낍이라는 안내도 있어요(자료상 2026년 11월).",
        "캄보디아에서: 끄라체(15달러)나 스퉁트렝(12달러)에서 밴을 타면 돈뎃·돈콩까지 가는 배 값이 포함돼요. 일부 숙소가 50달러에 표를 팔려 하니 주의하세요.",
        "프놈펜에서 오는 아침 버스는 약 7시간 걸리고, 국경에서 직원이 여권과 비자비를 걷어 대신 처리해줘요. 비자비는 대개 30~35달러이고 나라마다 더 낼 수도 있어요.",
        "국경은 숲속의 길목일 뿐이라 이동편이 거의 없어요. 시판돈까지 한 번에 가는 표를 사는 것이 좋아요.",
        "반 나까상에서 배를 탈 때 여행사가 뱃삯으로 5,000낍만 주기도 해요. 실제 뱃삯은 1인 20,000낍이에요(자료상 2023년)."
      ]
    },
    {
      "emoji": "🚲",
      "title": "섬에서 다니는 법",
      "items": [
        "대부분 사람 힘으로 다녀요. 섬이 작아서 걸어 다닐 수 있고, 먼 곳은 자전거가 편해요. 자전거는 어디서나 빌릴 수 있고 하루 약 1.5달러예요.",
        "오토바이(100cc)는 24시간 90,000낍에 빌려 주는 사람이 있다고 해요(자료상 2012년, 여권 맡김). 돈뎃의 길은 울퉁불퉁하고 진흙이 많은 곳이 있어서 자전거든 오토바이든 조심해야 해요.",
        "아주 귀찮다면 현지인에게 작은 값을 주고 오토바이 뒤에 타고 갈 수도 있어요."
      ]
    },
    {
      "emoji": "💦",
      "title": "볼거리와 할 거리",
      "items": [
        "돈콘의 리피 폭포: 걸어서 갈 수 있고 입장료가 있어요.",
        "콘파펭 폭포: 동남아시아에서 가장 큰 폭포라고 해요. 입장료 30,000낍이고 본토 반 나까상에서 툭툭으로 가요.",
        "보트 투어는 5달러부터 있고, 가고 싶은 곳이 있으면 뱃사공에게 직접 말해도 돼요.",
        "자전거로 두 섬을 돌면서 논, 소, 닭, 오리, 돼지, 물소 같은 시골 풍경과 사원을 볼 수 있어요. 사원에서는 신발을 벗어요.",
        "라오스의 마지막 강돌고래는 2022년에 죽었어요. 국경 너머 캄보디아 끄라체에 작은 무리가 남아 있어요.",
        "돈뎃 북쪽 선착장 해변에서 캔들·기타·북 파티를 하는 사람들이 있는데, 당국과 주민, 다른 여행자들이 귀찮아하는 행동이에요. 일몰 파티는 숙소에 물어보세요."
      ]
    },
    {
      "emoji": "🍜",
      "title": "먹고 마시고 쉬기",
      "items": [
        "식당은 라오 음식과 여행자 메뉴(바나나 팬케이크, 갈릭 브레드, 팟타이)가 기본이에요. 한 끼에 3달러를 넘기기 어려워요.",
        "라오 음식을 드세요. 전부 손으로 만들고, 말하지 않으면 맵게 나와요. 서양식은 품질이 떨어져요.",
        "맥주라오는 큰 병 15,000낍, 과일 쉐이크는 30,000낍 정도예요(자료상 2026년 11월). 서쪽 끝은 숙소가 적어서 일몰이 좋아요.",
        "돈뎃도 라오스 대부분처럼 밤 11시쯤 문을 닫고, 한 곳 정도만 한 시간 더 열어요.",
        "숙소는 강가 방갈로가 대부분이고 모기장, 더블 침대, 베란다가 있어요. 화장실과 샤워실은 공용인 곳이 많고 정전이 가끔 있어요. 온수와 에어컨이 있는 고급 방갈로는 값이 훨씬 비싸요.",
        "돈콘은 숙소 선택지가 돈뎃보다 적지만 더 조용하고 현지다운 분위기예요. 두 섬을 잇는 다리를 건너면 서비스 시설이 모인 거리가 있어요."
      ]
    },
    {
      "emoji": "🧳",
      "title": "준비물과 떠날 때",
      "items": [
        "장 볼 곳은 팍세나 반 나까상이에요. 반 나까상이 ATM을 쓰고 빠뜨린 물건을 살 마지막 기회예요. 섬에는 선크림 같은 기본품과 돈뎃의 작은 시장이 있어요.",
        "캄보디아로 갈 때: 모든 섬에서 버스표를 살 수 있어요. 가격이 비싸 보이는 것은 캄보디아가 라오스보다 물가가 높기 때문이에요. 팍세에서 프놈펜까지 국제 버스는 약 14달러(자료 기준)예요.",
        "국경에서는 현금으로 라오스 쪽 \"스탬프 비용\" 1달러, 캄보디아 쪽 비자 약 32달러와 처리비 1달러, 건강 검사 2달러 등을 요구해요. 사진을 깜빡하면 2달러를 더 내요.",
        "스퉁트렝 쪽은 아침에 배가 있어요. 표에 배삯까지 포함됐는지 확인하세요. 국경까지만 가는 표는 사지 마세요. 거기서 차 구하기가 매우 어려워요.",
        "시판돈에서 팍세·챔파삭으로 가는 표는 섬에서 팔고, 매일 11시에 출발하며 버스와 배 포함 60,000낍이에요(자료 기준).",
        "배는 11시 출발이라고 해도 보통 11시 30분쯤이나 배가 찰 때 떠나요. 여유 있게 움직이세요."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "알아 둘 점",
      "items": [
        "돈뎃에서는 대마초와 환각 버섯 같은 것이 팔리고 강변 식당 일부가 묵인한다고 해요. 하지만 라오스에서 마약은 불법이에요. 어디서나 허용된다고 생각하지 마세요.",
        "2018년에 중국이 2050년까지 최대 90억 달러를 투자하는 99㎢ 규모의 특별경제구역 계획이 발표됐어요. 2025년 기준으로 약속한 시설은 거의 지어지지 않았고 공사가 멈춘 듯 보인다고 해요.",
        "배삯, 버스표, 비자비는 자주 바뀌고 안내마다 연도가 달라요. 갈 때 숙소에서 다시 확인하세요."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 마약 관련 안내는 여행자 후기일 뿐이고, 라오스에서는 불법이에요.",
  "sources": [
    {
      "label": "위키보야지 \"Si Phan Don\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Si_Phan_Don"
    }
  ],
  "checkedOn": "2026-12-09"
}

// 농키아우·무앙응오이 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const nongKhiawGuide: Guide = {
  "slug": "nong-khiaw",
  "icon": "i-lucide-mountain",
  "title": "농키아우·무앙응오이 여행 정보",
  "summary": "남우강변의 석회암 산 마을 농키아우의 가는 방법, 전망대 하이킹, 동굴, 숙소와 식사 정보를 정리합니다.",
  "emoji": "/emoji/nong-khiaw.webp",
  "tone": "peach",
  "cover": "/images/places/nong-khiaw-cover.jpg",
  "coverCredit": {
    "author": "Ekrem Canli",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nong_Khiaw_pano(1).jpg"
  },
  "gallery": [
    {
      "src": "/images/places/nong-khiaw-1.webp",
      "alt": "산 위에서 내려다본 농키아우 마을",
      "caption": "산에서 본 농키아우",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:View_of_Nong_Khiaw_2.jpg"
      }
    },
    {
      "src": "/images/places/nong-khiaw-2.webp",
      "alt": "다리에서 본 남우강 선착장과 배들",
      "caption": "다리에서 본 선착장",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:View_of_Nong_Khiaw_from_the_bridge.jpg"
      }
    },
    {
      "src": "/images/places/nong-khiaw-3.webp",
      "alt": "남우강과 석회암 산",
      "caption": "남우강과 석회암 산",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nong_Khiaw_Nam_Ou.jpg"
      }
    },
    {
      "src": "/images/places/nong-khiaw-4.webp",
      "alt": "위에서 본 농키아우 마을과 선착장",
      "caption": "농키아우 마을과 선착장",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nong_Khiaw_Pier.jpg"
      }
    }
  ],
  "keyPoints": [
    "농키아우는 남우강변의 작은 마을로, 방비엥 북쪽에서 가장 멋진 석회암 산에 둘러싸여 있어요",
    "루앙프라방에서 육로로 3~4시간이에요. 댐이 생겨서 루앙프라방에서 오는 배는 더 이상 다니지 않아요",
    "전망대 하이킹, 파톡 동굴, 100개 폭포 트레킹이 대표적인 할 거리예요"
  ],
  "sections": [
    {
      "emoji": "🏞️",
      "title": "어떤 곳일까요",
      "items": [
        "남우(Nam Ou)강변의 소박한 마을이에요. 방비엥 북쪽에서 가장 멋지다는 석회암 산 사이에 끼어 있어요.",
        "더 외딴 무앙응오이로 가는 길목이라 지나가는 여행자가 많지만, 마을 자체도 매력이 있어요. 숙소가 다양하고 24시간 전기가 들어와요.",
        "큰 콘크리트 다리가 강 서쪽의 농키아우와 동쪽의 반 솝훈 마을을 이어요. 강이 보이는 방갈로는 동쪽에 많아요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "루앙프라방에서 육로로 3~4시간이에요. 버스는 매일 오전 9시, 11시쯤 있고 4시간 이상에 70,000낍, 미니밴은 3.5시간에 50,000낍이에요(자료 기준, 시간·요금은 계절과 시간대에 따라 달라요).",
        "버스터미널은 마을 서쪽이에요. 다리와 선착장까지 걸어서 15분쯤, 툭툭은 10,000낍이에요. 터미널 매표소는 오전 8~11시에 열고 영어가 통해요.",
        "무앙싸이(우돔싸이)에서는 먼저 빡몽까지 간 뒤 미니밴으로 갈아타요. 루앙남타에서는 11시 직행 미니버스가 있었고 6시간에 100,000낍이었어요(자료상 2017년 10월).",
        "배편은 댐 때문에 사정이 달라졌어요. 루앙프라방에서 오는 배는 없고, 일부 업체가 댐 뒤까지 밴으로 간 뒤 배를 타는 혼합 이동을 팔아요.",
        "버스는 정해진 시간보다 늦거나, 자리가 차면 먼저 떠나요. 표는 미리 사고 이름을 남겨 두세요."
      ]
    },
    {
      "emoji": "🛶",
      "title": "무앙응오이 가는 배",
      "items": [
        "무앙응오이느아로 가는 배는 10시 30분과 14시 30분에 떠나고 1시간 조금 넘게 걸리며 25,000낍이에요(자료 기준).",
        "손님이 10명쯤 안 되면 배를 띄우려고 추가 요금을 내야 할 수 있어요. 첫 배는 무앙쿠아까지 가고, 댐 구간은 미니버스로 건너가요.",
        "전용 배는 편도 300,000~400,000낍이에요. 스피드보트는 30분이지만 더 위험하다는 안내가 있어요.",
        "무앙응오이로 가기 전에 농키아우에서 ATM으로 현금을 뽑아 두면 편해요."
      ]
    },
    {
      "emoji": "⛰️",
      "title": "전망대와 하이킹",
      "items": [
        "파데앙 전망대: 가장 유명한 전망대예요. 다리에서 동쪽으로 500m쯤이고 오르는 데 1~1.5시간, 일출·일몰 명소예요. 입장료 50,000낍(자료상 2025년 3월).",
        "솜낭 전망대: 30분 조금 넘게 걸려서 가장 쉬운 코스예요. 입장료 40,000낍(자료상 2025년 3월).",
        "파노이·파까오 전망대: 한 장으로 두 곳을 볼 수 있어요. 파노이는 약 35분으로 쉽고, 파까오는 약 2시간으로 더 힘들어요. 50,000낍(자료상 2025년 2월).",
        "낭논 산(잠자는 여인) 전망대는 강 북쪽에 있고 약 1.5시간, 꽤 힘든 코스라 경험 있는 사람에게 권해요. 30,000낍.",
        "파메리와 파께우롬 전망대는 오르는 데 약 2시간씩 걸리는 힘든 코스예요. 파께우롬은 해발 1,088m예요.",
        "대부분 입장료를 내야 하고 금액은 자주 바뀌어요. 오르기 전에 입구에서 확인하세요."
      ]
    },
    {
      "emoji": "🕳️",
      "title": "동굴과 마을",
      "items": [
        "파톡 동굴: 마을에서 2km쯤, 강 건너편이에요. 석회암 절벽 높은 곳에 있는 동굴로, 제2차 인도차이나 전쟁(베트남 전쟁) 때 주민과 빠텟라오 병사들의 은신처였어요. 가파른 콘크리트 계단으로 오르고, 안에는 지휘소 자리를 알리는 표지가 있어요. 입구에서 손전등을 빌려 줘요. 입장료 50,000낍(자료상 2025년 2월).",
        "반 만다: 마을에서 남쪽으로 2km쯤 떨어진 작은 마을이에요. 작은 \"비밀 전쟁\" 박물관과 동굴이 있고 입장료는 50,000낍(자료상 2025년 2월)이에요.",
        "마을 주변 논길과 강변 흙길을 걷거나 자전거로 돌아도 좋아요."
      ]
    },
    {
      "emoji": "🚲",
      "title": "트레킹과 액티비티",
      "items": [
        "여행사와 게스트하우스에서 1·2·3일 트레킹과 홈스테이를 팔아요. 가장 인기 있는 건 \"100개 폭포\" 정글 하이킹이에요. 참가자가 많을수록 값이 내려가요.",
        "카약, 자전거, 트레킹, 암벽 등반, 하강(앱세일링)도 할 수 있어요.",
        "산악자전거를 타고 동쪽의 크무·몽 마을까지 가 볼 수 있어요. 자전거 대여는 도시 자전거 10,000낍, 산악자전거 50,000낍 수준이었어요(자료 기준).",
        "허브 스팀 목욕과 마사지를 받을 수 있는 곳도 있어요."
      ]
    },
    {
      "emoji": "🍜",
      "title": "먹고 자기",
      "items": [
        "마을 가게는 현지 주민용이라 기본 생필품 정도만 팔아요. 다리 근처 서쪽에 작은 마트가 있어요.",
        "식당은 라오 음식, 서양식, 인도 음식이 있고 강이 보이는 테라스도 있어요. 현지 대표 요리로는 \"쪼 막렌\"(라오식 볶은 토마토 소스에 찐 채소를 찍어 먹는 요리, 15,000낍 수준)이 있어요.",
        "숙소는 3만~6만낍대 방갈로부터 강이 보이는 중급 방갈로(아침 포함 24만~35만낍 수준)까지 있어요. 요금은 시기별로 많이 달라요(자료 기준).",
        "일부 저가 숙소는 창문에 창살이 없고 모기장이 쉽게 떨어지니 귀중품을 조심하세요."
      ]
    },
    {
      "emoji": "🏧",
      "title": "돈과 다음 목적지",
      "items": [
        "다리 서쪽 언덕 위쪽에 BCEL 은행과 ATM이 있고, 다리 동쪽 끝에도 ATM이 하나 있어요. 환전은 선착장 근처 여행사 등에서도 가능해요.",
        "다음 목적지: 무앙응오이느아(배로 1시간), 루앙프라방(버스 또는 미니밴·택시 1인 120,000낍), 무앙싸이(매일 운행, 150,000낍), 루앙남타(매일 운행, 200,000낍). 마지막 세 가지는 자료상 2025년 2월 기준이에요."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 버스·배 시간과 전망대 입장료는 자주 바뀌니 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Nong Khiaw\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Nong_Khiaw"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 루앙남타 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const luangNamthaGuide: Guide = {
  "slug": "luang-namtha",
  "icon": "i-lucide-trees",
  "title": "루앙남타 여행 정보",
  "summary": "소수민족 마을 트레킹의 거점 루앙남타에 가는 법, 다니는 법, 트레킹 고르는 요령과 식사·숙소 정보를 정리합니다.",
  "emoji": "/emoji/luang-namtha.webp",
  "tone": "sky",
  "cover": "/images/places/luang-namtha-cover.jpg",
  "coverCredit": {
    "author": "Jpatokal",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:LuangNamtha_Countryside.JPG"
  },
  "gallery": [
    {
      "src": "/images/places/luang-namtha-1.webp",
      "alt": "산이 보이는 루앙남타의 도로",
      "caption": "루앙남타의 도로",
      "credit": {
        "author": "Sainamtha",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Luang_Namtha1_(cropped).jpg"
      }
    },
    {
      "src": "/images/places/luang-namtha-2.webp",
      "alt": "물 위의 나무 다리",
      "caption": "루앙남타의 나무 다리",
      "credit": {
        "author": "Sainamtha",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Luang_Namtha7.jpg"
      }
    },
    {
      "src": "/images/places/luang-namtha-3.webp",
      "alt": "강가의 채소밭",
      "caption": "강가의 채소밭",
      "credit": {
        "author": "Sainamtha",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Luang_Namtha8.jpg"
      }
    },
    {
      "src": "/images/places/luang-namtha-4.webp",
      "alt": "북서쪽에서 내려다본 루앙남타 시내",
      "caption": "북서쪽에서 본 루앙남타",
      "credit": {
        "author": "Brian Dell",
        "license": "Public domain",
        "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Luang_NamTha_from_northwest.JPG"
      }
    }
  ],
  "keyPoints": [
    "루앙남타는 중국에서 라오스로 들어오는 길목이자, 남하 국립보호구역과 소수민족 마을 트레킹의 출발점이에요",
    "시내는 \"신시가지\"(여행사·은행·숙소가 모인 곳)와 6km 떨어진 \"구시가지\"(공항 근처)로 나뉘어요",
    "트레킹은 여행사마다 값이 다르니, 사람이 많을수록 싸지고 수익이 마을과 가이드에게 돌아가는지도 확인하세요"
  ],
  "sections": [
    {
      "emoji": "🌄",
      "title": "어떤 곳일까요",
      "items": [
        "남타강변에 있는 라오스 북부 루앙남타주의 가장 큰 도시예요. 이름은 \"타강 주변 지역\"이라는 뜻이에요.",
        "중국에서 라오스로 들어오는 배낭여행 길목이자, 후아이싸이~루앙프라방 사이 힘든 배 여행의 대안으로 알려졌어요. 요즘은 남하 국립보호구역(NPA)으로 가는 소수민족 마을 트레킹의 출발점으로 인기가 높아요.",
        "눈이 번쩍 뜨이는 볼거리는 적지만 아담하고 편안한 도시예요.",
        "구시가지는 공항 근처이고 1970년대 미군의 폭격을 받았어요. 지금의 중심은 북쪽 신시가지로 트레킹 업체, 은행, 관공서, 대부분의 숙소가 있어요. 두 곳은 약 6km 떨어져 있어요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "비행기: 루앙남타 공항(LXG)에 비엔티안에서 오는 라오 항공 등의 항공편이 있어요. 공항 앞에서 합승 툭툭이 시내까지 10,000낍(실제로는 20,000낍이 흔해요)에 가요(자료 기준).",
        "시내 안·주 내 목적지용 버스터미널은 숙소 거리 서쪽 큰길에 있고, 먼 곳으로 가는 중앙 터미널은 시내에서 약 10km 떨어져 있어요. 툭툭은 1인 10,000낍, 혼자면 20,000낍 수준이에요.",
        "후아이싸이(보케오)행 버스는 9시와 12시 30분에 있고 약 4시간, 55,000낍이에요. 같은 날 태국으로 넘어갈 수 있어요(자료 기준).",
        "루앙프라방행은 8~12시간 걸려요. 일반 버스 100,000낍, 미니밴 130,000낍, VIP 버스 110,000낍 정도이고 시내에서 사면 더 비싸요. 도로가 좋지 않고 우기에는 산사태로 위험할 수 있어요(자료 기준).",
        "비엔티안행은 매일 8시 30분에 출발하고 180,000낍이에요. 무앙싸이에서 오는 버스는 약 4시간, 40,000낍이에요(자료 기준).",
        "무앙싱에서 오는 버스는 1~2시간 걸려요. 육로로 중국 쪽(보텐 국경)과도 연결돼요."
      ]
    },
    {
      "emoji": "🛂",
      "title": "중국에서 오는 길",
      "items": [
        "중국 징훙에서 오는 직행 맥시버스, 멍라에서 보텐 국경을 지나 루앙남타로 오는 버스가 있어요(자료 기준, 요금과 시간은 시기별로 달라요).",
        "국경에서는 짐을 들고 중국 세관 검색대를 지나야 해요. 국경에서 라오스 비자를 받을 수 있지만, 킵이나 위안으로 내면 환율이 나쁘니 달러로 내는 편이 싸요.",
        "중국으로 갈 때는 비자를 미리 받아야 해요. 자료에는 비엔티안이나 치앙마이의 중국 대사관·영사관, 루앙남타의 중국 영사관(2015년 기준)이 나와요.",
        "중국어로는 루앙남타를 \"난타(Nan Ta)\"라고 부르기도 해요."
      ]
    },
    {
      "emoji": "🚲",
      "title": "시내에서 다니는 법",
      "items": [
        "신시가지는 걸어서 다닐 수 있어요. 공항, 버스터미널, 선착장까지는 툭툭(10,000낍 수준)을 타면 돼요.",
        "큰길의 가게에서 산악자전거를 하루 15,000낍(시간당 3,000낍)에 빌릴 수 있어요(자료 기준).",
        "소형 오토바이는 헬멧 포함 하루 30,000~50,000낍 수준이에요(자료 기준). 야시장 맞은편 등에서 빌릴 수 있어요. 무앙싱까지 약 2시간이고 풍경이 좋아요."
      ]
    },
    {
      "emoji": "🥾",
      "title": "트레킹 고르는 법",
      "items": [
        "큰길을 따라 야시장 근처에 트레킹 업체가 최소 대여섯 곳 있어요. 일수, 방문 마을, 폭포, 정글, 카약, 자전거 등 구성은 비슷하고, 사람이 많을수록 가격이 내려가요.",
        "가격은 업체마다 달라서 여러 곳을 비교하는 게 좋아요. 요금이 현지 가이드와 마을에 공평하게 돌아가는지도 확인하세요. 장비(침낭, 매트)의 상태도 업체마다 달라요.",
        "가격은 정중하게 흥정하고, 달러 말고 킵으로 내면 현지 물가와 비교하기 쉬워요.",
        "정글 풍경을 원하면 미리 분명히 말하세요. 많은 트레킹이 논과 농경지를 주로 지나요.",
        "루앙남타 관광국의 에코 가이드 서비스는 최대 4일 트레킹을 하루 평균 30달러 선(자료 기준)에 운영하고, 인원이 4~8명이면 1인 요금이 내려가요."
      ]
    },
    {
      "emoji": "🌳",
      "title": "주변 즐길 거리",
      "items": [
        "마을과 폭포: 시내 가까이에 남디 폭포가 있고, 무앙싱 근처에 능푸쿠롬 폭포가 있어요. 자전거나 툭툭으로 길가 마을을 직접 돌아볼 수도 있어요.",
        "자전거: 루앙남타에서 중국 국경(보텐)까지 왕복 약 120km의 길이 포장이 잘 돼 있고 차가 적어서 자전거 여행에 좋다는 안내가 있어요.",
        "오토바이로 무앙날래, 비엥푸카, 무앙싱 쪽 시골 풍경을 둘러볼 수 있어요.",
        "허브 사우나: 시내에 여러 곳이 있어요. 가장 유명한 곳은 외국인 요금 50,000낍, 마사지는 100,000낍이에요(자료상 2023년 12월)."
      ]
    },
    {
      "emoji": "🍜",
      "title": "먹고 마시고 자기",
      "items": [
        "식당은 대체로 라오, 태국, 서양풍 메뉴가 비슷해요. 이색 음식을 먹고 싶다면 야시장이 좋아요. 수프, 랍, 닭 바비큐, 라오 커피, 과일 등이 있어요.",
        "낮에는 송태우 정류장 맞은편 시장에서 현지 음식을 팔아요. 튀긴 바나나 1,000낍, 옥수수 500낍 수준이에요(자료 기준).",
        "소수민족 음식(타이담, 아카, 리수 요리)을 하는 식당도 있어요.",
        "루앙남타는 파티 도시가 아니에요. 가게는 밤 11시까지 문을 닫아야 해요. 그래도 시원한 비어라오는 쉽게 구할 수 있어요.",
        "숙소는 1박 5만~7만낍대 게스트하우스부터 15만~20만낍대 호텔까지 있어요(자료 기준). 대부분 신시가지 큰길 주변에 모여 있어요."
      ]
    },
    {
      "emoji": "🏧",
      "title": "돈과 알아 둘 점",
      "items": [
        "은행 두 곳과 우체국이 큰길에 있어요. BCEL ATM은 현금이 안 나온다는 불만이 종종 있고, 수수료 20,000낍에 1회 한도 1,500,000낍이에요(자료 기준).",
        "가장 큰 슈퍼마켓은 큰길과 나란한 둘째 길, 야시장 서쪽에 있어요.",
        "무앙싱에서 매일 시내로 와서 수공예품을 파는 아카족 여성들이 있는데, 불법 물건을 권하기도 하니 무시하세요. 라오스에서 마약은 불법이에요.",
        "길 가에서 \"시민 불만 상자\"를 볼 수 있어요. 칭찬 한마디 남겨도 좋아요."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 교통편과 국경 규정은 자주 바뀌니 가기 전에 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Luang Namtha\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Luang_Namtha"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 북부 라오스 한눈에 보기 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const northGuide: Guide = {
  "slug": "north-laos",
  "icon": "i-lucide-compass",
  "title": "북부 라오스 한눈에 보기",
  "summary": "루앙프라방에서 농키아우, 루앙남타, 므앙싱, 우돔싸이, 퐁살리까지 이어지는 북부 이동 경로와 도시별 특징을 한 번에 정리합니다.",
  "emoji": "/emoji/north-laos.webp",
  "tone": "peach",
  "cover": "/images/places/nong-khiaw-cover.jpg",
  "coverCredit": {
    "author": "Ekrem Canli",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nong_Khiaw_pano(1).jpg"
  },
  "gallery": [
    {
      "src": "/images/places/luang-namtha-cover.jpg",
      "alt": "루앙남타의 시골 풍경",
      "caption": "루앙남타",
      "credit": {
        "author": "Jpatokal",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:LuangNamtha_Countryside.JPG"
      }
    },
    {
      "src": "/images/places/oudomxay-cover.jpg",
      "alt": "우돔싸이의 구름바다",
      "caption": "우돔싸이주의 구름바다",
      "credit": {
        "author": "Luisah",
        "license": "Public domain",
        "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Sea_of_Clouds_Ody.JPG"
      }
    },
    {
      "src": "/images/places/phongsali-muang-khua-cover.jpg",
      "alt": "산에서 본 퐁살리 시가지",
      "caption": "퐁살리",
      "credit": {
        "author": "Stefan Auth",
        "license": "Public domain",
        "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phongsali1.jpg"
      }
    },
    {
      "src": "/images/places/nong-khiaw-1.webp",
      "alt": "산 위에서 내려다본 농키아우 마을",
      "caption": "농키아우",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:View_of_Nong_Khiaw_2.jpg"
      }
    }
  ],
  "keyPoints": [
    "북부는 우돔싸이(무앙싸이)가 교통의 요충지예요. 루앙남타, 농키아우, 퐁살리 쪽 길이 여기서 갈라져요",
    "농키아우는 산 전망대와 남우강, 루앙남타·므앙싱은 소수민족 마을 트레킹, 무앙쿠아·퐁살리는 가장 외딴 북쪽 끝이에요",
    "도로와 배 시간은 우기(5~10월)와 댐 공사 때문에 자주 바뀌니 출발 전에 꼭 다시 확인하세요"
  ],
  "sections": [
    {
      "emoji": "🧭",
      "title": "도시별 특징",
      "items": [
        "농키아우: 석회암 산에 둘러싸인 남우강변 마을이에요. 전망대 하이킹, 파톡 동굴, 100개 폭포 트레킹이 대표예요. 무앙응오이느아로 가는 배의 출발점이기도 해요.",
        "루앙남타: 남하 국립보호구역과 소수민족 마을 트레킹의 거점이에요. 중국과 태국(후아이싸이) 방면으로 이어지는 길목이에요.",
        "므앙싱: 루앙남타에서 북서쪽으로 약 60km, 미얀마·중국 국경 쪽이에요. 아카족·타이르족 마을과 이른 아침 시장이 볼만해요.",
        "우돔싸이(무앙싸이): 북부에서 가장 큰 도시이자 교통 요충지예요. 쿠무족 마을 홈스테이, 촘옹 동굴, 남깟 폭포가 있어요.",
        "무앙쿠아·퐁살리: 남우강 북쪽, 가장 외딴 지역이에요. 무앙쿠아는 환승지로 많이 쓰이고 퐁살리는 라오스 최북단 도시예요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "주요 구간 이동 정리",
      "items": [
        "루앙프라방 → 농키아우: 버스·미니밴으로 3~4시간, 50,000~70,000낍이에요. 배편은 댐 때문에 없어졌어요.",
        "농키아우 → 무앙응오이느아: 배로 1시간쯤, 25,000낍이에요(10시 30분, 14시 30분).",
        "농키아우 → 우돔싸이: 3시간쯤, 150,000낍이에요(자료상 2025년 2월). 농키아우 → 루앙남타는 매일 있고 200,000낍이에요(같은 자료).",
        "루앙프라방 → 우돔싸이: 하루 3번, 약 6시간, 120,000낍이에요.",
        "우돔싸이 ↔ 루앙남타: 4시간 안팎, 80,000낍이에요.",
        "루앙남타 ↔ 므앙싱: 2시간 안팎, 80,000낍이에요.",
        "루앙남타 → 루앙프라방: 8~12시간, 100,000~130,000낍이에요. 도로가 안 좋고 우기에는 산사태 위험이 있어요.",
        "우돔싸이 → 무앙쿠아: 버스 35,000낍이에요. 우기에는 길이 막힐 수 있어요.",
        "무앙쿠아 → 무앙응오이느아·농키아우: 오전 9시 30분 배(댐 구간은 송태우로 우회)예요.",
        "분느아 → 퐁살리: 버스로 1시간 조금 넘게, 15,000낍이에요.",
        "모든 요금은 자료 기준이고 연도가 다르니 대략적인 기준으로만 보세요."
      ]
    },
    {
      "emoji": "🗺️",
      "title": "경로 예시와 준비",
      "items": [
        "경로 예시(위 교통편을 이어 붙인 것이에요): 루앙프라방 → 농키아우 → (무앙응오이느아) → 우돔싸이 → 루앙남타 → 므앙싱 순으로 돌면 같은 길을 되돌아오지 않아요.",
        "국경: 루앙남타에서 중국(보텐~멍라 쪽)과 태국(후아이싸이 쪽)으로 나갈 수 있고, 무앙쿠아에서는 베트남 디엔비엔푸 쪽 국경으로 이어져요.",
        "시간 여유를 두세요. 북부 버스는 시간표대로 가지 않고 자리가 차면 떠나요. 표는 미리 사 두세요.",
        "현금을 넉넉히 준비하세요. 작은 마을에는 ATM이 없거나 현금이 안 나오는 경우가 있어요. 농키아우와 우돔싸이에서 미리 뽑아 두면 좋아요."
      ]
    },
    {
      "emoji": "🌦️",
      "title": "계절과 준비물",
      "items": [
        "우기는 5~10월이에요. 이 시기에는 도로가 무너지거나 막힐 수 있고 일부 구간 이동이 어려워요.",
        "11~2월은 서늘하고 건조해요. 산악 지역은 밤에 5도까지 내려가니 따뜻한 옷이 필요해요.",
        "3~4월은 가장 덥고 40도에 가까워질 수 있어요.",
        "트레킹은 업체마다 가격과 장비가 달라요. 여러 곳을 비교하고, 요금이 현지 가이드와 마을에 공평하게 돌아가는지 확인하세요."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 모아 옮긴 것이라 지금과 다를 수 있어요. 자세한 내용은 각 지역 가이드를 보고, 출발 전에 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Nong Khiaw\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Nong_Khiaw"
    },
    {
      "label": "위키보야지 \"Luang Namtha\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Luang_Namtha"
    },
    {
      "label": "위키보야지 \"Muang Sing\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Muang_Sing"
    },
    {
      "label": "위키보야지 \"Muang Xay\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Muang_Xay"
    },
    {
      "label": "위키보야지 \"Muang Khua\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Muang_Khua"
    },
    {
      "label": "위키보야지 \"Phongsali\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Phongsali"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 우돔싸이 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const oudomxayGuide: Guide = {
  "slug": "oudomxay",
  "icon": "i-lucide-train-front",
  "title": "우돔싸이(무앙싸이) 여행 정보",
  "summary": "북부 라오스 교통의 요충지 우돔싸이의 가는 방법, 볼거리, 쿠무족 마을과 동굴, 먹고 자는 정보를 정리합니다.",
  "emoji": "/emoji/oudomxay.webp",
  "tone": "sun",
  "cover": "/images/places/oudomxay-cover.jpg",
  "coverCredit": {
    "author": "Luisah",
    "license": "Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Sea_of_Clouds_Ody.JPG"
  },
  "gallery": [
    {
      "src": "/images/places/oudomxay-1.webp",
      "alt": "우돔싸이 시내 거리",
      "caption": "우돔싸이 거리",
      "credit": {
        "author": "Luisah",
        "license": "Public domain",
        "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Oudomxay.JPG"
      }
    },
    {
      "src": "/images/places/oudomxay-2.webp",
      "alt": "우돔싸이주 산골 마을의 오두막",
      "caption": "우돔싸이주의 마을",
      "credit": {
        "author": "Vinko Rajic",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Laos_village_-_panoramio_(3).jpg"
      }
    }
  ],
  "keyPoints": [
    "우돔싸이(무앙싸이)는 중국과 베트남을 잇는 길목에 있는 북부 라오스에서 가장 큰 도시예요. 육로로 다니면 한 번쯤 지나가게 돼요",
    "새 버스터미널은 시내에서 남쪽으로 약 6km 떨어져 있어요. 툭툭 요금과 이동 시간을 미리 생각해 두세요",
    "쿠무족 마을 홈스테이, 촘옹 동굴, 남깟 폭포 같은 자연 코스는 지방 관광안내소를 통해 가는 게 편해요"
  ],
  "sections": [
    {
      "emoji": "🏙️",
      "title": "어떤 곳일까요",
      "items": [
        "여러 민족이 모여 사는 우돔싸이주의 중심 도시예요. 남꼬강 유역에 있고 산에 둘러싸여 있어요.",
        "중국과 베트남을 잇는 중요한 교차로라서 번화가에서 중국의 영향이 느껴져요.",
        "투어는 관광안내소가 사실상 맡고 있어요. 무료 시내 지도는 버스터미널이나 관광안내소에서 받을 수 있어요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법",
      "items": [
        "비행기: 비엔티안에서 우돔싸이 공항(ODY)까지 라오 항공이 주 3회 있어요(1시간, 정상 요금 98달러, 자료 기준).",
        "새 버스터미널은 시내에서 남쪽으로 약 6km예요. 옛 터미널은 폐쇄됐어요. 새 터미널에서 시내까지 툭툭은 50,000낍, 걸으면 약 1시간이에요(자료 기준).",
        "루앙남타에서는 4시간 안팎에 80,000낍이에요. 우돔싸이 출발은 8시 30분, 11시 30분, 15시예요(자료 기준).",
        "농키아우에서는 3시간 안팎에 150,000낍이에요. 농키아우 출발 11시, 우돔싸이 새 터미널 출발 10시예요(자료상 2025년 2월).",
        "루앙프라방에서는 하루 3번, 약 6시간에 120,000낍이에요. 쿤밍에서는 침대 버스로 최대 15시간에 350,000낍, 하노이에서는 22시간쯤 걸려요(자료 기준).",
        "이 밖에 비엔티안, 퐁살리, 팍벵, 무앙쿠아, 보케오에서도 매일 버스가 와요. 중국행 국제 버스도 있어요.",
        "철도: 고속철도가 비엔티안과 루앙프라방을 거쳐 우돔싸이까지 이어지고, 일부는 루앙남타와 중국 국경 보텐까지 가요. 우돔싸이역은 시내 중심에서 서쪽으로 3km예요. 국경을 넘는 열차는 우돔싸이에 서지 않아서 보텐에서 타야 해요(자료상 2023년 4월)."
      ]
    },
    {
      "emoji": "🛕",
      "title": "시내 볼거리",
      "items": [
        "시내는 걸어서 다닐 수 있어요.",
        "우돔싸이 박물관: 볼거리는 많지 않지만 푸세베이 산 위에서 보는 전망이 좋아요. 해가 낮은 이른 아침에 가면 도시가 깨어나는 모습이 보여요.",
        "푸탓 사리탑: 박물관 계단 맞은편의 비슷한 계단을 올라가면 높이 18m의 탑이 있어요. 14세기에 지역 사람들이 모여 종교 축제를 열 수 있게 지은 곳이에요. 프랑스 지배 때는 군 주둔지가 됐고, 베트남 전쟁(1차 인도차이나 전쟁) 때 부서져 벽돌만 남았다가 1994년에 복원을 시작해 1997년에 끝났어요.",
        "라오 적십자 마사지: 푸탓 사리탑 아래 도로에 있고 14~20시에 열어요. 1시간 마사지 40,000낍, 사우나 15,000낍이에요(자료 기준)."
      ]
    },
    {
      "emoji": "🌲",
      "title": "자연과 마을",
      "items": [
        "반 촘옹: 쿠무족 약 500명이 사는 아름다운 마을이에요. 논으로 둘러싸이고 산에 갇혀 있어서 현대 영향이 적어요. 전기와 휴대폰 신호가 없고, 대신 전통 마을 생활을 볼 수 있어요. 많은 주민이 전통 쿠무 옷을 입어요.",
        "촘옹 동굴: 우돔싸이에서 45km, 반 촘옹에서 걸어서 50분이에요. 2006년에 발견된 북부 라오스에서 가장 큰 동굴로, 16km가 넘는 자연 터널에 반짝이는 석순과 종유석이 있고 천장 높이가 최대 50m예요.",
        "남힝 마을에서 촘옹까지 16km를 5시간쯤 걷는 힘든 하이킹도 있어요. 우돔싸이 터미널 근처 정류장에서 남힝까지 약 35,000낍이에요(자료 기준). 어느 쪽이든 마을 사람들에게 길을 물어보세요.",
        "남깟 폭포와 숲: 얼음처럼 찬 물에서 수영할 수 있고 라오스에서 가장 덜 훼손된 숲으로 꼽혀요. 오토바이로 \"남깟\" 표지판을 따라가면 되고, 지금은 민간이 관리하는 보호구역이라 자기 차량으로는 못 들어가요. 표를 사서 안내에 따라 들어가세요.",
        "하이킹: 지방 관광청이 쿠무 가정집(게스트하우스가 아닌)에서 자는 하이킹을 운영해요. 쿠무족은 다른 소수민족보다 덜 화려하지만 외국인 방문을 반기는 친절한 사람들이에요."
      ]
    },
    {
      "emoji": "🛍️",
      "title": "시장과 먹거리",
      "items": [
        "시장: 틴 시장, 논멩다 시장, 푸카우 시장 등 신선식품 시장이 세 곳 있어요. 매일 열고 토·일 오후가 특히 활기차요. 소수민족별 산물과 우돔싸이에만 있는 식재료·산림 산물이 많아요.",
        "룩싸이 시장은 관광안내소 맞은편이고 옷과 신발 코너가 있어요. 중국 상점이 모인 구역은 늦은 밤까지 열어요.",
        "대부분의 현지 식당은 밤 9시에 닫아요. 야시장(저녁 시장)에는 구이와 전골 같은 라오·아시아 음식이 있고, 중국 식당도 늦게까지 열어요.",
        "은행은 BCEL, JDB, 인도차이나 은행 등이 시내에 있어요(자료상 2025년 2월)."
      ]
    },
    {
      "emoji": "🛏️",
      "title": "자기와 알아 둘 점",
      "items": [
        "게스트하우스가 많아요. 개인 방 평균가는 300,000낍 안팎이라는 안내가 있어요(자료상 2025년 10월). 일부 숙소는 선풍기 150,000낍, 에어컨 200,000낍이었고, 오래된 자료의 6만~8만낍대 요금은 지금과 다를 수 있어요.",
        "관광안내소는 시내 중간 다리 근처에 있고 평일 8~17시에 열어요. 무료 와이파이가 있고 자전거와 오토바이도 빌려줘요.",
        "다음 목적지로 가는 버스: 루앙프라방, 농키아우, 팍벵, 무앙라, 퐁살리, 비엔티안행 버스가 있어요. 표는 한 시간 전에 사세요.",
        "쿤밍행 국제 버스는 11시 30분쯤 출발해 국경까지 3시간, 출입국 심사 후 11시간이 더 걸려요. 요금은 350,000낍이에요(자료 기준)."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 버스·열차 시각과 숙소 요금은 자주 바뀌니 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Muang Xay\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Muang_Xay"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 므앙싱 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const muangSingGuide: Guide = {
  "slug": "muang-sing",
  "icon": "i-lucide-tent",
  "title": "므앙싱 여행 정보",
  "summary": "소수민족 마을과 아침 시장으로 유명한 북서부 국경 마을 므앙싱의 가는 방법, 볼거리, 날씨와 숙소 정보를 정리합니다.",
  "emoji": "/emoji/muang-sing.webp",
  "tone": "mint",
  "cover": "/images/places/muang-sing-cover.jpg",
  "coverCredit": {
    "author": "Matt Honan",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Muang_Sing,_Laos10.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/muang-sing-1.webp",
      "alt": "므앙싱의 사원 건물",
      "caption": "므앙싱의 사원",
      "credit": {
        "author": "Ruben i",
        "license": "CC BY 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Muang_Sing,_Laos11.jpg"
      }
    },
    {
      "src": "/images/places/muang-sing-2.webp",
      "alt": "므앙싱의 시내 거리",
      "caption": "므앙싱 거리",
      "credit": {
        "author": "Gerd Eichmann",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Muang_Sing-06-Krankenstation-gje.jpg"
      }
    }
  ],
  "keyPoints": [
    "므앙싱은 루앙남타에서 북서쪽으로 약 60km 떨어진 작은 마을로, 미얀마와 중국 윈난성에 맞닿아 있어요",
    "아카족과 타이르족이 중심이고, 이른 아침 시장(7~8시)이 가장 볼만해요",
    "자전거나 가이드와 함께 8~10개 마을을 도는 하루 코스가 인기예요"
  ],
  "sections": [
    {
      "emoji": "🏔️",
      "title": "어떤 곳일까요",
      "items": [
        "라오스 북서쪽 끝 마을이에요. 고도 540~2,094m의 산악 지형이고 전통적으로 숲과 화전 농업이 많은 곳이에요.",
        "인구는 약 23,500명이고 95개 마을에 흩어져 살아요. 아카족이 절반쯤, 타이르족이 30%쯤이에요. 타이르족 마을은 북부 므앙싱 계곡에서 가장 오래된 마을들에 속해요.",
        "타이담, 몽, 미엔, 롤로족이 장을 보러 오는 교역 중심지이기도 해요.",
        "날씨: 우기는 5~10월이에요. 11~2월은 서늘하고 건조해서 밤에는 5도까지 내려가니 아침저녁에 따뜻한 옷이 필요해요. 3~4월이 가장 덥고 40도에 가까워져요. 평균 기온은 25도예요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "가는 방법과 다니는 법",
      "items": [
        "루앙남타에서 미니버스가 하루 여러 번 시내 버스터미널에서 출발해요. 2시간이 안 걸리고 80,000낍이에요. 대부분 포장된 풍경 좋은 길이에요(자료 기준).",
        "오토바이로는 루앙남타에서 약 2시간이에요.",
        "므앙싱에서 후아이싸이, 씨엥콕, 무앙롱 방면으로 가는 작은 버스나 송태우가 있어요.",
        "시내 대중교통은 없어요. 아침 시장에서 툭툭을 쉽게 잡을 수 있고, 자전거는 시내에서 빌릴 수 있어요. 가이드가 필요하면 현지 가이드가 페이스북 등에서 홍보하기도 해요."
      ]
    },
    {
      "emoji": "🏘️",
      "title": "마을과 시장",
      "items": [
        "소수민족 마을: 현지 업체의 가이드 투어나 자전거로 하루 동안 므앙싱 주변을 돌 수 있어요. 투어로는 8~10개 마을을 방문해 여러 민족의 시골 생활을 배워요. 중국 국경이 시내에서 10km쯤이라 자전거로 다녀오기 좋아요. 국경을 넘을 수는 없지만 풍경이 아름다워요.",
        "므앙싱 시장: 마을의 중심이고 지역 전체에서 사람들이 신선식품과 중국산 생필품을 사러 와요. 7~8시가 가장 좋아요. 여러 민족 상인이 채소, 과일, 고기를 팔고, 타이르 여성들이 유명한 국수를 만들어요. 타이담·타이르 등 민족의 수공예품도 볼 수 있어요.",
        "시장 옆 버스터미널 거리에 슈퍼마켓이 있고, 중국 국경에서 온 오토바이와 군화 같은 싼 물건이 보여요."
      ]
    },
    {
      "emoji": "🛕",
      "title": "박물관, 사원, 자연",
      "items": [
        "므앙싱 박물관: 월~금 9~11시 30분, 13시 30분~15시 30분. 20세기 초 이 지역을 다스린 \"작은 왕자\" 파냐 세콩의 옛 저택이고 2005년에 복원됐어요. 문화와 역사를 알아보는 출발점으로 좋아요.",
        "사원: 마을에는 사원이 27곳이 넘고, 가장 오래된 곳은 왓 씨엥차이(왓 루앙)예요. 가장 중요한 사원은 박물관 옆이에요. 왓 남깨우는 큰 승려 숙소가 있고 아름다워요.",
        "탓 씨엥뚱(씨엥뚱 사리탑): 시내에서 루앙남타 방향으로 5.5km, 언덕 위에 있어요. 므앙싱에서 가장 중요한 탑으로 부처의 목젖이 들어 있다고 전해져요. 지은 때는 알려져 있지 않아요.",
        "남깨우 폭포: 탓 씨엥뚱에서 약 2km의 여러 단 폭포예요. 므앙싱 에코가이드 서비스나 아카 체험과 함께 갈 수 있어요.",
        "파유엥 폭포: 남하 국립보호구역 안, 므앙싱에서 루앙남타 쪽으로 17km 지점이에요. 강을 따라 20분쯤 걸으면 있고 수영하기 좋아요.",
        "씨엥캥 산지와 메콩강 상류: 아직 많이 알려지지 않은 산, 폭포, 동굴이 있는 지역이고 므앙싱에서 몇 시간 거리예요. 접근이 어렵고 현지 가이드가 꼭 필요해요. 라오스에서 메콩강이 가장 북쪽에 닿는 곳이 이 근처예요."
      ]
    },
    {
      "emoji": "🛏️",
      "title": "먹고 자기",
      "items": [
        "숙소는 8만낍대 객실부터 15만낍대 방갈로, 25만낍대 에어컨 호텔까지 있어요(자료 기준). 전통 양식으로 지은 에코 롯지도 있어요.",
        "문을 닫은 게스트하우스가 꽤 있다는 안내도 있으니, 도착 전에 가능하면 확인하세요.",
        "다음 목적지는 씨엥콕, 무앙롱, 루앙남타, 후아이싸이예요."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 국경 지역이라 출입 가능한 길과 규정이 바뀔 수 있으니 현지에서 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Muang Sing\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Muang_Sing"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 퐁살리·무앙쿠아 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const phongsaliGuide: Guide = {
  "slug": "phongsali-muang-khua",
  "icon": "i-lucide-mountain-snow",
  "title": "퐁살리·무앙쿠아 여행 정보",
  "summary": "라오스 최북단 퐁살리와 남우강의 중간 기착지 무앙쿠아로 가는 길, 배편과 교통, 기본 정보를 정리합니다.",
  "emoji": "/emoji/phongsali-muang-khua.webp",
  "tone": "sky",
  "cover": "/images/places/phongsali-muang-khua-cover.jpg",
  "coverCredit": {
    "author": "Stefan Auth",
    "license": "Public domain",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phongsali1.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/phongsali-muang-khua-1.webp",
      "alt": "퐁살리 시가지 지붕들",
      "caption": "퐁살리 시가지",
      "credit": {
        "author": "Christian Pirkl",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phongsali_001.jpg"
      }
    },
    {
      "src": "/images/places/phongsali-muang-khua-2.webp",
      "alt": "해 질 녘 퐁살리의 거리",
      "caption": "퐁살리의 해 질 녘",
      "credit": {
        "author": "GuillaumeG",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Phongali_Street.JPG"
      }
    },
    {
      "src": "/images/places/phongsali-muang-khua-3.webp",
      "alt": "무앙쿠아의 남팍강 현수교",
      "caption": "무앙쿠아의 현수교",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Suspension_bridge_over_the_Nam_Phak.jpg"
      }
    },
    {
      "src": "/images/places/phongsali-muang-khua-4.webp",
      "alt": "무앙쿠아 선착장의 배",
      "caption": "무앙쿠아의 배",
      "credit": {
        "author": "Christophe95",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Boat_in_Muang_Khua.jpg"
      }
    }
  ],
  "keyPoints": [
    "퐁살리는 북부 라오스에서 규모가 큰 도시 중 하나예요. 관광 시설이 빠르게 늘고 있어서 가이드북 정보는 금방 낡아요",
    "무앙쿠아는 남우강 위 환승 도시로, 퐁살리와 무앙응오이느아 사이 중간쯤에 있어요",
    "남우강 댐이 생겨서 무앙쿠아~퐁살리 구간 배는 더 이상 다니지 않고, 댐 주변은 송태우로 우회해요"
  ],
  "sections": [
    {
      "emoji": "🏔️",
      "title": "퐁살리",
      "items": [
        "북부 라오스의 비교적 큰 도시예요. 관광 시설과 기반 시설이 빠르게 만들어지고 있어서 가이드북 정보는 금방 낡아요.",
        "관광안내소는 표지가 잘 돼 있고 직원이 친절하며 영어를 잘해요. 근무 시간이 짧지만, 안내판의 번호로 전화하면 직원이 게스트하우스까지 와서 도와준다고 해요.",
        "숙소는 게스트하우스와 호텔이 여럿 있지만 영어를 하는 직원은 거의 없어요. 아주 기본적인 2인실은 1박 50,000낍부터예요(자료 기준)."
      ]
    },
    {
      "emoji": "🚌",
      "title": "퐁살리 가는 방법",
      "items": [
        "자가 이동 수단이 없다면 현지 버스가 퐁살리로 직접 들어가는 유일한 방법이에요. 가장 가까운 도시는 서쪽으로 약 40km 떨어진 분느아(분누아)예요.",
        "분느아에서는 주로 오후에 하루 여러 번 버스가 있고, 1시간 조금 넘게 걸리며 15,000낍이에요(자료 기준).",
        "퐁살리 버스터미널은 시내에서 약 2km 떨어져 있어요. 버스가 도착하면 툭툭이 기다리고 1인 8,000낍이에요(자료 기준).",
        "배: 하트사 쪽에서 남우강 배를 타고 올 수도 있었지만, 2017년 7월 댐이 생겨 무앙쿠아에서 오는 강 교통은 끊겼어요.",
        "우돔싸이(무앙싸이)에서 퐁살리까지 가는 버스가 있어요."
      ]
    },
    {
      "emoji": "🛶",
      "title": "무앙쿠아",
      "items": [
        "퐁살리주에 있는 작은 마을이에요. 대부분 환승지로 쓰지만 나름의 매력이 있어요. 퐁살리와 무앙응오이느아의 중간쯤에 있어요.",
        "남우강이 북에서 남으로 흐르고, 도로가 동서로 이어져요. 서쪽은 교통 요지 우돔싸이, 동쪽은 베트남 디엔비엔푸 근처의 최북단 국경 검문소로 이어져요.",
        "디엔비엔푸에서는 아침 일찍 버스가 있고 세관 포함 약 5시간이 걸려요. 하노이에서는 침대 버스로 약 20시간, 950,000동이에요(자료상 2026년). 우기(5~10월)에는 우돔싸이~무앙쿠아 도로가 어려워지고 일부는 통행이 불가능할 수 있어요.",
        "우돔싸이에서 오는 버스는 시내에서 서쪽으로 2km 떨어진 곳에 서요. 버스 35,000낍에 시내까지 합승 툭툭 5,000낍이에요(자료 기준).",
        "마을은 걸어서 다닐 수 있어요. 낡은 현수교에서 강과 고기잡이하는 사람들을 볼 수 있어요."
      ]
    },
    {
      "emoji": "⛴️",
      "title": "배편",
      "items": [
        "무앙쿠아는 퐁살리와 무앙응오이느아의 중간쯤이고, 거기서 루앙프라방 방면으로 이어져요.",
        "무앙응오이느아·농키아우행 배는 오전 9시 30분에 선착장에서 출발해요. 표는 출발 30분 전에 선착장에서 살 수 있어요. 무앙응오이느아까지 100,000낍이에요(자료상 2018년).",
        "남우3 댐 때문에 배를 갈아타야 해요. 댐 주변은 송태우로 이동하고, 송태우 요금은 표 값에 포함돼요(자료상 2018년 6월).",
        "여행사와 호텔에서 파는 표는 선착장 값보다 조금 비쌀 수 있어요.",
        "라오스에서는 대중교통도 대부분 개인이 운영해요. 손님이 적으면 안 가기도 해서, 혼자 가면 다음 배나 버스에 사람이 모일 때까지 기다릴 수 있어요."
      ]
    },
    {
      "emoji": "🏧",
      "title": "돈과 먹을 곳",
      "items": [
        "무앙쿠아에는 ATM이 두 대 있어요(자료상 2013년). 달러와 바트를 환전할 수 있는 곳이 두 군데 있고, 은행은 15시 30분에 닫고 주말에는 열지 않을 수 있어요.",
        "시장은 관광안내소 맞은편 곡선 지붕 건물에 있어요. 생필품, 옷, 음식 가게가 있어요.",
        "식당: 큰 교차로에 있는 식당의 아이스크림이 현지 사람들에게 인기예요. 선착장 가는 길에 식당이 세 곳 있고 음료 7,000~15,000낍, 식사 25,000~35,000낍 정도예요(자료상 2018년).",
        "무앙쿠아 트레킹: 1~4일 소수민족 마을 트레킹 상품이 있어요. 게스트하우스나 큰 교차로 식당에서 안내를 받을 수 있어요(자료상 2018년)."
      ]
    }
  ],
  "warning": "금액과 시간은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 퐁살리 항목은 자료가 짧아서 간단한 안내만 실었어요. 도로와 배편은 우기에 자주 바뀌니 현지에서 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Phongsali\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Phongsali"
    },
    {
      "label": "위키보야지 \"Muang Khua\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Muang_Khua"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 라오스 지역별 가이드 지도(허브): 기존 가이드로 바로 가는 목차
const laosMapGuide: Guide = {
  "slug": "laos-map",
  "icon": "i-lucide-map",
  "title": "라오스 지역별 가이드 지도",
  "summary": "북부·중부·남부로 나눠 지역별 가이드로 바로 가고, 지역 사이를 잇는 이동 정보를 한 곳에서 찾습니다.",
  "emoji": "/emoji/laos-map.webp",
  "tone": "sky",
  "cover": "/images/places/pakse-south-cover.jpg",
  "coverCredit": {
    "author": "Alexkom000",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:2024-11-15_View_from_Vat_Phou_1.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/nong-khiaw-cover.jpg",
      "alt": "남우강과 농키아우 마을 전경",
      "caption": "북부 · 농키아우",
      "credit": {
        "author": "Ekrem Canli",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Nong_Khiaw_pano(1).jpg"
      }
    },
    {
      "src": "/images/places/xieng-khouang-cover.jpg",
      "alt": "씨엥쿠앙 항아리 평원",
      "caption": "중부 · 씨엥쿠앙",
      "credit": {
        "author": "François Bianco",
        "license": "CC BY-SA 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Plain_of_jars_(12847458614).jpg"
      }
    },
    {
      "src": "/images/places/si-phan-don-cover.jpg",
      "alt": "리피 폭포",
      "caption": "남부 · 시판돈",
      "credit": {
        "author": "Basile Morin",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Li_Phi_Falls.jpg"
      }
    }
  ],
  "keyPoints": [
    "라오스는 남북으로 길어서 지역을 나눠 보면 일정 짜기가 쉬워요. 북부는 산과 소수민족 마을, 중부는 수도와 동굴·유적, 남부는 메콩강과 폭포예요",
    "아래 지역별 목록에서 가이드를 눌러 자세한 가는 방법, 요금, 주의사항을 볼 수 있어요",
    "금액과 시간은 가이드마다 \"자료 기준\"과 연도를 적어 두었어요. 출발 전에 현지에서 다시 확인하세요"
  ],
  "linkGroups": [
    {
      "emoji": "⛰️",
      "title": "북부 라오스",
      "items": [
        {
          "slug": "north-laos",
          "label": "북부 라오스 한눈에 보기",
          "note": "도시 사이 이동 경로와 요금을 한 번에"
        },
        {
          "slug": "luang-prabang",
          "label": "루앙프라방",
          "note": "유네스코 세계유산 도시"
        },
        {
          "slug": "nong-khiaw",
          "label": "농키아우·무앙응오이",
          "note": "남우강변 전망대와 동굴"
        },
        {
          "slug": "luang-namtha",
          "label": "루앙남타",
          "note": "소수민족 마을 트레킹 거점"
        },
        {
          "slug": "muang-sing",
          "label": "므앙싱",
          "note": "북서쪽 국경 마을과 아침 시장"
        },
        {
          "slug": "oudomxay",
          "label": "우돔싸이(무앙싸이)",
          "note": "북부 교통의 요충지"
        },
        {
          "slug": "pak-beng",
          "label": "팍벵",
          "note": "슬로보트 이틀 코스의 하룻밤 기착지"
        },
        {
          "slug": "huay-xai-bokeo",
          "label": "후아이싸이(보케오)",
          "note": "태국 치앙콩과 이어지는 국경 도시"
        },
        {
          "slug": "phongsali-muang-khua",
          "label": "퐁살리·무앙쿠아",
          "note": "라오스 최북단과 남우강 환승지"
        }
      ]
    },
    {
      "emoji": "🏙️",
      "title": "중부 라오스",
      "items": [
        {
          "slug": "vientiane",
          "label": "비엔티안",
          "note": "수도, 공항과 행정의 중심"
        },
        {
          "slug": "vang-vieng",
          "label": "방비엥",
          "note": "석회암 산과 강의 마을"
        },
        {
          "slug": "xieng-khouang",
          "label": "씨엥쿠앙·항아리 평원",
          "note": "폰사반 거점, 불발탄 안전 정보"
        },
        {
          "slug": "thakhek",
          "label": "타켁·콩로 동굴 루프",
          "note": "메콩강변 소도시와 오토바이 루프"
        },
        {
          "slug": "savannakhet",
          "label": "사바나켓",
          "note": "프랑스풍 거리와 공룡 박물관"
        }
      ]
    },
    {
      "emoji": "🏝️",
      "title": "남부 라오스",
      "items": [
        {
          "slug": "pakse-south",
          "label": "팍세·남부",
          "note": "볼라벤 고원, 왓푸 거점"
        },
        {
          "slug": "si-phan-don",
          "label": "시판돈(4000개 섬)",
          "note": "돈뎃·돈콘 메콩강 섬 마을"
        }
      ]
    },
    {
      "emoji": "📋",
      "title": "생활·행정 가이드",
      "items": [
        {
          "slug": "visa",
          "label": "비자·거주증"
        },
        {
          "slug": "driving",
          "label": "운전면허·오토바이"
        },
        {
          "slug": "telecom",
          "label": "심카드·인터넷"
        },
        {
          "slug": "health",
          "label": "병원·응급"
        },
        {
          "slug": "embassy",
          "label": "대사관·영사 서비스"
        },
        {
          "slug": "banking",
          "label": "은행·환전·송금"
        },
        {
          "slug": "post",
          "label": "우체국·EMS"
        },
        {
          "slug": "prices",
          "label": "물가·생활비"
        },
        {
          "slug": "packing",
          "label": "출국 전 짐싸기"
        }
      ]
    },
    {
      "emoji": "🍜",
      "title": "음식·문화",
      "items": [
        {
          "slug": "laos-food",
          "label": "라오스 음식 가이드"
        },
        {
          "slug": "festivals",
          "label": "축제·명절"
        }
      ]
    }
  ],
  "sections": [
    {
      "emoji": "🧭",
      "title": "지역 나누는 법",
      "items": [
        "북부: 루앙프라방, 농키아우, 루앙남타, 므앙싱, 우돔싸이, 퐁살리·무앙쿠아예요. 산, 강, 소수민족 마을, 트레킹이 중심이에요.",
        "중부: 비엔티안, 방비엥, 씨엥쿠앙, 타켁, 사바나켓이에요. 수도와 교통 거점, 석회암 동굴과 유적을 만날 수 있어요.",
        "남부: 팍세와 시판돈이에요. 메콩강 폭포와 섬 마을, 볼라벤 고원, 유네스코 세계유산 왓푸로 가는 길목이에요."
      ]
    },
    {
      "emoji": "🚆",
      "title": "지역 사이 이동 연결",
      "items": [
        "북부의 교통 요충지는 우돔싸이예요. 루앙남타, 농키아우, 루앙프라방, 무앙쿠아·퐁살리 방면 길이 여기서 갈라져요(북부 라오스 한눈에 보기 참고).",
        "철도: 고속철도가 비엔티안에서 방비엥, 루앙프라방, 우돔싸이를 거쳐 일부는 루앙남타와 중국 국경 보텐까지 이어져요(위키보야지 자료 기준).",
        "버스: 루앙남타에서 비엔티안행 버스가 매일 있고 180,000낍이에요(자료 기준). 중부와 남부는 팍세 북쪽 터미널에서 비엔티안·타켁·사바나켓 방면 버스가 출발해요.",
        "팍세에서 시판돈 방면은 남쪽 터미널에서 타고, 반 나까상에서 배로 돈뎃·돈콘으로 건너가요.",
        "타켁과 사바나켓은 메콩강변 도시로 남부와 중부 사이에 있어요. 각 가이드에서 가는 방법을 확인하세요."
      ]
    },
    {
      "emoji": "🌦️",
      "title": "일정 짜기 전에",
      "items": [
        "우기(5~10월)에는 북부 산길이 막히거나 일부 구간 이동이 어려울 수 있어요. 11~2월은 서늘하고 건조해요.",
        "현금과 ATM: 작은 마을에는 ATM이 없거나 현금이 안 나올 수 있어요. 큰 도시에서 미리 뽑아 두세요.",
        "처음 오신다면 비자·거주증, 은행·환전, 심카드·인터넷 가이드를 먼저 보세요."
      ]
    }
  ],
  "warning": "이 가이드는 길 안내용 목차예요. 금액, 시간표, 도로 사정은 가이드마다 \"자료 기준\"으로 적었고 자주 바뀌니 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "각 지역 가이드의 출처를 따라가 주세요. 철도·버스 정보는 위키보야지 \"Muang Xay\", \"Luang Namtha\", \"Pakse\" (CC BY-SA 4.0)를 번역·요약한 글이에요",
      "url": "https://en.wikivoyage.org/wiki/Laos"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 팍벵 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const pakBengGuide: Guide = {
  "slug": "pak-beng",
  "icon": "i-lucide-ship",
  "title": "팍벵(슬로보트 중간 기착지) 여행 정보",
  "summary": "후아이싸이와 루앙프라방을 잇는 메콩 슬로보트의 하룻밤 기착지 팍벵의 배편, 요금, 사기 주의점, 잠자리 정보를 정리합니다.",
  "emoji": "/emoji/pak-beng.webp",
  "tone": "sky",
  "cover": "/images/places/pak-beng-cover.jpg",
  "coverCredit": {
    "author": "Jakub Hałun",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171110_slow_boat_dock_in_Pak_Beng_Laos_0633_DxO.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/pak-beng-1.webp",
      "alt": "팍벵 선착장에 정박한 슬로보트와 메콩강",
      "caption": "팍벵 선착장의 배",
      "credit": {
        "author": "Grossbildjaeger",
        "license": "CC BY-SA 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Mekong_Rivertaxis_Pakbeng_Laos.jpg"
      }
    },
    {
      "src": "/images/places/pak-beng-2.webp",
      "alt": "팍벵 마을 중심 거리",
      "caption": "팍벵의 중심 거리",
      "credit": {
        "author": "Ondřej Žváček",
        "license": "CC BY 2.5",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Pak_Beng.jpg"
      }
    },
    {
      "src": "/images/places/pak-beng-3.webp",
      "alt": "팍벵에서 본 메콩강 위 노을",
      "caption": "팍벵의 해 질 녘",
      "credit": {
        "author": "Gzzz",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Sunset_in_Pak_Beng_Laos.jpg"
      }
    },
    {
      "src": "/images/places/pak-beng-4.webp",
      "alt": "팍벵 선착장 근처의 오래된 트럭",
      "caption": "선착장 근처의 옛 트럭",
      "credit": {
        "author": "Jakub Hałun",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:20171110_old_truck_Pak_Beng_0630_DxO.jpg"
      }
    }
  ],
  "keyPoints": [
    "팍벵은 후아이싸이~루앙프라방 슬로보트(이틀 코스)가 하룻밤 쉬어 가는 작은 메콩강 마을이에요. 볼거리보다 잠자리와 노을이 전부예요",
    "배 표는 후아이싸이에서 팍벵 구간만 사고, 다음 구간은 팍벵에서 사세요. 구간마다 배와 선원이 달라서 첫 구간에 표를 빼앗기면 다시 사야 해요",
    "마을은 밤 10시쯤이면 대부분 문을 닫아요. 도착 후 숙소부터 잡고, 아침 시장에서 배 안에서 먹을 간식을 미리 사 두세요"
  ],
  "sections": [
    {
      "emoji": "🏞️",
      "title": "어떤 곳일까요",
      "items": [
        "우돔싸이주에 있는 작은 마을로, 후아이싸이와 루앙프라방의 딱 중간쯤 메콩강 절벽 위에 얹혀 있어요.",
        "슬로보트로 이틀에 나눠 가는 여행자가 거의 다 하룻밤 머물러서 게스트하우스와 식당이 이들에게 맞춰져 있어요.",
        "아주 조용해요. 24시간 전기가 들어오지만 밤 10시쯤이면 마을 대부분이 문을 닫아요(자료 기준).",
        "좋은 잠자리와 메콩강을 따라 지는 노을이 팍벵이 주는 거의 전부예요."
      ]
    },
    {
      "emoji": "⛴️",
      "title": "슬로보트 타는 법",
      "items": [
        "선착장은 2번 도로 끝, 메콩강가에 있어요. 슬로보트는 양방향 모두 아침에 떠나요. 사람이 차면 출발하는 방식이라 보통 9시쯤 떠난다고 보면 돼요.",
        "배는 길고 좁고 엔진 소리가 커요. 가족이 운영하는 배라 뒤쪽에 매점과 화장실이 있고, 더 뒤는 선원 가족의 사적 공간이에요. 일찍 타서 엔진에서 먼 자리를 잡으세요.",
        "상류 후아이싸이행: 아침 8시 30분쯤 출발해 약 9시간 걸려 17시 30분~18시에 도착해요. 그날 안에 태국 국경을 넘기엔 늦어요(자료 기준).",
        "하류 루앙프라방행: 아침 9시쯤 출발해 약 8시간, 16시쯤 루앙프라방 시내에서 10km 상류의 선착장에 닿아요. 시내까지 툭툭은 약 20,000낍이에요(자료 기준).",
        "요금은 구간마다 약 200,000낍이에요. 팍벵~후아이싸이, 팍벵~루앙프라방 모두 같다고 나와요(2024년 12월 자료 기준). 팍벵에서는 출발 직전 배 안에서 표를 팔아요.",
        "배 시각은 중간에 마을 사람을 태우고 내려 주느라 자주 바뀌어요. 라오스 교통은 기사 마음이 움직일 때 가는 걸 감안하고 느긋하게 계세요."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "표 사기 조심하세요",
      "items": [
        "후아이싸이에서 루앙프라방까지 한 번에 끊은 표는 위험해요. 구간마다 다른 배, 다른 선원이 운행해요.",
        "첫 구간에서 표를 검사한다며 가져가려 하면 절대 맡기지 마세요. 다음 날 다른 배에서 \"그건 우리와 상관없다\"며 표를 다시 사라고 하는 일이 있어요.",
        "그래서 후아이싸이에서는 팍벵까지만 끊고, 다음 구간은 팍벵에서 끊는 쪽이 낫다고 해요. 이틀 치를 미리 예약할 필요는 없어요.",
        "선착장 비탈이 가팔라서 짐을 들어 주겠다는 사람이 많아요. 받아들이면 팁을 얼마 줄지 미리 정하세요."
      ]
    },
    {
      "emoji": "🚤",
      "title": "스피드보트와 버스",
      "items": [
        "스피드보트는 가벼운 카누에 강한 엔진을 단 배예요. 헬멧과 구명조끼를 줘야 정상이에요. 가방은 방수로 싸고 비옷을 입으세요. 물보라가 바늘처럼 따갑고 그늘이 없어서 자외선 차단제도 필요해요.",
        "우기에는 후아이싸이까지 4시간까지 줄기도 해요. 하지만 몹시 시끄럽고 흔들리는 데다 위험하다고 평가하는 자료도 있어서 편안한 이동을 원하면 슬로보트가 낫다고 해요.",
        "버스터미널은 시내 중심에서 북쪽으로 약 2km 떨어져 있어요(자료상 2018년 7월). 우돔싸이행 픽업은 7시쯤 마을 북쪽 끝 2번 도로에서 출발하고, 무앙싸이행 버스는 9시쯤이에요.",
        "국경 근처 무앙응언에서 오는 버스는 12시에 출발해 1시간 30분 걸리고 30,000낍이에요(자료 기준). 길이 험하고 오래 걸리는 편이라 슬로보트를 더 많이 써요."
      ]
    },
    {
      "emoji": "🛏️",
      "title": "묵고 걷고 먹기",
      "items": [
        "거리가 몇 개뿐이라 걸어서 다녀요. 게스트하우스는 선착장에서 올라오는 큰길 첫 50m에 대부분 몰려 있어요.",
        "볼거리는 많지 않아요. 메콩강과 시골 풍경이 전부이고, 사원 두 곳(왓 콕꼬, 왓 신종쨍)은 사원을 즐겨 보는 분에게나 어울려요.",
        "숙소를 잡고, 저녁을 먹고, 푹 자는 게 사실상의 일정이에요. 식당은 하룻밤을 보내기에 부족하지 않을 만큼 있어요.",
        "마을 가이드와 함께 산악 부족 마을에서 하룻밤 묵는 트레킹, 코끼리를 태우지 않는 보호소 방문이 있다고 소개돼요. 가기 전에 최근 후기와 운영 여부를 꼭 확인하세요.",
        "쇼핑할 곳은 거의 없어요. 하루 종일 배를 탈 계획이면 아침에 큰길 시장 노점에서 간식을 사 두세요."
      ]
    }
  ],
  "warning": "요금과 출발 시각은 위키보야지 자료(연도 표기)를 옮긴 것이에요. 배 시각과 가격은 계절과 수위에 따라 자주 바뀌니 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Pak Beng\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Pak_Beng"
    }
  ],
  "checkedOn": "2026-12-11"
}

// 후아이싸이(보케오) 가이드: 위키보야지(CC BY-SA 4.0) 번역·요약, 위키미디어 커먼즈 사진
const huayXaiGuide: Guide = {
  "slug": "huay-xai-bokeo",
  "icon": "i-lucide-landmark",
  "title": "후아이싸이(보케오)·태국 국경 여행 정보",
  "summary": "태국 치앙콩에서 다리를 건너 닿는 국경 도시 후아이싸이의 국경 통과, 슬로보트, 버스, 볼거리와 바가지·사기 주의점을 정리합니다.",
  "emoji": "/emoji/huay-xai-bokeo.webp",
  "tone": "mint",
  "cover": "/images/places/huay-xai-bokeo-cover.jpg",
  "coverCredit": {
    "author": "Prince Roy",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:Houayxay_Customs_Checkpoint,_Bokeo_Province.jpg"
  },
  "gallery": [
    {
      "src": "/images/places/huay-xai-bokeo-1.webp",
      "alt": "후아이싸이의 프랑스 식민지 시대 요새 망루",
      "caption": "프랑스 식민지 시대 요새의 망루",
      "credit": {
        "author": "Gonzo Gooner",
        "license": "CC BY 3.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:French_colonial_fort_at_Huay_Xai_-_panoramio.jpg"
      }
    },
    {
      "src": "/images/places/huay-xai-bokeo-2.webp",
      "alt": "태국 치앙콩 쪽 강둑에서 본 후아이싸이 마을",
      "caption": "치앙콩에서 본 후아이싸이",
      "credit": {
        "author": "Gerd Eichmann",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Houay_Xay-04-Ansicht_von_Chiang_Khong-gje.jpg"
      }
    },
    {
      "src": "/images/places/huay-xai-bokeo-3.webp",
      "alt": "후아이싸이 시내 큰길",
      "caption": "후아이싸이 큰길",
      "credit": {
        "author": "Alexander Blecher, blecher.info, all 452 pictures, overview",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ban_Houayxay.JPG"
      }
    },
    {
      "src": "/images/places/huay-xai-bokeo-4.webp",
      "alt": "메콩강 위로 지는 해",
      "caption": "메콩강의 해 질 녘",
      "credit": {
        "author": "Tomasz Dunn",
        "license": "CC BY 2.0",
        "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
        "sourceUrl": "https://commons.wikimedia.org/wiki/File:Houayxay,_Bokeo_Province.jpg"
      }
    }
  ],
  "keyPoints": [
    "후아이싸이는 메콩강 건너 태국 치앙콩과 맞닿은 국경 도시예요. 대부분의 여행자가 지나가는 환승지이고, 슬로보트와 북부 버스의 출발점이에요",
    "국경은 6~22시지만 다리를 건너는 셔틀버스는 8~18시만 다녀요. 늦으면 어느 쪽에서든 하룻밤 묶일 수 있으니 시간을 넉넉히 잡으세요",
    "루앙프라방행 표를 파는 호객꾼은 \"버스가 매진\"이라며 두 배 가까운 값을 받기도 해요. 일정이 하루 이상이면 직접 터미널에서 표를 사는 게 훨씬 싸요"
  ],
  "sections": [
    {
      "emoji": "🏞️",
      "title": "어떤 곳일까요",
      "items": [
        "보케오주의 주도로, 메콩강 둑에 있는 작은 도시예요. 강 건너편이 태국 치앙콩이에요.",
        "볼거리는 많지 않지만 라오스 생활에 적응하기 좋은 곳이에요. 강둑에 앉아 비어라오를 마시며 지나가는 배와 여행자들을 구경하는 게 정석이에요.",
        "프랑스 식민지 시대 요새, 아침 시장, 허브 사우나가 있고, 보케오 자연보호구역 체험 프로그램의 출발점도 이곳이에요."
      ]
    },
    {
      "emoji": "🛂",
      "title": "태국에서 국경 넘기",
      "items": [
        "제4 우정의 다리가 국경이에요. 국경은 6~22시에 열지만 다리를 오가는 버스는 8~18시만 운행해서 발이 묶일 수 있어요(자료상 2017년 5월).",
        "치앙라이에서는 현지 빨간 버스로 치앙콩 시내까지 90밧, 국경까지 바로 가면 140밧이에요(2024년 12월 자료 기준). 치앙콩 시내에서 태국 쪽 검문소까지 툭툭은 1인 50밧이에요(2022년 12월).",
        "태국 출국 심사를 마치면 셔틀버스로 다리를 건너요. 8~18시에 20밧이고, 주말과 16시 이후는 25밧, 18시 이후는 40밧이에요. 사람이 어느 정도 차야 출발해서 최대 한 시간까지 기다릴 수 있어요. 걸어서나 자전거로는 건널 수 없어요.",
        "라오스 쪽에서는 입국 신고서를 쓰고, 여권과 여권 사진 1장을 내요. 사진이 없으면 여권 사진을 스캔해 주는데 80밧이에요(자료 기준). 국적별 비자 조건은 비자 가이드에서 먼저 확인하세요.",
        "도착 비자는 대부분 국적이 30일짜리를 받을 수 있고, 2022년 요금은 40달러였어요. 주말과 16시 이후에는 공식 \"초과근무 수수료\" 10,000낍(약 1달러)이 붙어요.",
        "그 밖에도 여권을 돌려주며 50~100밧을 따로 요구하는 일이 2024년 12월에도 있다고 해요. 공식 요금이 아니라는 점은 알아 두세요.",
        "국경에서 시내까지는 걸으면 약 10km라고 해요(자료마다 거리가 달라요). 썽태우(라오스에서는 툭툭이라 불러요)가 1인 50,000낍 또는 100밧쯤이에요. 최소 요금이 400밧이라 늦게 도착하면 혼자 내거나 합승해야 해요(2022년 11월).",
        "반대로 시내에서 치앙콩으로 갈 때는 2024년 2월에 1인 탑승 기준 200밧(130,000낍)이었어요. 아침 일찍은 오가는 사람이 많아 툭툭이 많지만 10시 이후에는 걸어서 찾아야 할 수 있어요. 다리 셔틀은 평일에 25밧(15,000낍)이에요."
      ]
    },
    {
      "emoji": "🚌",
      "title": "다른 곳에서 오는 방법",
      "items": [
        "버스터미널은 두 곳이에요. 께우참파(보케오) 터미널은 시내에서 남쪽으로 약 5km이고 전통적인 장거리 터미널이에요. 펫알룬 터미널은 그보다 더 남쪽이고 중국·태국행 국제 버스(PLS)가 서요.",
        "루앙남타에서는 198km, 5~6시간 걸리고 점심 휴식이 한 번 있어요. 09:30 출발 버스가 14:30쯤 도착하고 요금은 60,000낍이었어요(2016년 9월 자료).",
        "무앙싸이(우돔싸이)에서 330km에 85,000낍, 비엔티안에서 900km에 230,000낍이에요. 중국 징홍행 150,000낍 버스도 있어요(자료 기준).",
        "치앙라이에서 후아이싸이까지 직행 국제 버스(PLS)는 하루 네 번 있고 요금은 220밧이에요. 10시와 16시 30분 출발은 치앙라이 제2 버스터미널에서 떠나요.",
        "비엔티안에서 육로를 가면 자료가 \"귀신 나올 것 같은 길\"이라 부르는 한적한 도로를 지나요. 밤에는 건물도 불빛도 없어요.",
        "공항은 2022년 3월부터 활주로 공사로 문을 닫았어요. 지금은 운항이 없어요(자료 기준).",
        "철도: 라오스-중국 철도의 나뜨이역에서 공식 미니밴이 후아이싸이 방향으로 가요. 요금은 200,000낍(2024년 2월)이고, 좌석이 좁고 길이 거칠어요. 마지막 줄은 피하세요. 탈 때 기사에게도 행선지를 확인하세요."
      ]
    },
    {
      "emoji": "⚠️",
      "title": "표 사기와 터미널 가기",
      "items": [
        "후아이싸이에 도착하면 호객꾼이 다음 행선지를 물어요. 루앙프라방이라고 하면 \"VIP 버스만 남았다\"며 예약을 재촉해요.",
        "그렇게 사면 실제 요금의 거의 두 배를 내요. 터미널에서야 진짜 요금이 찍힌 표를 받는 걸 보고 후회하는 경우가 많아요.",
        "하루 이상 머물 거라면 터미널까지 툭툭(약 10,000낍)을 타고 가서 떠날 날의 표를 직접 사세요. 100,000~150,000낍을 아낄 수 있고, 툭툭비를 내도 남아요(자료 기준).",
        "시내에서 터미널 가는 툭툭은 보통 10,000낍, 국경이나 게스트하우스까지는 10,000~25,000낍이에요."
      ]
    },
    {
      "emoji": "⛴️",
      "title": "슬로보트와 전세선",
      "items": [
        "슬로보트 선착장은 시내에서 북쪽으로 1km이고, 화물 트럭을 싣는 바지선도 같은 곳에 서요. 상류 방향은 너무 오래 걸려서 대부분 후아이싸이에서 출발만 하는 용도예요.",
        "배는 원래 11시에 떠났는데 2024년 12월부터 9시로 앞당겨졌어요. 그래서 치앙라이 첫 버스를 타도 배를 못 타고, 하룻밤 묵게 돼요(자료 기준).",
        "후아이싸이~팍벵은 200,000낍, 루앙프라방까지는 400,000낍이에요(2024년 12월 자료 기준). 두 구간은 다른 배·다른 선원이 운행해요. 전 구간 표를 샀다면 첫 구간에서 표를 맡기지 마세요. 팍벵 가이드의 \"표 사기\"도 읽어 보세요.",
        "상류(루앙남타) 정기선은 없어요. 전세선은 약 1,500,000낍이나 6,000밧인데, 6~10명이 탈 수 있어요. 건기 말에는 수위가 낮아 정원이 줄어요.",
        "스피드보트는 6시간 만에 루앙프라방까지 가지만 자료가 \"뼈가 흔들리고 귀가 아프고 위험할 수 있다\"고 경고해요. 선착장은 시내 남쪽 5km에 있어요.",
        "예전 건너편 배편은 태국·라오스 국민만 쓸 수 있어요. 외국인은 다리를 이용하세요."
      ]
    },
    {
      "emoji": "🏰",
      "title": "볼거리와 할 거리",
      "items": [
        "시내는 큰길을 걸어 다닐 수 있어요. 먼 곳은 오토바이 택시를 타요. 중국 아침 시장까지 편도 10,000낍쯤이에요(자료 기준).",
        "카르노 요새: 메콩을 내려다보는 언덕 위에 있는 프랑스 식민지 시대 요새예요. 일부 복원됐지만 많이 낡았어요. 탑 하나는 올라가서 메콩강을 볼 수 있다고 하지만, 2018년 자료에는 덤불 때문에 접근이 어려웠다고 해요.",
        "국경 근처 큰길 언덕 위 사원 탑에서 보는 전망도 좋아요.",
        "아침 시장: 시내 남쪽 반 므앙깨우 동네에 있어요. 이른 아침이 가장 좋아요. 길이 헷갈리니 가는 길에 물어보세요.",
        "허브 사우나: 사우나 25,000낍, 마사지 80,000낍이에요(2022년 11월 자료).",
        "깁본 익스피리언스: 보케오 자연보호구역의 검은볏긴팔원숭이를 지키는 숲 보존 프로젝트예요. 기금을 모으려고 방문객을 받고, 자료는 이게 보호구역에 들어가는 유일한 방법이라고 소개해요. 예약 방법과 요금은 운영처의 최신 안내를 확인하세요."
      ]
    },
    {
      "emoji": "🎰",
      "title": "황금 삼각지대 특별경제구역",
      "items": [
        "후아이싸이와 미얀마 타치렉 사이 중간쯤 메콩 강변에 있어요. 지금 보케오주 경제를 이 구역이 좌우해요.",
        "2007년 중국계 킹스로만스 그룹이 1만 헥타르를 99년 임대했고, 그중 3,000헥타르가 면세 구역이에요. 도박이 불법인 중국에서 2시간 거리라서 중국 손님을 겨냥한 카지노와 호텔이 지어졌어요.",
        "여행자가 일부러 갈 곳은 아니에요. 가더라도 안전과 법 문제는 현지 최신 정보를 먼저 확인하세요."
      ]
    }
  ],
  "warning": "요금과 출발 시각은 위키보야지 자료(연도 표기)를 옮긴 것이라 지금과 다를 수 있어요. 국경 통과 요금과 비공식 수수료, 배 시각은 자주 바뀌니 현지에서 다시 확인하세요.",
  "sources": [
    {
      "label": "위키보야지 \"Huay Xai\" (CC BY-SA 4.0)를 번역·요약한 글이에요. 같은 조건(CC BY-SA 4.0)으로 이용할 수 있어요",
      "url": "https://en.wikivoyage.org/wiki/Huay_Xai"
    }
  ],
  "checkedOn": "2026-12-11"
}

guides.unshift(...cityGuides, laosMapGuide, southGuide, siPhanDonGuide, xiengGuide, northGuide, nongKhiawGuide, luangNamthaGuide, muangSingGuide, oudomxayGuide, huayXaiGuide, pakBengGuide, phongsaliGuide, thakhekGuide, savannakhetGuide, foodGuide)
