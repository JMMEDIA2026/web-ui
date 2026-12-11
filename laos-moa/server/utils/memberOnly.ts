import type { H3Event } from 'h3'
import { LOCKED_CATEGORIES, MEMBERS_CATEGORY } from './constants'
import { isAdminRequest } from './community'

// "회원전용" 분야를 볼 수 있는 사람: 로그인한 회원(탈퇴한 회원의 쿠키는 제외) 또는 관리자.
export async function hasMemberAccess(event: H3Event): Promise<boolean> {
  if (await readMember(event)) return true
  return await isAdminRequest(event)
}

export async function requireMemberAccess(event: H3Event): Promise<void> {
  if (await hasMemberAccess(event)) return
  throw createError({ statusCode: 401, statusMessage: '회원 전용이에요. 로그인하거나 회원가입해 주세요' })
}

const LOCKED_SQL = LOCKED_CATEGORIES.map(c => `'${c}'`).join(', ')

/** 회원 전용 정보가 있는 분류인지 (회원전용·KTV) */
export const isLockedCategory = (category: string | null | undefined): boolean =>
  !!category && (LOCKED_CATEGORIES as readonly string[]).includes(category)

// 외부 API·비회원용 목록 SQL 에서 회원 전용 분야(회원전용, KTV)를 통째로 빼는 조건 (businesses 표에 붙인 별칭을 넘겨 주세요)
export const notMembersOnlySql = (alias = 'b') => `${alias}.category NOT IN (${LOCKED_SQL})`

// 사이트 화면용: 회원전용 분류만 숨기고, KTV는 목록에 남겨 사진·이름만 보여 줍니다. (정보는 서버에서 가려서 보냅니다)
export const notMembersCategorySql = (alias = 'b') => `${alias}.category <> '${MEMBERS_CATEGORY}'`

// 회원 전용 업체(회원전용·KTV)에 달린 글을 빼는 조건 (community_posts 표의 별칭 p)
export const postNotMembersOnlySql = `NOT EXISTS (SELECT 1 FROM businesses mb WHERE mb.id = p.business_id AND mb.category IN (${LOCKED_SQL}))`
