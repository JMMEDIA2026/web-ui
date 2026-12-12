// 협력업체: 내 계정에 연결된 업체 목록(정보·사진). 다른 업체는 보이지 않아요.
export default defineEventHandler(async (event) => {
  const partner = await requirePartner(event)
  const { results } = await useDB(event)
    .prepare(
      `SELECT b.id, b.name, b.category, b.area, b.address, b.description, b.hours, b.contact, b.map_url, b.active,
              (SELECT group_concat(id) FROM (SELECT id FROM business_photos WHERE business_id = b.id ORDER BY is_cover DESC, sort_order, created_at)) AS photo_ids
       FROM businesses b WHERE b.partner_id = ? ORDER BY b.created_at`
    )
    .bind(partner.id)
    .all()
  return results
})
