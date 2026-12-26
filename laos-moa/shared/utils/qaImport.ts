// 질문·답변 일괄 등록: 붙여 넣은 글을 질문 목록으로 읽어 냅니다.
// 서버가 읽고 검사하고, 관리자 화면은 그 결과만 보여 줍니다.
//
// 쓰는 방법
//   Q: 질문 제목
//   질문 내용 (여러 줄 가능, 비워 두면 제목을 내용으로 씁니다)
//   A: 첫 번째 답변 (여러 줄 가능)
//   A: 두 번째 답변
//   ---
//   Q: 다음 질문 ...
// 질문은 줄 하나가 `---` 인 곳에서 나뉩니다. 줄 맨 앞의 `Q:`, `A:`(또는 `질문:`, `답변:`)는 구분 표시로 읽습니다.

export const QA_MAX_ITEMS = 30
export const QA_MAX_ANSWERS = 10
export const QA_TITLE_MIN = 2
export const QA_TITLE_MAX = 80
export const QA_BODY_MIN = 5
export const QA_BODY_MAX = 3000
export const QA_ANSWER_MAX = 500

export interface QaItem {
  /** 붙여 넣은 글에서 몇 번째 질문인지 (1부터) */
  index: number
  title: string
  body: string
  /** 내용을 비워 둬서 제목을 내용으로 쓴 경우 */
  bodyFromTitle: boolean
  answers: string[]
}

export interface QaParseResult {
  items: QaItem[]
  errors: string[]
}

const Q_RE = /^\s*(?:Q|질문)\s*[:：]\s*(.*)$/i
const A_RE = /^\s*(?:A|답변)\s*[:：]\s*(.*)$/i
const SPLIT_RE = /^\s*-{3,}\s*$/

// 줄들을 합쳐 앞뒤 공백을 지우고, 빈 줄이 여러 개 이어지면 하나로 줄입니다.
const join = (lines: string[]) => lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()

export function parseQaText(text: string): QaParseResult {
  const items: QaItem[] = []
  const errors: string[] = []

  // 1) `---` 줄로 질문을 나눕니다.
  const blocks: string[][] = [[]]
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    if (SPLIT_RE.test(line)) blocks.push([])
    else blocks[blocks.length - 1]!.push(line)
  }
  const filled = blocks.filter(b => b.some(l => l.trim()))

  if (filled.length > QA_MAX_ITEMS) {
    errors.push(`한 번에 ${QA_MAX_ITEMS}개까지 등록할 수 있어요. (지금 ${filled.length}개)`)
  }

  // 2) 질문마다 제목, 내용, 답변으로 나눕니다.
  filled.forEach((lines, i) => {
    const n = i + 1
    const start = lines.findIndex(l => l.trim())
    const first = Q_RE.exec(lines[start] ?? '')
    if (!first) {
      errors.push(`${n}번째 질문: 첫 줄이 "Q: 질문 제목" 모양이어야 해요.`)
      return
    }

    const title = (first[1] ?? '').trim()
    const bodyLines: string[] = []
    const answerLines: string[][] = []
    let target = bodyLines
    for (const line of lines.slice(start + 1)) {
      const a = A_RE.exec(line)
      if (a) {
        target = [a[1] ?? '']
        answerLines.push(target)
      } else {
        target.push(line)
      }
    }

    let body = join(bodyLines)
    const answers = answerLines.map(join)

    const problems: string[] = []
    if (title.length < QA_TITLE_MIN) problems.push(`제목은 ${QA_TITLE_MIN}자 이상이어야 해요.`)
    if (title.length > QA_TITLE_MAX) problems.push(`제목은 ${QA_TITLE_MAX}자까지예요. (지금 ${title.length}자)`)

    const bodyFromTitle = !body
    if (bodyFromTitle) body = title
    if (body.length < QA_BODY_MIN) problems.push(`내용이 너무 짧아요. 내용을 ${QA_BODY_MIN}자 이상 적어 주세요.`)
    if (body.length > QA_BODY_MAX) problems.push(`내용은 ${QA_BODY_MAX}자까지예요. (지금 ${body.length}자)`)

    if (answers.length > QA_MAX_ANSWERS) problems.push(`답변은 ${QA_MAX_ANSWERS}개까지예요. (지금 ${answers.length}개)`)
    answers.forEach((a, j) => {
      if (!a) problems.push(`${j + 1}번째 답변이 비어 있어요.`)
      else if (a.length > QA_ANSWER_MAX) problems.push(`${j + 1}번째 답변은 ${QA_ANSWER_MAX}자까지예요. (지금 ${a.length}자)`)
    })

    if (problems.length) {
      for (const p of problems) errors.push(`${n}번째 질문${title ? ` "${title.slice(0, 20)}"` : ''}: ${p}`)
      return
    }
    items.push({ index: n, title, body, bodyFromTitle, answers })
  })

  return { items, errors }
}
