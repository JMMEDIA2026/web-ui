// 관리자: 저장해 둔 구글 사진을 모두 지웁니다(되돌리기). 업체는 그대로 두고, 사진을 다시 받을 수 있게 표시도 초기화해요.
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  assertSameOrigin(event)
  const db = useDB(event)
  const before = (await db.prepare('SELECT COUNT(*) AS n FROM google_photos').first<{ n: number }>())?.n ?? 0
  await db.prepare('DELETE FROM google_photos').run()
  await db.prepare("UPDATE google_places SET photos_at = ''").run()
  return { ok: true, deleted: before }
})
