// OpenStreetMap(Overpass)에서 업체를 가져올 때 쓰는 순수 함수 모음입니다.
// 네트워크·DB는 건드리지 않아요. 서버(가져오기)와 화면(업종 고르기)이 같은 규칙을 쓰려고 shared 에 둡니다.
//
// 데이터 출처: © OpenStreetMap contributors (ODbL). 업체를 보여 주는 화면마다 출처를 적어야 해요.

/** 가져오기 중심(비엔티안). */
export const OSM_CENTER = { lat: 17.9757, lng: 102.6331 } as const
/** 고를 수 있는 반경(km). 클수록 오래 걸리고 OSM 서버에 부담이 커요. */
export const OSM_RADII_KM = [3, 5, 8, 12] as const

/** 태그 한 조건. any: 값이 목록 중 하나(정확히 같음) / has: 값에 이 글자가 들어 있음(대소문자 무시) */
interface Cond { k: string, any?: readonly string[], has?: string }
/** 조건 여러 개를 모두 만족해야 하는 규칙(AND). 규칙이 여러 개면 하나만 맞아도 돼요(OR). */
type Rule = readonly Cond[]

export interface OsmPreset {
  key: string
  label: string
  /** 라자 업체 분류 */
  category: string
  note: string
  rules: readonly Rule[]
}

// 우리 분류(food·mart·massage·golf·hospital·school·rent)와 맞는 OSM 태그만 가져옵니다.
// 식당은 한식(cuisine=korean)만: 전체를 받으면 800곳이 넘어 검토 대기만 쌓여요.
// rent(렌트·부동산)는 "주거·사무실 임대" 분류라 오토바이·자전거 가게가 아니라 부동산 중개소를 가져옵니다.
export const OSM_PRESETS = [
  {
    key: 'korean-food',
    label: '한식당',
    category: 'food',
    note: 'cuisine 이 한식(korean)으로 표시된 식당·카페',
    rules: [[{ k: 'amenity', any: ['restaurant', 'cafe', 'fast_food'] }, { k: 'cuisine', has: 'korean' }]]
  },
  {
    key: 'massage',
    label: '마사지·스파',
    category: 'massage',
    note: '마사지 가게·스파',
    rules: [[{ k: 'shop', any: ['massage'] }], [{ k: 'amenity', any: ['spa'] }], [{ k: 'leisure', any: ['spa'] }]]
  },
  {
    key: 'hospital',
    label: '병원·약국',
    category: 'hospital',
    note: '병원·의원·치과·약국',
    rules: [[{ k: 'amenity', any: ['hospital', 'clinic', 'doctors', 'dentist', 'pharmacy'] }]]
  },
  {
    key: 'mart',
    label: '마트',
    category: 'mart',
    note: '슈퍼마켓·편의점·쇼핑몰',
    rules: [[{ k: 'shop', any: ['supermarket', 'convenience', 'mall', 'department_store'] }]]
  },
  {
    key: 'school',
    label: '학교·학원',
    category: 'school',
    note: '학교·대학·유치원·어학원',
    rules: [[{ k: 'amenity', any: ['school', 'university', 'kindergarten', 'language_school'] }]]
  },
  {
    key: 'golf',
    label: '골프',
    category: 'golf',
    note: '골프장',
    rules: [[{ k: 'leisure', any: ['golf_course'] }]]
  },
  {
    key: 'estate',
    label: '렌트·부동산',
    category: 'rent',
    note: '부동산 중개소',
    rules: [[{ k: 'office', any: ['estate_agent'] }], [{ k: 'shop', any: ['estate_agent'] }]]
  }
] as const satisfies readonly OsmPreset[]

export const OSM_PRESET_KEYS = ['korean-food', 'massage', 'hospital', 'mart', 'school', 'golf', 'estate'] as const
export type OsmPresetKey = (typeof OSM_PRESET_KEYS)[number]

// ---- Overpass 질의문 ----

const filterOf = (c: Cond): string =>
  c.any ? `["${c.k}"~"^(${c.any.join('|')})$"]` : `["${c.k}"~"${c.has}",i]`

/**
 * 고른 업종을 반경 안에서 찾는 Overpass 질의문. 값은 모두 위의 고정 목록에서만 오므로 사용자 입력이 섞이지 않아요.
 * out center: 건물(way)·관계(relation)도 가운데 좌표를 받습니다.
 */
export function buildOverpassQuery(keys: readonly string[], radiusKm: number): string {
  const meters = Math.round(Math.min(12, Math.max(1, radiusKm)) * 1000)
  const lines: string[] = []
  for (const p of OSM_PRESETS) {
    if (!keys.includes(p.key)) continue
    for (const rule of p.rules) {
      lines.push(`  nwr${rule.map(filterOf).join('')}(around:${meters},${OSM_CENTER.lat},${OSM_CENTER.lng});`)
    }
  }
  return `[out:json][timeout:60];\n(\n${lines.join('\n')}\n);\nout center tags;`
}

// ---- 결과 읽기 ----

export interface OsmPlace {
  /** DB 의 place_id. 예: osm-node-123 */
  placeId: string
  name: string
  address: string
  lat: number
  lng: number
  phone: string
  /** OSM 의 opening_hours 원문 (보여 줄 때 hoursKo 로 바꿔요) */
  hours: string
  /** OSM 의 업체 페이지(정보가 다르면 거기서 고칠 수 있어요) */
  mapsUrl: string
  category: string
  presetKey: OsmPresetKey
}

export interface OsmParse {
  places: OsmPlace[]
  /** Overpass 가 준 항목 수 */
  found: number
  /** 이름이 없어서 뺀 곳 */
  noName: number
  /** 좌표가 이상해서 뺀 곳 */
  noCoord: number
  /** 고른 업종에 맞지 않아 뺀 곳 */
  noMatch: number
  /** Overpass 가 알려 준 경고(없으면 빈 글자) */
  remark: string
}

const clean = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max) : ''

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

function matches(tags: Record<string, string>, rule: Rule): boolean {
  return rule.every((c) => {
    const v = tags[c.k]
    if (typeof v !== 'string') return false
    return c.any ? c.any.includes(v) : v.toLowerCase().includes(c.has!.toLowerCase())
  })
}

function phoneOf(t: Record<string, string>): string {
  const raw = clean(t.phone ?? t['contact:phone'] ?? t.mobile ?? t['contact:mobile'] ?? '', 80)
  const first = (raw.split(/[;,]/)[0] ?? '').replace(/[^0-9+\-() .]/g, '').trim()
  return first.replace(/\D/g, '').length >= 6 ? first.slice(0, 40) : ''
}

function addressOf(t: Record<string, string>): string {
  const full = clean(t['addr:full'], 200)
  if (full) return full
  return clean([t['addr:housenumber'], t['addr:street'], t['addr:suburb'] ?? t['addr:quarter'], t['addr:district'] ?? t['addr:city']].filter(Boolean).join(' '), 200)
}

/** 라오스 안의 좌표인지(서버 응답이 이상할 때 걸러내는 용도) */
const inLaos = (lat: number, lng: number) => Number.isFinite(lat) && Number.isFinite(lng) && lat > 13.5 && lat < 23 && lng > 99.5 && lng < 108

/**
 * Overpass 응답을 업체 목록으로 바꿉니다. 이름이 없거나 좌표가 이상한 곳은 빼고,
 * 한 곳이 여러 업종에 맞으면 고른 업종 중 앞에 있는 것으로 정해요.
 */
export function parseOsm(json: unknown, keys: readonly string[]): OsmParse {
  const out: OsmParse = { places: [], found: 0, noName: 0, noCoord: 0, noMatch: 0, remark: '' }
  if (!isObj(json)) return out
  out.remark = clean(json.remark, 300)
  const elements = Array.isArray(json.elements) ? json.elements : []
  const chosen = OSM_PRESETS.filter(p => keys.includes(p.key))
  const seen = new Set<string>()
  for (const e of elements) {
    if (!isObj(e)) continue
    out.found++
    const type = e.type
    const id = e.id
    if ((type !== 'node' && type !== 'way' && type !== 'relation') || typeof id !== 'number' || !Number.isSafeInteger(id)) continue
    const rawTags = isObj(e.tags) ? e.tags : {}
    const tags: Record<string, string> = {}
    for (const [k, v] of Object.entries(rawTags)) if (typeof v === 'string') tags[k] = v

    const preset = chosen.find(p => p.rules.some(r => matches(tags, r)))
    if (!preset) { out.noMatch++; continue }

    // 한국어 이름 > 영어 이름 > 현지 이름 순: 라오어 글자만 있는 이름은 한국 분들이 읽기 어려워서 영어 이름이 있으면 먼저 써요.
    const name = clean(tags['name:ko'] ?? tags['name:en'] ?? tags.name ?? tags['name:lo'] ?? '', 120)
    if (!name || !/[\p{L}\p{N}]/u.test(name)) { out.noName++; continue }

    const center = isObj(e.center) ? e.center : null
    const lat = typeof e.lat === 'number' ? e.lat : Number(center?.lat)
    const lng = typeof e.lon === 'number' ? e.lon : Number(center?.lon)
    if (!inLaos(lat, lng)) { out.noCoord++; continue }

    const placeId = `osm-${type}-${id}`
    if (seen.has(placeId)) continue
    seen.add(placeId)
    out.places.push({
      placeId,
      name,
      address: addressOf(tags),
      lat: Math.round(lat * 1e6) / 1e6,
      lng: Math.round(lng * 1e6) / 1e6,
      phone: phoneOf(tags),
      hours: clean(tags.opening_hours, 200),
      mapsUrl: `https://www.openstreetmap.org/${type}/${id}`,
      category: preset.category,
      presetKey: preset.key
    })
  }
  return out
}

// ---- 보여 주기 ----

const DAYS: Record<string, string> = { Mo: '월', Tu: '화', We: '수', Th: '목', Fr: '금', Sa: '토', Su: '일', PH: '공휴일' }

/** OSM 영업시간("Mo-Sa 08:00-18:00; Su off")의 요일·휴무만 한글로 바꿉니다. 시각은 그대로 둡니다. */
export function hoursKo(raw: string): string {
  const s = clean(raw, 200)
  if (!s) return ''
  if (/^24\/7$/.test(s)) return '24시간'
  return s.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, m => DAYS[m]!).replace(/\b(off|closed)\b/gi, '휴무')
}

/** 같은 이름인지 비교하려고 글자만 남깁니다(대소문자·띄어쓰기·기호 무시). */
export const normName = (s: string): string => s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
