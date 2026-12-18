import { z } from 'zod'
import { runAi, scrubPii } from '../../../utils/ai'

const KINDS = {
  polish: '아래 글을 뜻은 그대로 두고 자연스럽고 정중한 한국어로 다듬어 주세요. 새로운 사실(가격, 시간, 연락처, 약속)은 절대 추가하지 마세요.',
  intro: '아래 메모만 근거로 한인 업체 소개 문구(80~150자, 2~3문장)를 써 주세요. 메모에 없는 가격·시간·연락처·효과·과장 표현은 쓰지 마세요.',
  reply: '아래 문의 내용에 대한 정중한 답장 초안을 써 주세요. 확정되지 않은 가격·일정·약속은 쓰지 말고, 확인 후 안내하겠다는 식으로 쓰세요. 첫인사와 끝인사를 넣으세요.',
  notice: '아래 내용을 바탕으로 사이트 공지 문구를 짧고 분명하게 써 주세요. 없는 내용은 추가하지 마세요.'
} as const

// 관리자 전용 글쓰기 도우미. 결과는 "초안"이라 관리자가 확인하고 고쳐서 써야 해요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { kind, text } = await parseBody(event, z.object({
    kind: z.enum(['polish', 'intro', 'reply', 'notice'], { message: '글 종류를 골라 주세요' }),
    text: z.string().trim().min(2, '내용을 두 글자 이상 적어 주세요').max(2000, '내용은 2000자 이내로 적어 주세요')
  }))
  const { text: draft, ms } = await runAi(event, 'admin_write', [
    { role: 'system', content: `당신은 라오스 한인 사이트 '라자'의 운영 글쓰기 도우미예요. 한국어 해요체가 아닌 정중한 합니다체로 쓰고, 마크다운 기호는 쓰지 마세요.\n${KINDS[kind]}` },
    { role: 'user', content: scrubPii(text) }
  ])
  return { draft, ms }
})
