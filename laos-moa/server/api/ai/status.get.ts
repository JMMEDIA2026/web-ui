import { loadAiConfig } from '../../utils/ai'

// 화면에서 AI 질문 칸을 보여 줄지 알려 줍니다. (설정 값 자체는 알려 주지 않습니다)
export default defineEventHandler(async (event) => {
  const config = await loadAiConfig(useDB(event))
  setHeader(event, 'Cache-Control', 'public, max-age=60')
  return { guideQa: config.enabled && config.features.guide_qa, translate: config.enabled && config.features.translate }
})
