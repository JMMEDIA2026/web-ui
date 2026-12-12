import { GOOGLE_STALE_DAYS, googleCallsToday, keyHint, loadGoogleConfig } from '../../utils/google'

// 관리자: 구글 연동 상태 (키는 끝 4자리만 알려 줍니다)
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB(event)
  const config = await loadGoogleConfig(db)

  let tableReady = true
  const counts = { pending: 0, approved: 0, hidden: 0 }
  let stale = 0
  try {
    const rows = await db.prepare('SELECT status, COUNT(*) AS n FROM google_places GROUP BY status').all<{ status: keyof typeof counts, n: number }>()
    for (const r of rows.results) if (r.status in counts) counts[r.status] = r.n
    const cutoff = new Date(Date.now() - GOOGLE_STALE_DAYS * 86400 * 1000).toISOString()
    stale = (await db.prepare("SELECT COUNT(*) AS n FROM google_places WHERE fetched_at < ? AND status != 'hidden'").bind(cutoff).first<{ n: number }>())?.n ?? 0
  } catch {
    tableReady = false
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
    stale
  }
})
