import { z } from 'zod'
import { GOOGLE_CATEGORIES } from '../../../../utils/google'

// 관리자: 구글 업체 한 곳의 공개 상태·분류·이름·지역 바꾸기
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  const body = await parseBody(event, z.object({
    status: z.enum(['pending', 'approved', 'hidden']).optional(),
    category: z.enum(GOOGLE_CATEGORIES, { message: '분류를 골라 주세요' }).optional(),
    name: z.string().trim().min(1, '이름을 적어 주세요').max(120, '이름이 너무 길어요').optional(),
    area: z.string().trim().max(60, '지역 이름이 너무 길어요').optional()
  }))
  const db = useDB(event)
  if (!(await db.prepare('SELECT id FROM google_places WHERE id = ?').bind(id).first())) {
    throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
  }
  const sets: string[] = []
  const vals: unknown[] = []
  for (const [col, v] of [['status', body.status], ['category', body.category], ['name', body.name], ['area', body.area]] as const) {
    if (v !== undefined) { sets.push(`${col} = ?`); vals.push(v) }
  }
  if (!sets.length) throw createError({ statusCode: 400, statusMessage: '바꿀 내용이 없어요' })
  sets.push('updated_at = ?'); vals.push(nowIso())
  await db.prepare(`UPDATE google_places SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run()
  return { ok: true }
})
