import type { H3Event } from 'h3'
import { cfEnv } from './db'

// Overpass(OpenStreetMap 데이터 검색 서버)에 질의를 보내는 모듈입니다. API 키는 필요 없어요.
// 공개 서버는 모두의 공용이라, 한 번에 질의 한 번만 보내고 답이 없으면 다음 서버로 넘어가요.
// 데이터 출처: © OpenStreetMap contributors (ODbL)

export const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass.openstreetmap.fr/api/interpreter'
]

export class OverpassError extends Error {
  constructor(message: string) { super(message) }
}

export interface OverpassResult {
  data: unknown
  /** 답을 준 서버의 주소(호스트) */
  mirror: string
}

const hostOf = (url: string) => { try { return new URL(url).host } catch { return url } }

export async function runOverpass(event: H3Event, query: string): Promise<OverpassResult> {
  const override = (cfEnv(event) as { OVERPASS_BASE?: string }).OVERPASS_BASE
  // 시험용: OVERPASS_BASE 에 주소를 쉼표로 여러 개 적으면 그 서버들에 차례로 연결합니다.
  const mirrors = override ? override.split(',').map(u => u.trim()).filter(Boolean) : OVERPASS_MIRRORS
  const failed: string[] = []
  for (const url of mirrors) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json', 'User-Agent': 'osm-import/1.0' },
        body: `data=${encodeURIComponent(query)}`,
        signal: AbortSignal.timeout(45000)
      })
      if (!res.ok) { failed.push(`${hostOf(url)} (${res.status})`); continue }
      const data = await res.json().catch(() => null) as { elements?: unknown, remark?: unknown } | null
      if (!data || !Array.isArray(data.elements)) { failed.push(`${hostOf(url)} (읽을 수 없는 답)`); continue }
      // 시간이 모자라거나 메모리가 부족하면 200 으로 오면서 remark 에 이유를 적어 줘요. 그 답은 믿지 않고 다음 서버로 넘어갑니다.
      if (typeof data.remark === 'string' && /runtime error/i.test(data.remark)) { failed.push(`${hostOf(url)} (시간 초과)`); continue }
      return { data, mirror: hostOf(url) }
    } catch {
      failed.push(`${hostOf(url)} (연결 실패)`)
    }
  }
  throw new OverpassError(`OpenStreetMap 서버가 답하지 않아요. 잠시 뒤 다시 해 보세요. (${failed.join(', ')})`)
}
