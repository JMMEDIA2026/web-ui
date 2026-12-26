import type { H3Event } from 'h3'

// 이메일 발송. 두 가지 방식을 지원하고, 둘 다 있으면 Cloudflare 방식을 먼저 씁니다.
//  1) Cloudflare Email Service: Worker 에 연결된 EMAIL(send_email) 기능. API 키가 필요 없습니다.
//  2) Resend: Worker 비밀 값 MAIL_API_KEY. (MAIL_API_URL 은 시험용으로만 바꿉니다.)
// 어느 쪽이든 보내는 주소 MAIL_FROM 이 있어야 메일 기능이 켜집니다.
// MAIL_FROM 은 "라자 <noreply@mail.example.com>" 또는 "noreply@mail.example.com" 형식입니다.
const DEFAULT_SENDER_NAME = '라자'

export function parseSender(raw: string): { email: string, name: string } | null {
  const text = raw.trim()
  const withName = /^(.*?)\s*<([^<>\s]+@[^<>\s]+)>$/.exec(text)
  const email = (withName ? withName[2] : text) || ''
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return null
  const name = (withName?.[1] || '').replace(/^["']|["']$/g, '').trim() || DEFAULT_SENDER_NAME
  return { email, name }
}

export function mailConfigured(event: H3Event): boolean {
  const env = cfEnv(event)
  if (!env.MAIL_FROM || !parseSender(env.MAIL_FROM)) return false
  return !!(env.EMAIL || env.MAIL_API_KEY)
}

export async function sendMail(event: H3Event, to: string, subject: string, text: string): Promise<boolean> {
  const env = cfEnv(event)
  const sender = env.MAIL_FROM ? parseSender(env.MAIL_FROM) : null
  if (!sender) return false

  if (env.EMAIL) {
    try {
      await env.EMAIL.send({ to, from: { email: sender.email, name: sender.name }, subject, text })
      return true
    } catch (error) {
      // 코드(E_SENDER_DOMAIN_NOT_AVAILABLE 등)만 남기고 받는 사람 주소는 기록하지 않습니다.
      console.error('[mail] Cloudflare 발송 실패', (error as { code?: string })?.code || (error as Error)?.message)
      if (!env.MAIL_API_KEY) return false
    }
  }

  if (!env.MAIL_API_KEY) return false
  try {
    const res = await fetch(env.MAIL_API_URL || 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${env.MAIL_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, text })
    })
    if (!res.ok) console.error('[mail] 발송 실패', res.status)
    return res.ok
  } catch (error) {
    console.error('[mail] 발송 오류', error)
    return false
  }
}
