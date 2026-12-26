// 협력업체: 이 사진을 대표(썸네일) 사진으로 지정합니다.
export default defineEventHandler(async (event) => {
  const partner = await requirePartner(event)
  const id = getRouterParam(event, 'id') ?? ''
  const db = useDB(event)

  const photo = await db
    .prepare('SELECT p.business_id FROM business_photos p JOIN businesses b ON b.id = p.business_id WHERE p.id = ? AND b.partner_id = ?')
    .bind(id, partner.id)
    .first<{ business_id: string }>()
  if (!photo) throw createError({ statusCode: 404, statusMessage: '사진을 찾을 수 없어요' })

  await db.prepare('UPDATE business_photos SET is_cover = CASE WHEN id = ? THEN 1 ELSE 0 END WHERE business_id = ?').bind(id, photo.business_id).run()
  await db.prepare('UPDATE businesses SET updated_at = ? WHERE id = ?').bind(nowIso(), photo.business_id).run()
  return { ok: true }
})
