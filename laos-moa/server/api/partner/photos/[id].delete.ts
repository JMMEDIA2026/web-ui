// 협력업체: 내 업체 사진 삭제. 대표 사진을 지우면 남은 사진 중 가장 앞의 사진이 대표가 됩니다.
export default defineEventHandler(async (event) => {
  const partner = await requirePartner(event)
  const id = getRouterParam(event, 'id') ?? ''
  const db = useDB(event)

  // 내 업체의 사진만 지울 수 있도록 업체 소유를 함께 확인합니다.
  const photo = await db
    .prepare('SELECT p.business_id, p.is_cover FROM business_photos p JOIN businesses b ON b.id = p.business_id WHERE p.id = ? AND b.partner_id = ?')
    .bind(id, partner.id)
    .first<{ business_id: string, is_cover: number }>()
  if (!photo) throw createError({ statusCode: 404, statusMessage: '사진을 찾을 수 없어요' })

  await db.prepare('DELETE FROM business_photos WHERE id = ?').bind(id).run()
  if (photo.is_cover) {
    await db
      .prepare(
        `UPDATE business_photos SET is_cover = 1
         WHERE id = (SELECT id FROM business_photos WHERE business_id = ? ORDER BY sort_order, created_at LIMIT 1)`
      )
      .bind(photo.business_id)
      .run()
  }
  await db.prepare('UPDATE businesses SET updated_at = ? WHERE id = ?').bind(nowIso(), photo.business_id).run()
  return { ok: true }
})
