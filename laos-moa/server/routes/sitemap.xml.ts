import { guides } from '../../app/data/guides'
import { notMembersOnlySql, postNotMembersOnlySql } from '../utils/memberOnly'

// 검색 엔진에 알려 줄 페이지 목록(/sitemap.xml). 구글 서치 콘솔·네이버 서치어드바이저에 이 주소를 제출합니다.
// 넣는 것: 홈·목록 페이지(로그인 없이 열리는 것만), 생활 가이드, 공개 중인 라자 등록 업체, 숨기지 않은 커뮤니티 글
// 빼는 것: 로그인·내 정보·예약·관리자·협력업체 화면, 회원전용·KTV 업체, 숨긴 글, 구글에서 가져온 업체(내용이 얇고 구글 정책상 오래 두기 어려움)
const SITE = 'https://laja.joybox.day'
const MAX_PER_KIND = 5000 // 사이트맵 한 파일의 한도는 50,000개예요. 종류별로 넉넉히 잘라 둡니다.

// 로그인해야 열리는 화면(예: /advertise)은 넣지 않습니다. 이동(302)하는 주소는 검색 등록 보고서에 오류로 나와요.
const STATIC_PAGES = ['/', '/guides', '/businesses', '/community', '/questions', '/exchange']

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
// 2026-11-27T01:02:03.000Z → 2026-11-27 (날짜 형식이 아니면 생략)
const day = (v: string | null | undefined) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : '')

export default defineEventHandler(async (event) => {
  const db = useDB(event)
  const urls: { loc: string, lastmod: string }[] = STATIC_PAGES.map(p => ({ loc: p === '/' ? `${SITE}/` : `${SITE}${p}`, lastmod: '' }))

  for (const g of guides) urls.push({ loc: `${SITE}/guides/${encodeURIComponent(g.slug)}`, lastmod: day(g.checkedOn) })

  const { results: businesses } = await db
    .prepare(`SELECT b.id, b.updated_at FROM businesses b WHERE b.active = 1 AND ${notMembersOnlySql('b')} ORDER BY b.updated_at DESC LIMIT ?`)
    .bind(MAX_PER_KIND)
    .all<{ id: string, updated_at: string }>()
  for (const b of businesses) urls.push({ loc: `${SITE}/businesses/${encodeURIComponent(b.id)}`, lastmod: day(b.updated_at) })

  const { results: posts } = await db
    .prepare(`SELECT p.id, p.created_at FROM community_posts p WHERE p.hidden = 0 AND ${postNotMembersOnlySql} ORDER BY p.created_at DESC LIMIT ?`)
    .bind(MAX_PER_KIND)
    .all<{ id: string, created_at: string }>()
  for (const p of posts) urls.push({ loc: `${SITE}/community/${encodeURIComponent(p.id)}`, lastmod: day(p.created_at) })

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + urls.map(u => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')
    + `\n</urlset>\n`

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=3600, s-maxage=3600')
  return xml
})
