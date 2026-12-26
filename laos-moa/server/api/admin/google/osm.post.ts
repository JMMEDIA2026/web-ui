import { z } from 'zod'
import { OSM_PRESETS, OSM_PRESET_KEYS, OSM_RADII_KM, buildOverpassQuery, parseOsm } from '../../../../shared/utils/osm'
import { OverpassError, runOverpass } from '../../../utils/overpass'
import { placeSlug } from '../../../utils/google'
import { KIND_LABEL, findOverlap, findSameSpot, infoScore, reviewReason, type PoolEntry } from '../../../../shared/utils/osmCheck'

// 관리자: OpenStreetMap(OSM)에서 업체 가져오기. 비엔티안 중심에서 반경 안의 업체를 받아 걸러서 넣습니다.
// - 이미 있는 업체(우리 업체·구글 업체·먼저 가져온 OSM 업체)와 겹치는 곳은 새로 가져오지 않아요(이름이 같거나 한쪽이 다른 쪽에 들어 있는 경우).
// - 이름이 이상하거나 업종과 안 맞거나 민감한 곳, 같은 자리에 다른 이름이 있는 곳은 "검토 대기"가 아니라 "필수 검토"로 보내고 이유를 적어 둡니다.
// - 나머지 새 업체는 검토 대기로 들어오고, 이미 가져온 업체는 주소·좌표·전화·영업시간만 갱신해요.
//   이름·분류·지역·공개 상태는 건드리지 않아서 관리자가 고친 내용이 남습니다.
// - API 키가 필요 없고 비용이 없어요. 대신 공용 서버라 한 번 가져온 뒤 20초는 쉬어야 합니다.
// - 데이터 출처: © OpenStreetMap contributors (ODbL)
const COOLDOWN_KEY = 'osm_last_run'
const COOLDOWN_MS = 20000
const CHUNK = 40

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({
    radiusKm: z.number({ message: '반경을 골라 주세요' }).int().refine(v => (OSM_RADII_KM as readonly number[]).includes(v), '반경은 3·5·8·12km 중에서 골라 주세요').default(5),
    presets: z.array(z.enum(OSM_PRESET_KEYS, { message: '업종 값이 올바르지 않아요' })).min(1, '가져올 업종을 하나 이상 골라 주세요').max(OSM_PRESET_KEYS.length)
  }))
  const db = useDB(event)
  const presets = [...new Set(body.presets)]

  // 표에 OSM 용 열이 있는지, 이미 있는 업체가 무엇인지 먼저 확인합니다(겹침 검사용).
  let existing: Set<string>
  const pool: PoolEntry[] = []
  try {
    const rows = await db.prepare("SELECT place_id, name, category, lat, lng, source, flag FROM google_places").all<{ place_id: string, name: string, category: string, lat: number | null, lng: number | null, source: string }>()
    existing = new Set(rows.results.filter(r => r.source === 'osm').map(r => r.place_id))
    for (const r of rows.results) pool.push({ name: r.name, kind: r.source === 'osm' ? 'osm' : 'google', category: r.category, lat: r.lat, lng: r.lng })
    const biz = await db.prepare('SELECT name, category, lat, lng FROM businesses').all<{ name: string, category: string, lat: number | null, lng: number | null }>()
    for (const b of biz.results) pool.push({ name: b.name, kind: 'business', category: b.category, lat: b.lat, lng: b.lng })
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'OSM 업체를 담을 열이 아직 없어요 (015-osm-source.sql, 016-osm-review.sql 적용 필요)' })
  }

  // 공용 서버를 보호하려고 연달아 누르지 못하게 합니다.
  const last = Number((await db.prepare('SELECT value FROM settings WHERE key = ?').bind(COOLDOWN_KEY).first<{ value: string }>().catch(() => null))?.value ?? 0)
  const wait = COOLDOWN_MS - (Date.now() - last)
  if (Number.isFinite(wait) && wait > 0) {
    throw createError({ statusCode: 429, statusMessage: `OpenStreetMap 공용 서버를 쉬게 해 주세요. ${Math.ceil(wait / 1000)}초 뒤에 다시 눌러 주세요` })
  }
  await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(COOLDOWN_KEY, String(Date.now())).run()

  let parsed
  let mirror = ''
  try {
    const r = await runOverpass(event, buildOverpassQuery(presets, body.radiusKm))
    mirror = r.mirror
    parsed = parseOsm(r.data, presets)
  } catch (e) {
    if (e instanceof OverpassError) throw createError({ statusCode: 502, statusMessage: e.message })
    throw e
  }

  const labelOf = Object.fromEntries(OSM_PRESETS.map(p => [p.key, p.label])) as Record<string, string>
  const now = nowIso()
  const statements = []
  let added = 0
  let updated = 0
  const byPreset: Record<string, number> = {}
  const duplicates: { name: string, with: string, kind: string }[] = []
  const reviews: { name: string, reason: string }[] = []
  let duplicateCount = 0

  // 이미 가져온 업체는 갱신만, 새 업체는 겹침·이상 여부를 검사합니다.
  // 새 업체는 정보가 많은 곳부터 검사해서, 겹칠 때 정보가 더 많은 쪽이 남게 해요.
  const fresh = parsed.places.filter(p => !existing.has(p.placeId)).sort((a, b) => infoScore(b) - infoScore(a) || a.placeId.localeCompare(b.placeId))
  const freshState = new Map<string, { status: 'pending' | 'review', flag: string }>()
  for (const p of fresh) {
    const hit = findOverlap(p, pool)
    if (hit) {
      duplicateCount++
      if (duplicates.length < 12) duplicates.push({ name: p.name, with: hit.name, kind: KIND_LABEL[hit.kind] })
      continue
    }
    const spot = findSameSpot(p, pool)
    const reason = reviewReason(p) || (spot ? `같은 자리에 다른 이름의 ${KIND_LABEL[spot.kind]}가 있어요: ${spot.name}` : '')
    freshState.set(p.placeId, reason ? { status: 'review', flag: reason } : { status: 'pending', flag: '' })
    pool.push({ name: p.name, kind: 'osm', category: p.category, lat: p.lat, lng: p.lng })
    if (reason && reviews.length < 12) reviews.push({ name: p.name, reason })
  }

  let reviewCount = 0
  for (const p of parsed.places) {
    const isNew = !existing.has(p.placeId)
    const st = freshState.get(p.placeId)
    if (isNew && !st) continue // 겹쳐서 건너뜀
    if (isNew) {
      added++
      if (st?.status === 'review') reviewCount++
    } else {
      updated++
    }
    byPreset[labelOf[p.presetKey] ?? p.presetKey] = (byPreset[labelOf[p.presetKey] ?? p.presetKey] ?? 0) + 1
    statements.push(db.prepare(
      `INSERT INTO google_places (id, place_id, name, category, area, address, lat, lng, phone, maps_url, rating, rating_count, status, query, fetched_at, created_at, updated_at, source, hours, flag)
       VALUES (?, ?, ?, ?, '비엔티안', ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?, ?, 'osm', ?, ?)
       ON CONFLICT(place_id) DO UPDATE SET address = excluded.address, lat = excluded.lat, lng = excluded.lng, phone = excluded.phone,
         maps_url = excluded.maps_url, hours = excluded.hours, fetched_at = excluded.fetched_at, updated_at = excluded.updated_at`
    ).bind(await placeSlug(p.placeId), p.placeId, p.name, p.category, p.address, p.lat, p.lng, p.phone, p.mapsUrl, st?.status ?? 'pending', `OSM · ${labelOf[p.presetKey] ?? p.presetKey}`, now, now, now, p.hours, st?.flag ?? ''))
  }
  // 한 번에 많이 보내지 않게 나눠서 저장합니다(DB 한 번 호출에 문장 여러 개).
  for (let i = 0; i < statements.length; i += CHUNK) await db.batch(statements.slice(i, i + CHUNK))

  return {
    found: parsed.found,
    added,
    // added 중 "필수 검토"로 보낸 곳 수(나머지는 검토 대기)
    review: reviewCount,
    reviewSamples: reviews,
    // 이미 있는 업체와 겹쳐서 새로 가져오지 않은 곳
    duplicates: duplicateCount,
    duplicateSamples: duplicates,
    updated,
    noName: parsed.noName,
    noCoord: parsed.noCoord,
    noMatch: parsed.noMatch,
    mirror,
    radiusKm: body.radiusKm,
    byPreset,
    remark: parsed.remark
  }
})
