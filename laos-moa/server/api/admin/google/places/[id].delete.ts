// 관리자: 구글 업체 한 곳 지우기 (구글에는 영향 없고, 다시 가져오면 "검토 대기"로 돌아와요)
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const id = getRouterParam(event, 'id') ?? ''
  await useDB(event).prepare('DELETE FROM google_places WHERE id = ?').bind(id).run()
  return { ok: true }
})
