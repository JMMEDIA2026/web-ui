import { GoogleError, loadGoogleConfig, reserveGoogleCall, searchText } from '../../../utils/google'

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
    return { ok: true, message: r.places.length ? '연결됐어요. 구글에서 장소를 받아 왔어요' : '연결됐어요 (검색 결과는 없었어요)' }
  } catch (e) {
    if (e instanceof GoogleError) return { ok: false, message: e.message }
    throw e
  }
})
