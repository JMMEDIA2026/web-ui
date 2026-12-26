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
    const sample = await db.prepare("SELECT place_id, rating_count FROM google_places WHERE source = 'google' AND status = 'approved' ORDER BY COALESCE(rating_count, 0) DESC LIMIT 1")
      .first<{ place_id: string, rating_count: number | null }>().catch(() => null)
    if (!sample) return { ok: true, message: base }
    try {
      await reserveGoogleCall(db, config)
      const probe = await placeProbe(event, config.apiKey, sample.place_id)
      const empty = probe.reviews === 0 && probe.photos === 0 && (sample.rating_count ?? 0) > 0
      const warn = empty ? ' ⚠️ 평점은 있는데 후기와 사진이 모두 0개예요. 구글이 이 항목을 보내지 않은 상태예요' : ''
      let extra = ''
      if (empty) {
        // 원인을 좁히려고 같은 업체를 언어 설정 없이·영어로, 다른 업체와 라오스 밖 장소도 물어봅니다(요청 최대 5번 더).
        const tries: { label: string, run: () => Promise<{ reviews: number, photos: number }> }[] = [
          { label: '언어 지정 없이', run: () => placeProbe(event, config.apiKey, sample.place_id, 'none') },
          { label: '영어로', run: () => placeProbe(event, config.apiKey, sample.place_id, 'en') }
        ]
        const other = await db.prepare("SELECT place_id FROM google_places WHERE source = 'google' AND status = 'approved' AND place_id != ? ORDER BY COALESCE(rating_count, 0) DESC LIMIT 1")
          .bind(sample.place_id).first<{ place_id: string }>().catch(() => null)
        if (other) tries.push({ label: '다른 업체', run: () => placeProbe(event, config.apiKey, other.place_id, 'ko') })
        // 라오스 밖의 아주 유명한 장소도 한 곳 물어봐서, 라오스 자료만 비는 건지 이 키·프로젝트 전체가 비는 건지 가립니다.
        tries.push({
          label: '라오스 밖 유명 장소(서울 경복궁)',
          run: async () => {
            const found = await searchText(event, config.apiKey, { query: 'Gyeongbokgung Palace Seoul', radiusM: 50000, pageSize: 1, minimal: true })
            const id = found.rawIds[0]
            if (!id) throw new GoogleError('NOT_FOUND', '장소를 찾지 못했어요')
            return await placeProbe(event, config.apiKey, id, 'en')
          }
        })
        const parts: string[] = []
        for (const t of tries) {
          try {
            await reserveGoogleCall(db, config)
            const r = await t.run()
            parts.push(`${t.label}: 후기 ${r.reviews}개·사진 ${r.photos}장`)
          } catch (e) {
            parts.push(`${t.label}: 실패(${e instanceof GoogleError ? e.message.slice(0, 30) : '오류'})`)
            break
          }
        }
        extra = ` 진단 → ${parts.join(' / ')}`
      }
      return { ok: true, message: `${base}. 공개 업체 1곳 확인: 후기 ${probe.reviews}개, 사진 ${probe.photos}장, 영업시간 ${probe.hours}줄을 받았어요 (구글이 보낸 항목: ${probe.keys.join(', ') || '없음'}).${warn}${extra}` }
    } catch (e) {
      if (e instanceof GoogleError) return { ok: true, message: `${base}. 다만 업체 상세 확인은 실패했어요: ${e.message}` }
      throw e
    }
  } catch (e) {
    if (e instanceof GoogleError) return { ok: false, message: e.message }
    throw e
  }
})
