import { z } from 'zod'
import { normalizeAiConfig, saveAiConfig, validBaseUrl } from '../../utils/ai'

// 관리자: AI 설정 저장
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await parseBody(event, z.object({
    enabled: z.boolean({ message: '사용 여부 값이 올바르지 않아요' }),
    baseUrl: z.string().trim().min(8, '서비스 주소를 적어 주세요').max(300, '서비스 주소가 너무 길어요'),
    model: z.string().trim().regex(/^[\w.\-:/ ]{1,80}$/, '모델 이름이 올바르지 않아요'),
    timeoutSec: z.number({ message: '대기 시간은 숫자로 적어 주세요' }).int('대기 시간은 정수로 적어 주세요').min(5, '대기 시간은 5초 이상으로 해 주세요').max(90, '대기 시간은 90초 이하로 해 주세요'),
    dailyLimit: z.number({ message: '하루 상한은 숫자로 적어 주세요' }).int('하루 상한은 정수로 적어 주세요').min(0, '하루 상한은 0 이상으로 해 주세요').max(5000, '하루 상한은 5000 이하로 해 주세요'),
    perIpHourly: z.number({ message: '시간당 횟수는 숫자로 적어 주세요' }).int('시간당 횟수는 정수로 적어 주세요').min(1, '시간당 횟수는 1 이상으로 해 주세요').max(60, '시간당 횟수는 60 이하로 해 주세요'),
    features: z.object({ guide_qa: z.boolean(), admin_write: z.boolean(), translate: z.boolean().optional() })
  }))
  if (!validBaseUrl(body.baseUrl)) {
    throw createError({ statusCode: 400, statusMessage: 'https:// 로 시작하는 외부 주소만 쓸 수 있어요 (내부 주소·IP 주소는 안 돼요)' })
  }
  const config = normalizeAiConfig({ ...body, baseUrl: validBaseUrl(body.baseUrl) })
  await saveAiConfig(useDB(event), config)
  return { config }
})
