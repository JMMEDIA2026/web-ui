import { z } from 'zod'

// 관리자: 구글·OSM 업체 여러 곳을 한 번에 공개·숨김·대기·필수 검토·삭제
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const body = await parseBody(event, z.object({
    ids: z.array(z.string().regex(/^g-[a-z0-9]{8,32}$/, '업체 ID가 올바르지 않아요')).min(1, '업체를 골라 주세요').max(90, '한 번에 90곳까지 처리할 수 있어요'),
    action: z.enum(['approve', 'hide', 'pending', 'review', 'delete'], { message: '처리 방법을 골라 주세요' })
  }))
  const db = useDB(event)
  const marks = body.ids.map(() => '?').join(',')
  if (body.action === 'delete') {
    await db.prepare(`DELETE FROM google_photos WHERE place_id IN (${marks})`).bind(...body.ids).run().catch(() => {})
    await db.prepare(`DELETE FROM google_places WHERE id IN (${marks})`).bind(...body.ids).run()
  } else {
    const status = body.action === 'approve' ? 'approved' : body.action === 'hide' ? 'hidden' : body.action === 'review' ? 'review' : 'pending'
    await db.prepare(`UPDATE google_places SET status = ?, updated_at = ? WHERE id IN (${marks})`).bind(status, nowIso(), ...body.ids).run()
  }
  return { ok: true, count: body.ids.length }
})
