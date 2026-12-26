import { z } from 'zod'
import { GOOGLE_CATEGORIES } from '../../../../utils/google'
import { isLinkableCategory } from '../../../../utils/googleBusiness'

// 관리자: 구글 업체 한 곳의 공개 상태·분류·이름·지역 바꾸기
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  const body = await parseBody(event, z.object({
    status: z.enum(['pending', 'review', 'approved', 'hidden']).optional(),
    category: z.enum(GOOGLE_CATEGORIES, { message: '분류를 골라 주세요' }).optional(),
    name: z.string().trim().min(1, '이름을 적어 주세요').max(120, '이름이 너무 길어요').optional(),
    area: z.string().trim().max(60, '지역 이름이 너무 길어요').optional(),
    // 연결할 우리 업체의 ID. 빈 문자열이면 연결을 풉니다.
    businessId: z.string().trim().max(60, '업체 ID가 너무 길어요').optional()
  }))
  const db = useDB(event)
  if (!(await db.prepare('SELECT id FROM google_places WHERE id = ?').bind(id).first())) {
    throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
  }
  // 우리 업체와 연결: 존재하는 일반 업체만, 한 업체에는 구글 업체 한 곳만 연결할 수 있어요.
  if (body.businessId) {
    const biz = await db.prepare('SELECT id, category FROM businesses WHERE id = ?').bind(body.businessId).first<{ id: string, category: string }>()
    if (!biz) throw createError({ statusCode: 404, statusMessage: '연결할 업체를 찾을 수 없어요' })
    if (!isLinkableCategory(biz.category)) {
      throw createError({ statusCode: 400, statusMessage: '회원전용·KTV 업체에는 구글 정보를 연결할 수 없어요' })
    }
    const other = await db.prepare('SELECT name FROM google_places WHERE business_id = ? AND id != ?').bind(body.businessId, id).first<{ name: string }>()
    if (other) throw createError({ statusCode: 400, statusMessage: `이 업체에는 이미 구글 업체 "${other.name}"이(가) 연결돼 있어요. 먼저 그쪽 연결을 풀어 주세요` })
  }
  const sets: string[] = []
  const vals: unknown[] = []
  for (const [col, v] of [['status', body.status], ['category', body.category], ['name', body.name], ['area', body.area], ['business_id', body.businessId]] as const) {
    if (v !== undefined) { sets.push(`${col} = ?`); vals.push(v) }
  }
  if (!sets.length) throw createError({ statusCode: 400, statusMessage: '바꿀 내용이 없어요' })
  sets.push('updated_at = ?'); vals.push(nowIso())
  await db.prepare(`UPDATE google_places SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, id).run()
  return { ok: true }
})
