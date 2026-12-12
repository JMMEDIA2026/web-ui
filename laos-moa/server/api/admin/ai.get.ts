import { DEFAULT_AI_CONFIG, aiUsage, loadAiConfig } from '../../utils/ai'

// 관리자: AI 설정과 사용 현황
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB(event)
  const [config, usage] = await Promise.all([loadAiConfig(db), aiUsage(db)])
  return { config, defaults: DEFAULT_AI_CONFIG, usage }
})
