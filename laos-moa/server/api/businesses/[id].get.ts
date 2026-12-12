import { hasMemberAccess, notMembersCategorySql } from '../../utils/memberOnly'
import { approvedGoogleBusiness, attachGoogleLinks } from '../../utils/googleBusiness'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id') ?? ''
  const isMember = await hasMemberAccess(event)

  // 구글에서 가져온 업체(g-로 시작)는 별도 표에서 찾습니다.
  if (id.startsWith('g-')) {
    const g = await approvedGoogleBusiness(useDB(event), id)
    if (!g || !isShownCategory(g.category)) {
      throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
    }
    setHeader(event, 'Cache-Control', 'private, no-store')
    return g
  }

  const row = await useDB(event)
    .prepare(
      `SELECT ${BUSINESS_SELECT}
       FROM businesses b
       LEFT JOIN partners p ON p.id = b.partner_id AND p.active = 1
       WHERE b.id = ? AND b.active = 1 AND ${notMembersCategorySql('b')}`
    )
    .bind(id)
    .first()

  const business = row ? toPublicBusiness(row) : null
  if (!business || !isShownCategory(business.category)) {
    throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요' })
  }
  await attachGoogleLinks(useDB(event), [business])
  setHeader(event, 'Cache-Control', 'private, no-store')
  return forViewer(business, isMember)
})
