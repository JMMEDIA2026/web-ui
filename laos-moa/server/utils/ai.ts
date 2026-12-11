import type { H3Event } from 'h3'
import type { Guide } from '../../app/data/guides'
import type { D1Database } from './db'

// 외부 AI(OpenAI 호환 Chat Completions)를 부르는 공용 모듈입니다.
// - 설정은 settings 테이블의 'ai_config' 키(JSON)에 저장하고 관리자 화면(/admin/ai)에서 바꿉니다.
// - 질문·답변 내용은 저장하지 않고, 호출 결과만 ai_logs 에 남깁니다.

export const AI_FEATURES = ['guide_qa', 'admin_write', 'translate'] as const
export type AiFeature = (typeof AI_FEATURES)[number]
export const AI_FEATURE_LABELS: Record<AiFeature | 'test', string> = {
  guide_qa: '가이드 AI 질문(방문자)',
  admin_write: '글쓰기 도우미(관리자)',
  translate: '커뮤니티 번역(방문자)',
  test: '연결 시험'
}

export interface AiConfig {
  /** 전체 켜기/끄기 */
  enabled: boolean
  /** OpenAI 호환 주소. 뒤에 /chat/completions, /models 를 붙여 부릅니다. */
  baseUrl: string
  model: string
  timeoutSec: number
  /** 하루(24시간) 전체 호출 상한. 0이면 제한 없음 */
  dailyLimit: number
  /** 방문자 1명(IP)당 1시간에 물을 수 있는 횟수 */
  perIpHourly: number
  features: Record<AiFeature, boolean>
}

export const DEFAULT_AI_CONFIG: AiConfig = {
  enabled: true,
  baseUrl: 'https://na-api-nue-api-e7bfd3f4.koyeb.app/api',
  model: 'auto',
  timeoutSec: 45,
  dailyLimit: 300,
  perIpHourly: 8,
  features: { guide_qa: true, admin_write: true, translate: true }
}

const CONFIG_KEY = 'ai_config'

/** https 주소만 허용하고 내부망·IP 주소는 막습니다. 통과하면 끝의 /를 뺀 주소를 돌려줍니다. */
export function validBaseUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim())
    if (u.protocol !== 'https:' || u.username || u.password || u.search || u.hash) return null
    const h = u.hostname.toLowerCase()
    if (h === 'localhost' || h.endsWith('.local') || h.endsWith('.internal') || h.includes(':') || /^[\d.]+$/.test(h) || !h.includes('.')) return null
    return `${u.origin}${u.pathname.replace(/\/+$/, '')}`
  } catch {
    return null
  }
}

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = Number(n)
  return Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback
}

export function normalizeAiConfig(raw: unknown): AiConfig {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof AiConfig, unknown>>
  const f = (r.features && typeof r.features === 'object' ? r.features : {}) as Record<string, unknown>
  const model = typeof r.model === 'string' && /^[\w.\-:/ ]{1,80}$/.test(r.model.trim()) ? r.model.trim() : DEFAULT_AI_CONFIG.model
  return {
    enabled: typeof r.enabled === 'boolean' ? r.enabled : DEFAULT_AI_CONFIG.enabled,
    baseUrl: (typeof r.baseUrl === 'string' && validBaseUrl(r.baseUrl)) || DEFAULT_AI_CONFIG.baseUrl,
    model,
    timeoutSec: clamp(r.timeoutSec, 5, 90, DEFAULT_AI_CONFIG.timeoutSec),
    dailyLimit: clamp(r.dailyLimit, 0, 5000, DEFAULT_AI_CONFIG.dailyLimit),
    perIpHourly: clamp(r.perIpHourly, 1, 60, DEFAULT_AI_CONFIG.perIpHourly),
    features: {
      guide_qa: typeof f.guide_qa === 'boolean' ? f.guide_qa : DEFAULT_AI_CONFIG.features.guide_qa,
      admin_write: typeof f.admin_write === 'boolean' ? f.admin_write : DEFAULT_AI_CONFIG.features.admin_write,
      translate: typeof f.translate === 'boolean' ? f.translate : DEFAULT_AI_CONFIG.features.translate
    }
  }
}

export async function loadAiConfig(db: D1Database): Promise<AiConfig> {
  try {
    const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(CONFIG_KEY).first<{ value: string }>()
    return normalizeAiConfig(row ? JSON.parse(row.value) : {})
  } catch {
    return normalizeAiConfig({})
  }
}

export async function saveAiConfig(db: D1Database, config: AiConfig): Promise<void> {
  await db
    .prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(CONFIG_KEY, JSON.stringify(config))
    .run()
}

// --- 호출 ---
export interface ChatMessage { role: 'system' | 'user' | 'assistant', content: string }

export class AiError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutSec: number): Promise<Response> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeoutSec * 1000)
  try {
    return await fetch(url, { ...init, signal: ctrl.signal })
  } catch (e) {
    throw new AiError((e as Error)?.name === 'AbortError' ? 'timeout' : 'network')
  } finally {
    clearTimeout(timer)
  }
}

/** 화면에 글자 그대로 보여 줄 수 있게 마크다운 기호와 제어 문자를 정리합니다. */
export function cleanOutput(text: string, max = 1800): string {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r/g, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[*-]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max)
}

/** 질문에 섞인 이메일·전화번호처럼 보이는 글자를 외부 AI로 보내기 전에 가립니다. */
export function scrubPii(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[이메일]')
    .replace(/\+?\d[\d\s\-().]{7,}\d/g, '[번호]')
}

export async function aiChat(config: AiConfig, messages: ChatMessage[], maxOut = 1800): Promise<string> {
  const res = await fetchWithTimeout(`${config.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: config.model, messages, stream: false })
  }, config.timeoutSec)
  if (!res.ok) throw new AiError(`http_${res.status}`)
  const data = await res.json().catch(() => null) as { choices?: { message?: { content?: unknown } }[] } | null
  const text = data?.choices?.[0]?.message?.content
  if (typeof text !== 'string' || !text.trim()) throw new AiError('empty')
  return cleanOutput(text, maxOut)
}

export interface AiModelInfo { id: string, label: string, available: boolean }

export async function aiModels(config: AiConfig): Promise<AiModelInfo[]> {
  const res = await fetchWithTimeout(`${config.baseUrl}/models`, { headers: { Accept: 'application/json' } }, Math.min(config.timeoutSec, 20))
  if (!res.ok) throw new AiError(`http_${res.status}`)
  const data = await res.json().catch(() => null) as { data?: { id?: unknown, label?: unknown, available?: unknown }[] } | null
  return (data?.data ?? [])
    .filter(m => typeof m.id === 'string')
    .map(m => ({ id: String(m.id), label: typeof m.label === 'string' ? m.label : String(m.id), available: m.available !== false }))
    .slice(0, 50)
}

// --- 기록과 한도 ---
async function logAi(db: D1Database, row: { feature: string, model: string, ok: boolean, ms: number, inChars: number, outChars: number, error?: string }) {
  try {
    await db
      .prepare('INSERT INTO ai_logs (feature, model, ok, ms, in_chars, out_chars, error, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(row.feature, row.model, row.ok ? 1 : 0, row.ms, row.inChars, row.outChars, row.error ?? '', new Date().toISOString())
      .run()
    // 30일 지난 기록은 정리합니다.
    await db.prepare('DELETE FROM ai_logs WHERE created_at < ?').bind(new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()).run()
  } catch {
    // 기록 실패가 사용자 요청을 막지 않게 합니다.
  }
}

export async function logAiTest(db: D1Database, model: string, ok: boolean, ms: number, error?: string) {
  await logAi(db, { feature: 'test', model, ok, ms, inChars: 0, outChars: 0, error })
}

async function callsSince(db: D1Database, sinceIso: string): Promise<number> {
  try {
    const row = await db.prepare("SELECT COUNT(*) AS n FROM ai_logs WHERE created_at >= ? AND feature != 'test'").bind(sinceIso).first<{ n: number }>()
    return row?.n ?? 0
  } catch {
    return 0
  }
}

export async function aiUsage(db: D1Database) {
  const day = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const week = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()
  try {
    const sum = (since: string) => db
      .prepare("SELECT COUNT(*) AS n, COALESCE(SUM(ok), 0) AS ok, COALESCE(AVG(CASE WHEN ok = 1 THEN ms END), 0) AS avg_ms FROM ai_logs WHERE created_at >= ? AND feature != 'test'")
      .bind(since)
      .first<{ n: number, ok: number, avg_ms: number }>()
    const [d, w, recent] = await Promise.all([
      sum(day),
      sum(week),
      db.prepare('SELECT feature, model, ok, ms, error, created_at FROM ai_logs ORDER BY created_at DESC LIMIT 30').all<{ feature: string, model: string, ok: number, ms: number, error: string, created_at: string }>()
    ])
    return {
      day: { calls: d?.n ?? 0, ok: d?.ok ?? 0, avgMs: Math.round(d?.avg_ms ?? 0) },
      week: { calls: w?.n ?? 0, ok: w?.ok ?? 0, avgMs: Math.round(w?.avg_ms ?? 0) },
      recent: recent.results.map(r => ({ ...r, ok: r.ok === 1, label: AI_FEATURE_LABELS[r.feature as AiFeature | 'test'] ?? r.feature }))
    }
  } catch {
    return { day: { calls: 0, ok: 0, avgMs: 0 }, week: { calls: 0, ok: 0, avgMs: 0 }, recent: [] }
  }
}

/** 기능별 한도를 확인하고 AI를 부른 뒤 결과를 기록합니다. 실패하면 상세 원인은 숨기고 친절한 문구로 돌려줍니다. */
export async function runAi(
  event: H3Event,
  feature: AiFeature,
  messages: ChatMessage[],
  opts: { perIp?: { ip: string, kind: string }, maxOut?: number } = {}
): Promise<{ text: string, ms: number }> {
  const db = useDB(event)
  const config = await loadAiConfig(db)
  if (!config.enabled || !config.features[feature]) {
    throw createError({ statusCode: 503, statusMessage: 'AI 기능을 지금은 쉬고 있어요' })
  }

  if (config.dailyLimit > 0 && await callsSince(db, new Date(Date.now() - 24 * 3600 * 1000).toISOString()) >= config.dailyLimit) {
    throw createError({ statusCode: 429, statusMessage: '오늘 AI 질문이 많아서 잠시 쉬고 있어요. 내일 다시 이용해 주세요' })
  }
  if (opts.perIp) {
    if (await rateCount(db, opts.perIp.ip, opts.perIp.kind, 3600 * 1000) >= config.perIpHourly) {
      throw createError({ statusCode: 429, statusMessage: '질문이 너무 많아요. 한 시간 뒤에 다시 시도해 주세요' })
    }
    await rateAdd(db, opts.perIp.ip, opts.perIp.kind)
  }

  const inChars = messages.reduce((n, m) => n + m.content.length, 0)
  const started = Date.now()
  try {
    const text = await aiChat(config, messages, opts.maxOut)
    const ms = Date.now() - started
    await logAi(db, { feature, model: config.model, ok: true, ms, inChars, outChars: text.length })
    return { text, ms }
  } catch (e) {
    const code = e instanceof AiError ? e.code : 'error'
    await logAi(db, { feature, model: config.model, ok: false, ms: Date.now() - started, inChars, outChars: 0, error: code })
    throw createError({ statusCode: 502, statusMessage: '지금은 AI가 답하지 못해요. 잠시 후 다시 시도해 주세요' })
  }
}

/** 가이드 한 편을 AI에게 줄 "자료" 글로 바꿉니다. 방문자가 보내는 글이 아니라 서버가 직접 만듭니다. */
export function guideContext(g: Guide): string {
  const parts = [`제목: ${g.title}`, `요약: ${g.summary}`, `자료 확인일: ${g.checkedOn}`, '한눈에 보기:', ...g.keyPoints.map(k => `- ${k}`)]
  for (const s of g.sections) {
    parts.push(`\n[${s.title}]`)
    for (const t of s.items) parts.push(`- ${t}`)
  }
  for (const grp of g.linkGroups ?? []) {
    parts.push(`\n[${grp.title} 관련 가이드]`)
    for (const l of grp.items) parts.push(`- ${l.label}${l.note ? `: ${l.note}` : ''} (/guides/${l.slug})`)
  }
  parts.push(`\n꼭 알아 둘 점: ${g.warning}`)
  return parts.join('\n').slice(0, 16000)
}
