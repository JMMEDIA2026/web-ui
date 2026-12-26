import { z } from 'zod'
import { OSM_PRESETS, OSM_PRESET_KEYS, OSM_RADII_KM, buildOverpassQuery, parseOsm } from '../../../../shared/utils/osm'
import { OverpassError, runOverpass } from '../../../utils/overpass'
import { placeSlug } from '../../../utils/google'

// 관리자: OpenStreetMap(OSM)에서 업체 가져오기. 비엔티안 중심에서 반경 안의 업체를 받아 "검토 대기"로 넣습니다.
// - 새 업체는 검토 대기로 들어오고, 이미 가져온 업체는 주소·좌표·전화·영업시간만 갱신해요.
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

  // 표에 OSM 용 열이 있는지, 이미 가져온 업체가 무엇인지 먼저 확인합니다.
  let existing: Set<string>
  try {
    const rows = await db.prepare("SELECT place_id FROM google_places WHERE source = 'osm'").all<{ place_id: string }>()
    existing = new Set(rows.results.map(r => r.place_id))
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'OSM 업체를 담을 열이 아직 없어요 (015-osm-source.sql 적용 필요)' })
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
  for (const p of parsed.places) {
    if (existing.has(p.placeId)) updated++
    else added++
    byPreset[labelOf[p.presetKey] ?? p.presetKey] = (byPreset[labelOf[p.presetKey] ?? p.presetKey] ?? 0) + 1
    statements.push(db.prepare(
      `INSERT INTO google_places (id, place_id, name, category, area, address, lat, lng, phone, maps_url, rating, rating_count, status, query, fetched_at, created_at, updated_at, source, hours)
       VALUES (?, ?, ?, ?, '비엔티안', ?, ?, ?, ?, ?, NULL, NULL, 'pending', ?, ?, ?, ?, 'osm', ?)
       ON CONFLICT(place_id) DO UPDATE SET address = excluded.address, lat = excluded.lat, lng = excluded.lng, phone = excluded.phone,
         maps_url = excluded.maps_url, hours = excluded.hours, fetched_at = excluded.fetched_at, updated_at = excluded.updated_at`
    ).bind(await placeSlug(p.placeId), p.placeId, p.name, p.category, p.address, p.lat, p.lng, p.phone, p.mapsUrl, `OSM · ${labelOf[p.presetKey] ?? p.presetKey}`, now, now, now, p.hours))
  }
  // 한 번에 많이 보내지 않게 나눠서 저장합니다(DB 한 번 호출에 문장 여러 개).
  for (let i = 0; i < statements.length; i += CHUNK) await db.batch(statements.slice(i, i + CHUNK))

  return {
    found: parsed.found,
    added,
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
