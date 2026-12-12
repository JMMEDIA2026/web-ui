import { GoogleError, loadGoogleConfig, placeProbe, reserveGoogleCall, searchText } from '../../../utils/google'

// 관리자: 저장된 키로 구글에 1건만 물어봐서 연결을 확인합니다.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const db = useDB(event)
  const config = await loadGoogleConfig(db)
  if (!config.apiKey) return { ok: false, message: '먼저 API 키를 저장해 주세요' }
  await reserveGoogleCall(db, config)
  try {
    const r = await searchText(event, config.apiKey, { query: '마사지 비엔티안', radiusM: 20000, pageSize: 1, minimal: true })
    const base = r.rawCount > 0 ? '연결됐어요. 구글에서 장소를 받아 왔어요' : '연결됐어요 (검색 결과는 없었어요)'

    // 공개 중인 업체가 있으면 한 곳의 후기·영업시간을 실제로 받아 봅니다(후기가 비어 오는 문제를 알아채려고).
    const sample = await db.prepare("SELECT place_id, rating_count FROM google_places WHERE status = 'approved' ORDER BY COALESCE(rating_count, 0) DESC LIMIT 1")
      .first<{ place_id: string, rating_count: number | null }>().catch(() => null)
    if (!sample) return { ok: true, message: base }
    try {
      await reserveGoogleCall(db, config)
      const probe = await placeProbe(event, config.apiKey, sample.place_id)
      const empty = probe.reviews === 0 && probe.photos === 0 && (sample.rating_count ?? 0) > 0
      const warn = empty ? ' ⚠️ 평점은 있는데 후기와 사진이 모두 0개예요. 구글이 이 항목을 보내지 않은 상태라 아래 "받은 항목"을 알려 주세요' : ''
      return { ok: true, message: `${base}. 공개 업체 1곳 확인: 후기 ${probe.reviews}개, 사진 ${probe.photos}장, 영업시간 ${probe.hours}줄을 받았어요 (구글이 보낸 항목: ${probe.keys.join(', ') || '없음'}).${warn}` }
    } catch (e) {
      if (e instanceof GoogleError) return { ok: true, message: `${base}. 다만 업체 상세 확인은 실패했어요: ${e.message}` }
      throw e
    }
  } catch (e) {
    if (e instanceof GoogleError) return { ok: false, message: e.message }
    throw e
  }
})
