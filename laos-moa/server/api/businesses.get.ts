import { hasMemberAccess, notMembersCategorySql } from '../utils/memberOnly'
import { approvedGoogleBusinesses, attachGoogleLinks } from '../utils/googleBusiness'

// 사이트에 노출 중인 업체 목록. 예약을 받을 수 있는(활성 협력업체와 연결된) 업체는 partner_id가 채워집니다.
// 비회원에게는 KTV 업체의 이름과 사진만 내려 주고, 나머지 정보는 비워서 보냅니다.
export default defineEventHandler(async (event) => {
  const isMember = await hasMemberAccess(event)
  const { results } = await useDB(event)
    .prepare(
      `SELECT ${BUSINESS_SELECT}
       FROM businesses b
       LEFT JOIN partners p ON p.id = b.partner_id AND p.active = 1
       WHERE b.active = 1 AND ${notMembersCategorySql('b')}
       ORDER BY b.sponsored DESC, b.created_at DESC`
    )
    .all()

  // 로그인 상태에 따라 내용이 달라서 어디에도 저장해 두지 않게 합니다.
  setHeader(event, 'Cache-Control', 'private, no-store')
  const shown = results.map(toPublicBusiness).filter(b => isShownCategory(b.category))
  // 구글 업체와 연결된 우리 업체에는 구글 평점·후기 수를 붙입니다.
  await attachGoogleLinks(useDB(event), shown)
  const own = shown.map(b => forViewer(b, isMember))
  // 구글에서 가져와 관리자가 공개로 승인한 업체는 우리 업체 뒤에 붙입니다(예약 불가).
  const google = (await approvedGoogleBusinesses(useDB(event))).filter(b => isShownCategory(b.category))
  return [...own, ...google]
})
