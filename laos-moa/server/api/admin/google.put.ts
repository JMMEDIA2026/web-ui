import { z } from 'zod'
import { loadGoogleConfig, saveGoogleConfig } from '../../utils/google'

// 관리자: 구글 연동 설정 저장. apiKey 를 보내지 않으면 저장된 키를 그대로 둡니다.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({
    enabled: z.boolean({ message: '사용 여부 값이 올바르지 않아요' }),
    dailyLimit: z.number({ message: '하루 한도는 숫자로 적어 주세요' }).int('하루 한도는 정수로 적어 주세요').min(0, '하루 한도는 0 이상으로 해 주세요').max(5000, '하루 한도는 5000 이하로 해 주세요'),
    apiKey: z.string().trim().regex(/^[\w-]{20,200}$/, 'API 키 형식이 올바르지 않아요 (영문·숫자·-·_ 20자 이상)').optional(),
    clearKey: z.boolean().optional()
  }))
  const db = useDB(event)
  const current = await loadGoogleConfig(db)
  await saveGoogleConfig(db, {
    enabled: body.enabled,
    dailyLimit: body.dailyLimit,
    apiKey: body.clearKey ? '' : (body.apiKey ?? current.apiKey)
  })
  return { ok: true }
})
