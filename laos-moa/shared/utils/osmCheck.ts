// OpenStreetMap(OSM)에서 가져온 업체를 걸러 내는 규칙 (서버·시험에서 같이 씁니다)
// 1) 겹침: 이미 있는 업체(우리 업체·구글 업체·먼저 가져온 OSM 업체)와 이름이 같거나 한쪽이 다른 쪽에 들어 있으면 새로 가져오지 않아요.
// 2) 필수 검토: 이름이 이상하거나 업종과 안 맞거나 민감한 곳은 "검토 대기"가 아니라 "필수 검토"로 보냅니다.
// 이 규칙은 이름·좌표만 보는 어림짐작이라 틀릴 수 있어요. 그래서 겹침은 "새로 가져오지 않기",
// 이상한 곳은 "숨기지 않고 사람이 꼭 보게 하기"로만 씁니다(자동으로 지우거나 공개하지 않아요).
import { normName } from './osm'

export interface CheckPlace {
  name: string
  category: string
  lat?: number | null
  lng?: number | null
}

export interface PoolEntry {
  name: string
  kind: 'business' | 'google' | 'osm'
  category?: string
  lat?: number | null
  lng?: number | null
}

/** 같은 곳으로 보는 거리(미터) */
const SAME_SPOT_M = 15
const NEAR_M = 300
const VERY_NEAR_M = 100
/** 이름이 똑같아도 이보다 멀면 다른 지점(체인점)으로 봅니다 */
const SAME_NAME_MAX_M = 3000

export const KIND_LABEL: Record<PoolEntry['kind'], string> = { business: '우리 업체', google: '구글 업체', osm: 'OSM 업체' }

export function distanceM(a: { lat: number, lng: number }, b: { lat: number, lng: number }): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 12742000 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

const hasXY = (x: { lat?: number | null, lng?: number | null }): x is { lat: number, lng: number } =>
  typeof x.lat === 'number' && typeof x.lng === 'number' && Number.isFinite(x.lat) && Number.isFinite(x.lng)

/** 비교용 이름: 글자만 남기고, 맨 앞의 "The"는 뺍니다(예: "The Koki" = "Koki"). */
const coreName = (name: string): string => {
  const k = normName(name)
  return k.startsWith('the') && k.length - 3 >= 3 ? k.slice(3) : k
}

/** 이미 있는 업체 중 같은 곳으로 보이는 것을 찾아요. 없으면 null. */
export function findOverlap(p: CheckPlace, pool: PoolEntry[]): PoolEntry | null {
  const k = coreName(p.name)
  if (k.length < 2) return null
  for (const e of pool) {
    const ek = coreName(e.name)
    if (!ek) continue
    const d = hasXY(p) && hasXY(e) ? distanceM(p, e) : null
    // 1) 이름이 같음(좌표가 있고 아주 멀면 다른 지점)
    if (ek === k) {
      if (d === null || d <= SAME_NAME_MAX_M) return e
      continue
    }
    // 2) 한쪽 이름이 다른 쪽에 들어 있음(예: "Hawoo" ↔ "Hawoo Korean Restaurant")
    const [short, long] = k.length <= ek.length ? [k, ek] : [ek, k]
    if (long.includes(short)) {
      if (short.length >= 5 && (d === null || d <= NEAR_M)) return e
      if (short.length >= 4 && d !== null && d <= VERY_NEAR_M) return e
    }
  }
  return null
}

/**
 * 같은 자리(15m 안)에 같은 분류의 다른 이름이 있으면 돌려줘요. 이름 표기만 다른 같은 가게일 수도, 한 건물의 다른 가게일 수도 있어서
 * 자동으로 건너뛰지 않고 "필수 검토"로 보내 사람이 판단하게 합니다.
 */
export function findSameSpot(p: CheckPlace, pool: PoolEntry[]): PoolEntry | null {
  if (!hasXY(p)) return null
  for (const e of pool) {
    if (hasXY(e) && e.category && e.category === p.category && distanceM(p, e) <= SAME_SPOT_M) return e
  }
  return null
}

/** 겹칠 때 정보가 더 많은 쪽을 남기려고 매기는 점수(전화·영업시간·주소, 이름이 정상이면 가산) */
export function infoScore(p: CheckPlace & { phone?: string, hours?: string, address?: string }): number {
  return (p.phone ? 1 : 0) + (p.hours ? 1 : 0) + (p.address ? 1 : 0) + (reviewReason(p) ? 0 : 2)
}

const ADULT = /ktv|karaoke|가라오케|노래방|룸살롱|유흥|night\s?club|nightclub|happy\s?ending|(^|[^a-z])(club|bar|pub|lounge|girls?|lady|ladies|sexy|sex|escort|adult|nude|bikini|brothel)([^a-z]|$)|ຄາລາໂອເກະ|成人/i
const SENSITIVE = /북한|평양|조선민주|인민|pyongyang|north\s?korea|dprk/i
const WEIRD = /[<>]|https?:|www\.|@|\d{7,}/i
const MASSAGE_OK = /massage|(^|[^a-z])spa([^a-z]|$)|마사지|스파|안마|ນວດ|ສະປາ|按摩|推拿|relax|reflexolog|(^|[^a-z])foot([^a-z]|$)|thai|herbal|wellness|beauty|salon|barber|aroma|sauna|healing|힐링/i
const GENERIC = new Set(['boss', 'seoul', 'cafe', 'restaurant', 'kitchen', 'korea', 'korean', 'bar', 'food', 'shop', 'store', 'massage', 'spa', 'new', 'cafe2'])

/** 이름이 이상하거나 업종과 안 맞으면 이유를 돌려주고, 괜찮으면 빈 문자열을 돌려줘요. */
export function reviewReason(p: CheckPlace): string {
  const name = p.name.trim()
  const k = normName(name)
  if (WEIRD.test(name)) return '이름에 주소·번호·특수문자 같은 글자가 있어요'
  if (SENSITIVE.test(name)) return '민감할 수 있는 이름이에요 (공개 여부를 직접 판단해 주세요)'
  if (ADULT.test(name)) return '성인·유흥 업소일 수 있는 이름이에요'
  if (k.length < 3) return '이름이 너무 짧아요'
  if (GENERIC.has(k)) return '이름이 너무 일반적이라 어떤 가게인지 알 수 없어요'
  if (p.category === 'massage' && !MASSAGE_OK.test(name)) return '이름만으로는 마사지·스파인지 알 수 없어요'
  return ''
}
