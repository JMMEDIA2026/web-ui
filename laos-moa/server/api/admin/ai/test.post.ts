import { z } from 'zod'
import { AiError, aiChat, aiModels, loadAiConfig, logAiTest, normalizeAiConfig, validBaseUrl } from '../../../utils/ai'

// 관리자: 연결 시험. 저장하지 않은 주소·모델도 바로 시험해 볼 수 있어요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await parseBody(event, z.object({
    baseUrl: z.string().trim().max(300).optional(),
    model: z.string().trim().max(80).optional()
  }))
  const db = useDB(event)
  const saved = await loadAiConfig(db)
  if (body.baseUrl && !validBaseUrl(body.baseUrl)) {
    throw createError({ statusCode: 400, statusMessage: 'https:// 로 시작하는 외부 주소만 쓸 수 있어요 (내부 주소·IP 주소는 안 돼요)' })
  }
  const config = normalizeAiConfig({ ...saved, ...(body.baseUrl ? { baseUrl: body.baseUrl } : {}), ...(body.model ? { model: body.model } : {}) })

  const started = Date.now()
  let models: Awaited<ReturnType<typeof aiModels>> = []
  let modelsError = ''
  try {
    models = await aiModels(config)
  } catch (e) {
    modelsError = e instanceof AiError ? e.code : 'error'
  }

  try {
    const reply = await aiChat(config, [{ role: 'user', content: '한 문장으로 짧게 인사해 주세요.' }])
    const ms = Date.now() - started
    await logAiTest(db, config.model, true, ms)
    return { ok: true, ms, reply, models, modelsError, baseUrl: config.baseUrl, model: config.model }
  } catch (e) {
    const code = e instanceof AiError ? e.code : 'error'
    await logAiTest(db, config.model, false, Date.now() - started, code)
    return { ok: false, ms: Date.now() - started, error: code, models, modelsError, baseUrl: config.baseUrl, model: config.model }
  }
})
