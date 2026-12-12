import { GOOGLE_STALE_DAYS, googleCallsToday, keyHint, loadGoogleConfig } from '../../utils/google'

// 관리자: 구글 연동 상태 (키는 끝 4자리만 알려 줍니다)
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB(event)
  const config = await loadGoogleConfig(db)

  let tableReady = true
  const counts = { pending: 0, approved: 0, hidden: 0 }
  let stale = 0
  const photos = { saved: 0, places: 0, none: 0, pending: 0, pendingApproved: 0 }
  let linked = 0
  try {
    const rows = await db.prepare('SELECT status, COUNT(*) AS n FROM google_places GROUP BY status').all<{ status: keyof typeof counts, n: number }>()
    for (const r of rows.results) if (r.status in counts) counts[r.status] = r.n
    const cutoff = new Date(Date.now() - GOOGLE_STALE_DAYS * 86400 * 1000).toISOString()
    stale = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE fetched_at < ? AND status != 'hidden'").bind(cutoff).first<{ n: number }>())?.n ?? 0
  } catch {
    tableReady = false
  }
  try {
    photos.saved = (await db.prepare('SELECT COUNT(*) AS n FROM google_photos').first<{ n: number }>())?.n ?? 0
    photos.places = (await db.prepare('SELECT COUNT(DISTINCT place_id) AS n FROM google_photos').first<{ n: number }>())?.n ?? 0
    photos.none = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE photos_at != '' AND id NOT IN (SELECT place_id FROM google_photos)").first<{ n: number }>())?.n ?? 0
    photos.pending = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE photos_at = ''").first<{ n: number }>())?.n ?? 0
    photos.pendingApproved = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE photos_at = '' AND status = 'approved'").first<{ n: number }>())?.n ?? 0
  } catch {
    // 사진 표(012-google-photos.sql)가 아직 없으면 사진 현황만 0으로 둡니다.
  }
  try {
    linked = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE business_id != ''").first<{ n: number }>())?.n ?? 0
  } catch {
    // 연결 열(013-google-link.sql)이 아직 없으면 0으로 둡니다.
  }

  return {
    configured: !!config.apiKey,
    keyHint: keyHint(config.apiKey),
    enabled: config.enabled,
    dailyLimit: config.dailyLimit,
    usedToday: await googleCallsToday(db).catch(() => 0),
    staleDays: GOOGLE_STALE_DAYS,
    tableReady,
    counts,
    stale,
    photos,
    linked
  }
})
