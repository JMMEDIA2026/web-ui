import { z } from 'zod'
import { isValidContactString } from '../../../../shared/utils/contact'

// 협력업체: 내 업체의 소개·영업시간·주소·연락처·지도 주소 고치기.
// 이름·분류·공개 여부·좌표·광고 표시는 운영자만 바꿀 수 있어요.
const schema = z.object({
  description: z.string().trim().max(500, '소개는 500자 이내로 적어 주세요').optional(),
  hours: z.string().trim().max(200, '영업시간은 200자 이내로 적어 주세요').optional(),
  address: z.string().trim().max(200, '주소는 200자 이내로 적어 주세요').optional(),
  contact: z.string().trim().max(900).refine(isValidContactString, '연락처 형식을 확인해 주세요').optional(),
  mapUrl: z.string().trim().max(500).refine(v => v === '' || /^https:\/\//.test(v), '지도 주소는 https:// 로 시작해야 해요').optional()
})

export default defineEventHandler(async (event) => {
  const partner = await requirePartner(event)
  const id = getRouterParam(event, 'id') ?? ''
  const body = await parseBody(event, schema)
  const db = useDB(event)

  // 내 계정에 연결된 업체만 고칠 수 있어요.
  if (!(await db.prepare('SELECT id FROM businesses WHERE id = ? AND partner_id = ?').bind(id, partner.id).first())) {
    throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
  }
  const sets: string[] = []
  const vals: unknown[] = []
  for (const [col, v] of [['description', body.description], ['hours', body.hours], ['address', body.address], ['contact', body.contact], ['map_url', body.mapUrl]] as const) {
    if (v !== undefined) { sets.push(`${col} = ?`); vals.push(v) }
  }
  if (!sets.length) throw createError({ statusCode: 400, statusMessage: '바꿀 내용이 없어요' })
  sets.push('updated_at = ?'); vals.push(nowIso())
  await db.prepare(`UPDATE businesses SET ${sets.join(', ')} WHERE id = ? AND partner_id = ?`).bind(...vals, id, partner.id).run()
  return { ok: true }
})
