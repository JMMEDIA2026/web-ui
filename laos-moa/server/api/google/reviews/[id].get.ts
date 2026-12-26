import { GoogleError, loadGoogleConfig, placeLive, reserveGoogleCall } from '../../../utils/google'
import type { GoogleLive } from '../../../utils/google'

const RATE_KIND = 'google-reviews'
const CACHE_SECONDS = 3600

interface Out extends Partial<GoogleLive> {
  available: boolean
  message?: string
}

// 구글 업체 상세 화면용: 평점·영업시간·후기(구글이 주는 최대 5개)를 구글에서 불러옵니다.
// 후기 내용은 DB에 저장하지 않고, 서버가 최대 1시간 기억해 둡니다(구글 요청·비용을 줄이려고).
export default defineEventHandler(async (event): Promise<Out> => {
  const id = getRouterParam(event, 'id') ?? ''
  if (!/^g-[a-z0-9]{8,32}$/.test(id)) {
    throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
  }
  const db = useDB(event)
  const row = await db
    .prepare("SELECT place_id FROM google_places WHERE id = ? AND status = 'approved' AND source = 'google'")
    .bind(id)
    .first<{ place_id: string }>()
    .catch(() => null)
  if (!row) throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })

  setHeader(event, 'Cache-Control', 'public, max-age=300')

  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default
  const cacheKey = new Request(`https://laja.internal/google-live/${id}`)
  try {
    const hit = await cache?.match(cacheKey)
    if (hit) return await hit.json() as Out
  } catch {
    // 기억해 둔 값을 못 읽으면 새로 불러옵니다.
  }

  const config = await loadGoogleConfig(db)
  if (!config.enabled || !config.apiKey) return { available: false, message: '구글 후기를 지금은 불러올 수 없어요' }

  // 같은 곳에서 1시간에 30번까지만 구글에 새로 물어봅니다.
  const ip = clientIp(event)
  if (await rateCount(db, ip, RATE_KIND, 3600 * 1000) >= 30) {
    return { available: false, message: '잠시 후 다시 확인해 주세요' }
  }
  await rateAdd(db, ip, RATE_KIND)

  try {
    await reserveGoogleCall(db, config)
    const live = await placeLive(event, config.apiKey, row.place_id)
    const out: Out = { available: true, ...live }
    try {
      await cache?.put(cacheKey, new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${CACHE_SECONDS}` } }))
    } catch {
      // 못 기억해 두면 다음에 다시 불러옵니다.
    }
    return out
  } catch (e) {
    if (e instanceof GoogleError) return { available: false, message: '구글 후기를 지금은 불러올 수 없어요' }
    if ((e as { statusCode?: number }).statusCode === 429) return { available: false, message: '오늘은 구글 후기를 더 불러올 수 없어요' }
    throw e
  }
})
