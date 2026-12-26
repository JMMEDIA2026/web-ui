import { z } from 'zod'
import { parseQaText } from '../../../../shared/utils/qaImport'

// 질문·답변 일괄 등록 (관리자 전용)
// - dryRun 이 true 면 아무것도 저장하지 않고 "이렇게 등록될 거예요" 미리보기만 돌려줍니다.
// - 글은 운영진(관리자 등급 회원) 이름으로 올라가고, 화면에도 "운영진" 표시가 붙습니다.
// - 오류가 하나라도 있으면 아무것도 등록하지 않습니다. 이미 있는 제목은 건너뜁니다.
const schema = z.object({
  text: z.string().max(200_000, '글이 너무 길어요'),
  dryRun: z.boolean().default(true)
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { text, dryRun } = await parseBody(event, schema)

  const { items, errors } = parseQaText(text)
  if (!items.length && !errors.length) {
    return { ok: false, dryRun, errors: ['등록할 질문이 없어요. "Q:" 로 시작하는 질문을 붙여 넣어 주세요.'], items: [], created: [], willCreate: 0, skipped: 0 }
  }

  const db = useDB(event)

  // 이미 같은 제목의 질문이 있으면 건너뜁니다. (같은 글을 두 번 눌러도 중복되지 않게)
  const existing = new Set<string>()
  if (items.length) {
    const marks = items.map(() => '?').join(',')
    const { results } = await db
      .prepare(`SELECT title FROM community_posts WHERE board = 'qna' AND title IN (${marks})`)
      .bind(...items.map(i => i.title))
      .all<{ title: string }>()
    for (const r of results) existing.add(r.title)
  }
  const seen = new Set<string>()
  const preview = items.map((it) => {
    const duplicate = existing.has(it.title) || seen.has(it.title)
    seen.add(it.title)
    return {
      index: it.index,
      title: it.title,
      excerpt: it.body.replace(/\s+/g, ' ').slice(0, 80),
      bodyFromTitle: it.bodyFromTitle,
      answerCount: it.answers.length,
      duplicate
    }
  })
  const todo = items.filter((_, i) => !preview[i]!.duplicate)
  const skipped = preview.length - todo.length

  if (errors.length) {
    return { ok: false, dryRun, errors, items: preview, created: [], willCreate: 0, skipped }
  }
  if (dryRun) {
    return { ok: true, dryRun: true, errors: [], items: preview, created: [], willCreate: todo.length, skipped }
  }

  // 글쓴이: 지금 로그인한 관리자 회원, 없으면(비밀번호로 들어온 경우) 가장 먼저 만든 관리자 회원
  let authorId = await readMemberId(event)
  if (authorId) {
    const m = await db.prepare('SELECT role FROM members WHERE id = ?').bind(authorId).first<{ role: string }>()
    if (m?.role !== 'admin') authorId = null
  }
  if (!authorId) {
    const m = await db.prepare("SELECT id FROM members WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1").first<{ id: string }>()
    authorId = m?.id ?? null
  }
  if (!authorId) {
    return { ok: false, dryRun: false, errors: ['글쓴이로 쓸 운영진(관리자 등급) 회원이 없어요. 먼저 관리자 회원을 만들어 주세요.'], items: preview, created: [], willCreate: 0, skipped }
  }

  // 첫 질문이 목록 맨 위에 오도록 시각을 1초씩 늦춰 줍니다. 질문마다 한 묶음으로 저장해서, 중간에 실패해도 반쪽 질문이 남지 않습니다.
  const base = Date.now()
  const created: { id: string, title: string, answers: number }[] = []
  for (const [k, it] of todo.entries()) {
    const postAt = base - k * 1000
    const id = `P${randomCode(8)}`
    const stmts = [
      db.prepare('INSERT INTO community_posts (id, board, title, body, member_id, comment_count, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(id, 'qna', it.title, it.body, authorId, it.answers.length, new Date(postAt).toISOString()),
      ...it.answers.map((a, j) =>
        db.prepare('INSERT INTO community_comments (id, post_id, member_id, body, created_at) VALUES (?, ?, ?, ?, ?)')
          .bind(`C${randomCode(8)}`, id, authorId, a, new Date(postAt + j + 1).toISOString()))
    ]
    await db.batch(stmts)
    created.push({ id, title: it.title, answers: it.answers.length })
  }
  return { ok: true, dryRun: false, errors: [], items: preview, created, willCreate: 0, skipped }
})
