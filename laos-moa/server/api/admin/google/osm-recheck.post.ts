import { z } from 'zod'
import { KIND_LABEL, findOverlap, findSameSpot, infoScore, reviewReason, type PoolEntry } from '../../../../shared/utils/osmCheck'

// 관리자: 이미 가져온 OSM 업체를 새 규칙(겹침·이상한 이름)으로 다시 검사합니다.
// - apply: false(기본) → 옮길 곳만 알려 줘요. 아무것도 바꾸지 않습니다.
// - apply: true → 이상하거나 겹치는 곳을 "필수 검토"로 옮기고 이유를 적어 둬요. 지우지 않고, 숨김·우리 업체와 연결된 곳은 건드리지 않습니다.
// - 겹칠 때는 공개 중인 곳, 정보가 많은 곳을 남기고 나머지를 필수 검토로 보내요.
const CHUNK = 40

interface Row {
  id: string
  name: string
  category: string
  status: string
  lat: number | null
  lng: number | null
  phone: string
  hours: string
  address: string
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({ apply: z.boolean().default(false) }))
  const db = useDB(event)

  let rows: Row[]
  const pool: PoolEntry[] = []
  try {
    // 검사 대상: 공개 중이거나 검토 대기인 OSM 업체(우리 업체와 연결된 곳은 제외)
    const r = await db
      .prepare("SELECT id, name, category, status, lat, lng, phone, hours, address FROM google_places WHERE source = 'osm' AND status IN ('pending', 'approved') AND business_id = ''")
      .all<Row>()
    rows = r.results
    // 비교 대상: 우리 업체, 구글 업체, 그리고 이미 필수 검토·숨김이 아닌 다른 OSM 업체(아래에서 차례로 쌓아요)
    const biz = await db.prepare('SELECT name, category, lat, lng FROM businesses').all<{ name: string, category: string, lat: number | null, lng: number | null }>()
    for (const b of biz.results) pool.push({ name: b.name, kind: 'business', category: b.category, lat: b.lat, lng: b.lng })
    const g = await db.prepare("SELECT name, category, lat, lng FROM google_places WHERE source = 'google'").all<{ name: string, category: string, lat: number | null, lng: number | null }>()
    for (const x of g.results) pool.push({ name: x.name, kind: 'google', category: x.category, lat: x.lat, lng: x.lng })
    // 우리 업체와 연결된 OSM 업체도 겹침 기준에는 넣어요(이미 우리 업체로 등록한 곳과 같은 이름이 또 나오지 않게).
    const linked = await db.prepare("SELECT name, category, lat, lng FROM google_places WHERE source = 'osm' AND business_id != ''").all<{ name: string, category: string, lat: number | null, lng: number | null }>()
    for (const x of linked.results) pool.push({ name: x.name, kind: 'osm', category: x.category, lat: x.lat, lng: x.lng })
    await db.prepare('SELECT flag FROM google_places LIMIT 1').first()
  } catch {
    throw createError({ statusCode: 503, statusMessage: '필수 검토 열이 아직 없어요 (015-osm-source.sql, 016-osm-review.sql 적용 필요)' })
  }

  // 공개 중인 곳, 정보가 많은 곳부터 검사해서 그쪽을 남깁니다.
  rows.sort((a, b) => (b.status === 'approved' ? 1 : 0) - (a.status === 'approved' ? 1 : 0) || infoScore(b) - infoScore(a) || a.name.localeCompare(b.name))
  const flagged: { id: string, name: string, status: string, reason: string, kind: 'review' | 'duplicate' }[] = []
  for (const r of rows) {
    const hit = findOverlap(r, pool)
    if (hit) {
      flagged.push({ id: r.id, name: r.name, status: r.status, reason: `이미 있는 ${KIND_LABEL[hit.kind]}와 겹쳐 보여요: ${hit.name}`, kind: 'duplicate' })
      continue
    }
    const spot = findSameSpot(r, pool)
    const reason = reviewReason(r) || (spot ? `같은 자리에 다른 이름의 ${KIND_LABEL[spot.kind]}가 있어요: ${spot.name}` : '')
    if (reason) flagged.push({ id: r.id, name: r.name, status: r.status, reason, kind: 'review' })
    pool.push({ name: r.name, kind: 'osm', category: r.category, lat: r.lat, lng: r.lng })
  }

  if (body.apply && flagged.length) {
    const now = nowIso()
    const stmts = flagged.map(f => db.prepare("UPDATE google_places SET status = 'review', flag = ?, updated_at = ? WHERE id = ? AND status IN ('pending', 'approved') AND business_id = ''").bind(f.reason, now, f.id))
    for (let i = 0; i < stmts.length; i += CHUNK) await db.batch(stmts.slice(i, i + CHUNK))
  }

  return {
    applied: body.apply,
    checked: rows.length,
    total: flagged.length,
    // 공개 중이라 사이트에서 내려가는 곳 수
    fromPublic: flagged.filter(f => f.status === 'approved').length,
    duplicates: flagged.filter(f => f.kind === 'duplicate').length,
    flagged: flagged.slice(0, 100).map(f => ({ name: f.name, status: f.status, reason: f.reason }))
  }
})
