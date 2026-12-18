import type { H3Event } from 'h3'
import type { D1Database } from './db'
import { cfEnv } from './db'

// 구글 지도(Places API New) 연동 모듈입니다.
// - API 키와 사용 여부는 settings 테이블의 'google_config' 키(JSON)에 저장하고 관리자 화면(/admin/google)에서 바꿉니다.
// - 키는 화면에 다시 보여 주지 않습니다(끝 4자리만).
// - 후기 본문은 저장하지 않고, 업체 상세 화면을 열 때 구글에서 불러와 잠깐(최대 1시간) 기억해 둡니다.

export const GOOGLE_BASE_DEFAULT = 'https://places.googleapis.com/v1'
const CONFIG_KEY = 'google_config'

/** 구글 정보를 갱신 없이 둘 수 있는 기간(일). 구글 정책에 맞춰 이 기간 안에 갱신하세요. */
export const GOOGLE_STALE_DAYS = 28

// 구글 업체로 가져올 수 있는 라자 분류 (회원전용·KTV는 제외: 공개 업체에 섞이면 안 돼요)
export const GOOGLE_CATEGORIES = ['food', 'mart', 'massage', 'golf', 'hospital', 'school', 'rent', 'job'] as const
export type GoogleCategory = (typeof GOOGLE_CATEGORIES)[number]

export interface GoogleConfig {
  enabled: boolean
  apiKey: string
  /** 24시간 동안 구글에 보낼 수 있는 전체 요청 수 (비용 보호) */
  dailyLimit: number
}

export const DEFAULT_GOOGLE_CONFIG: GoogleConfig = { enabled: true, apiKey: '', dailyLimit: 300 }

export async function loadGoogleConfig(db: D1Database): Promise<GoogleConfig> {
  try {
    const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(CONFIG_KEY).first<{ value: string }>()
    const r = (row ? JSON.parse(row.value) : {}) as Partial<GoogleConfig>
    return {
      enabled: typeof r.enabled === 'boolean' ? r.enabled : DEFAULT_GOOGLE_CONFIG.enabled,
      apiKey: typeof r.apiKey === 'string' ? r.apiKey.trim() : '',
      dailyLimit: Number.isFinite(r.dailyLimit) ? Math.min(5000, Math.max(0, Math.round(r.dailyLimit as number))) : DEFAULT_GOOGLE_CONFIG.dailyLimit
    }
  } catch {
    return { ...DEFAULT_GOOGLE_CONFIG }
  }
}

export async function saveGoogleConfig(db: D1Database, config: GoogleConfig): Promise<void> {
  await db
    .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(CONFIG_KEY, JSON.stringify(config))
    .run()
}

export const keyHint = (key: string) => (key ? `••••••••${key.slice(-4)}` : '')

// ---- 구글 호출 ----
export class GoogleError extends Error {
  constructor(public code: string, message: string) { super(message) }
}

const base = (event: H3Event) => (cfEnv(event) as { GOOGLE_PLACES_BASE?: string }).GOOGLE_PLACES_BASE || GOOGLE_BASE_DEFAULT

async function googleFetch(event: H3Event, key: string, path: string, init: { method: 'GET' | 'POST', fieldMask?: string, body?: unknown }): Promise<Record<string, unknown>> {
  let res: Response
  try {
    res = await fetch(`${base(event)}${path}`, {
      method: init.method,
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        ...(init.fieldMask ? { 'X-Goog-FieldMask': init.fieldMask } : {})
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(20000)
    })
  } catch {
    throw new GoogleError('network', '구글 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요')
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null) as { error?: { status?: string, message?: string } } | null
    const status = data?.error?.status ?? `HTTP_${res.status}`
    if (res.status === 400) throw new GoogleError(status, `구글이 요청을 받아들이지 않았어요 (${status}). 검색어나 설정을 확인해 주세요`)
    if (res.status === 401 || res.status === 403) throw new GoogleError(status, 'API 키가 올바르지 않거나, Google Cloud에서 "Places API (New)"가 켜져 있지 않거나 키 제한에 막혔어요')
    if (res.status === 404) throw new GoogleError(status, '구글에서 이 장소를 찾지 못했어요')
    if (res.status === 429) throw new GoogleError(status, '구글(Google Cloud)이 요청 한도를 막았어요. 라자의 하루 한도와는 별개예요. Google Cloud 콘솔 > Places API (New) > 할당량에서 하루·분당 한도를 확인하거나, 잠시 뒤 다시 시도해 주세요')
    throw new GoogleError(status, `구글 서버가 오류를 돌려줬어요 (${status})`)
  }
  return await res.json().catch(() => ({})) as Record<string, unknown>
}

export interface GooglePlace {
  placeId: string
  name: string
  address: string
  lat: number | null
  lng: number | null
  phone: string
  mapsUrl: string
  rating: number | null
  ratingCount: number | null
  closed: boolean
}

const text = (v: unknown, max = 300): string => (typeof v === 'string' ? v.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max) : '')
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export function parsePlace(p: Record<string, unknown>): GooglePlace | null {
  const placeId = text(p.id, 200)
  const name = text((p.displayName as { text?: unknown } | undefined)?.text, 120)
  if (!placeId || !name || !/^[\w-]+$/.test(placeId)) return null
  const loc = p.location as { latitude?: unknown, longitude?: unknown } | undefined
  const maps = text(p.googleMapsUri, 500)
  return {
    placeId,
    name,
    address: text(p.formattedAddress, 200),
    lat: num(loc?.latitude),
    lng: num(loc?.longitude),
    phone: text(p.internationalPhoneNumber ?? p.nationalPhoneNumber, 40),
    mapsUrl: /^https:\/\//.test(maps) ? maps : '',
    rating: num(p.rating),
    ratingCount: num(p.userRatingCount),
    closed: p.businessStatus === 'CLOSED_PERMANENTLY'
  }
}

const LIST_FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress', 'places.location', 'places.rating',
  'places.userRatingCount', 'places.googleMapsUri', 'places.businessStatus', 'places.internationalPhoneNumber', 'nextPageToken'
].join(',')

// 비엔티안 중심
export const VIENTIANE = { lat: 17.9757, lng: 102.6331 }

export async function searchText(event: H3Event, key: string, opts: { query: string, radiusM: number, pageToken?: string, pageSize?: number, minimal?: boolean }) {
  const body: Record<string, unknown> = {
    textQuery: opts.query,
    languageCode: 'ko',
    regionCode: 'LA',
    pageSize: opts.pageSize ?? 20,
    locationBias: { circle: { center: { latitude: VIENTIANE.lat, longitude: VIENTIANE.lng }, radius: opts.radiusM } }
  }
  if (opts.pageToken) body.pageToken = opts.pageToken
  const data = await googleFetch(event, key, '/places:searchText', {
    method: 'POST',
    fieldMask: opts.minimal ? 'places.id' : LIST_FIELDS,
    body
  })
  const places = (Array.isArray(data.places) ? data.places : []).map(p => parsePlace(p as Record<string, unknown>)).filter((p): p is GooglePlace => !!p)
  const rawIds = (Array.isArray(data.places) ? data.places : []).map(p => text((p as { id?: unknown }).id, 200)).filter(id => /^[\w-]+$/.test(id))
  const rawCount = Array.isArray(data.places) ? data.places.length : 0
  return { places, rawCount, rawIds, nextPageToken: typeof data.nextPageToken === 'string' ? data.nextPageToken : '' }
}

const DETAIL_FIELDS = 'id,displayName,formattedAddress,location,rating,userRatingCount,googleMapsUri,businessStatus,internationalPhoneNumber'
const LIVE_FIELDS = `${DETAIL_FIELDS},websiteUri,regularOpeningHours.weekdayDescriptions,reviews`

export async function placeDetails(event: H3Event, key: string, placeId: string): Promise<GooglePlace | null> {
  const data = await googleFetch(event, key, `/places/${encodeURIComponent(placeId)}?languageCode=ko&regionCode=LA`, { method: 'GET', fieldMask: DETAIL_FIELDS })
  return parsePlace(data)
}

export interface GoogleReview { author: string, authorUrl: string, rating: number, when: string, text: string }
export interface GoogleLive {
  rating: number | null
  ratingCount: number | null
  mapsUrl: string
  website: string
  phone: string
  hours: string[]
  reviews: GoogleReview[]
}

/** 업체 상세 화면용: 평점·영업시간·후기(구글이 주는 최대 5개)를 그 자리에서 불러옵니다. */
export async function placeLive(event: H3Event, key: string, placeId: string): Promise<GoogleLive> {
  const data = await googleFetch(event, key, `/places/${encodeURIComponent(placeId)}?languageCode=ko&regionCode=LA`, { method: 'GET', fieldMask: LIVE_FIELDS })
  const p = parsePlace(data)
  const hours = ((data.regularOpeningHours as { weekdayDescriptions?: unknown } | undefined)?.weekdayDescriptions)
  const reviews = (Array.isArray(data.reviews) ? data.reviews : []).slice(0, 5).map((r) => {
    const x = r as { rating?: unknown, relativePublishTimeDescription?: unknown, text?: { text?: unknown }, originalText?: { text?: unknown }, authorAttribution?: { displayName?: unknown, uri?: unknown } }
    const uri = text(x.authorAttribution?.uri, 300)
    return {
      author: text(x.authorAttribution?.displayName, 60) || '구글 사용자',
      authorUrl: /^https:\/\//.test(uri) ? uri : '',
      rating: Math.max(0, Math.min(5, Math.round(num(x.rating) ?? 0))),
      when: text(x.relativePublishTimeDescription, 40),
      text: text(x.text?.text ?? x.originalText?.text, 800)
    }
  }).filter(r => r.rating > 0 || r.text)
  const web = text(data.websiteUri, 300)
  return {
    rating: p?.rating ?? null,
    ratingCount: p?.ratingCount ?? null,
    mapsUrl: p?.mapsUrl ?? '',
    website: /^https?:\/\//.test(web) ? web : '',
    phone: p?.phone ?? '',
    hours: (Array.isArray(hours) ? hours : []).map(h => text(h, 80)).filter(Boolean).slice(0, 7),
    reviews
  }
}

/** 연결 시험용: 한 곳에 대해 구글이 어떤 항목(후기·사진·영업시간)을 실제로 보내는지 개수만 확인합니다. 내용은 저장·표시하지 않아요. */
export async function placeProbe(event: H3Event, key: string, placeId: string, variant: 'ko' | 'none' | 'en' = 'ko'): Promise<{ reviews: number, photos: number, hours: number, keys: string[] }> {
  const query = variant === 'ko' ? '?languageCode=ko&regionCode=LA' : variant === 'en' ? '?languageCode=en' : ''
  const data = await googleFetch(event, key, `/places/${encodeURIComponent(placeId)}${query}`, {
    method: 'GET',
    fieldMask: 'id,rating,userRatingCount,regularOpeningHours.weekdayDescriptions,reviews,photos.name'
  })
  const count = (v: unknown) => (Array.isArray(v) ? v.length : 0)
  const hours = (data.regularOpeningHours as { weekdayDescriptions?: unknown } | undefined)?.weekdayDescriptions
  return { reviews: count(data.reviews), photos: count(data.photos), hours: count(hours), keys: Object.keys(data).filter(k => /^[A-Za-z]{1,40}$/.test(k)).slice(0, 12) }
}

// ---- 사진 ----
export interface GooglePhotoRef { name: string, author: string }
const PHOTO_NAME_RE = /^places\/[\w-]+\/photos\/[\w-]+$/
export const GOOGLE_PHOTOS_PER_PLACE = 3

/** 업체의 사진 목록(이름과 올린 사람)을 받습니다. 사진 파일은 따로 받아요. */
export async function placePhotoRefs(event: H3Event, key: string, placeId: string): Promise<GooglePhotoRef[]> {
  const data = await googleFetch(event, key, `/places/${encodeURIComponent(placeId)}`, { method: 'GET', fieldMask: 'photos.name,photos.authorAttributions' })
  return (Array.isArray(data.photos) ? data.photos : []).slice(0, GOOGLE_PHOTOS_PER_PLACE).map((p) => {
    const x = p as { name?: unknown, authorAttributions?: { displayName?: unknown }[] }
    return { name: text(x.name, 300), author: text(x.authorAttributions?.[0]?.displayName, 60) }
  }).filter(p => PHOTO_NAME_RE.test(p.name))
}

// 사진 파일은 구글 이미지 서버에서만 받습니다(다른 주소로 유도되는 것을 막아요).
function photoHostAllowed(event: H3Event, uri: string): boolean {
  try {
    const u = new URL(uri)
    if (u.protocol === 'https:' && (u.hostname.endsWith('.googleusercontent.com') || u.hostname.endsWith('.ggpht.com'))) return true
    const override = (cfEnv(event) as { GOOGLE_PLACES_BASE?: string }).GOOGLE_PLACES_BASE // 시험용 모의 서버
    return !!override && u.host === new URL(override).host
  } catch {
    return false
  }
}

const MAX_PHOTO_BYTES = 1_500_000

/** 사진 한 장을 받아 옵니다(가로 640px로 줄여 달라고 구글에 요청). 실패하면 null. */
export async function fetchPhotoBytes(event: H3Event, key: string, name: string): Promise<Uint8Array | null> {
  if (!PHOTO_NAME_RE.test(name)) return null
  const meta = await googleFetch(event, key, `/${name}/media?maxWidthPx=640&skipHttpRedirect=true`, { method: 'GET' })
  const uri = typeof meta.photoUri === 'string' ? meta.photoUri : ''
  if (!uri || !photoHostAllowed(event, uri)) return null
  try {
    const res = await fetch(uri, { signal: AbortSignal.timeout(20000) })
    if (!res.ok) return null
    const buf = new Uint8Array(await res.arrayBuffer())
    return buf.length > 0 && buf.length <= MAX_PHOTO_BYTES ? buf : null
  } catch {
    return null
  }
}

export async function photoSlug(name: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name))
  return `gp-${Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('').slice(0, 16)}`
}

// ---- 사용량 보호 (24시간 안에 구글에 보낸 요청 수) ----
const USAGE_IP = 'google-global'
const USAGE_KIND = 'google-call'

export async function googleCallsToday(db: D1Database): Promise<number> {
  return await rateCount(db, USAGE_IP, USAGE_KIND, 24 * 3600 * 1000)
}

/** 한도를 확인하고 요청 1건을 기록합니다. 넘으면 429. */
export async function reserveGoogleCall(db: D1Database, config: GoogleConfig): Promise<void> {
  if (config.dailyLimit > 0 && await googleCallsToday(db) >= config.dailyLimit) {
    throw createError({ statusCode: 429, statusMessage: '오늘 구글 요청 한도에 도달했어요. 내일 다시 하거나 관리자 > 구글 업체에서 한도를 올려 주세요' })
  }
  await rateAdd(db, USAGE_IP, USAGE_KIND)
}

// ---- 주소용 ID ----
export async function placeSlug(placeId: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(placeId))
  const hex = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
  return `g-${hex.slice(0, 16)}`
}

export function googleError(e: unknown): never {
  if (e instanceof GoogleError) {
    throw createError({ statusCode: e.code === 'network' ? 502 : 400, statusMessage: e.message })
  }
  throw e
}

export const isStale = (fetchedAt: string): boolean => {
  const t = Date.parse(fetchedAt)
  return !Number.isFinite(t) || Date.now() - t > GOOGLE_STALE_DAYS * 86400 * 1000
}
