// /images/** 사진을 Cloudflare R2(PHOTOS)에서 읽어 내려줍니다.
// 사진은 Worker 번들 한도(무료 3MB)를 피하려고 R2에 두고, 원본은 photos/images/ 에 보관합니다.
import { cfEnv } from '../../utils/db'

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  svg: 'image/svg+xml'
}

export default defineEventHandler(async (event) => {
  // 사진 주소는 읽기 전용이에요. GET 과 HEAD(링크 미리보기 확인용)만 받습니다.
  if (event.method !== 'GET' && event.method !== 'HEAD') {
    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  }
  const raw = getRouterParam(event, 'path') || ''
  // 경로 이탈(.., 빈 칸, 역슬래시)을 막고, 사진 확장자만 허용합니다.
  if (!/^[A-Za-z0-9._\-/]+$/.test(raw) || raw.includes('..') || raw.startsWith('/')) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }
  const ext = raw.split('.').pop()?.toLowerCase() || ''
  const type = TYPES[ext]
  if (!type) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  const key = `images/${raw}`

  let body: BodyInit | null = null
  let etag = ''
  const bucket = cfEnv(event).PHOTOS
  if (bucket) {
    const obj = await bucket.get(key)
    if (!obj) throw createError({ statusCode: 404, statusMessage: 'Not Found' })
    body = obj.body as unknown as BodyInit
    etag = obj.httpEtag
  } else if (import.meta.dev) {
    // 개발 서버(nuxt dev)에서는 R2가 없어서 저장소 안의 원본을 읽습니다.
    const { readFile } = await import('node:fs/promises')
    const { join } = await import('node:path')
    try {
      body = (await readFile(join(process.cwd(), 'photos', key))) as unknown as BodyInit
    } catch {
      throw createError({ statusCode: 404, statusMessage: 'Not Found' })
    }
  } else {
    throw createError({ statusCode: 503, statusMessage: '사진 저장소가 연결되지 않았습니다' })
  }

  if (etag && getRequestHeader(event, 'if-none-match') === etag) {
    setResponseStatus(event, 304)
    return null
  }
  setResponseHeaders(event, {
    'content-type': type,
    // 사진은 자주 바뀌지 않아 하루 동안 브라우저·CDN에 보관합니다.
    'cache-control': 'public, max-age=86400, s-maxage=86400',
    ...(etag ? { etag } : {})
  })
  return body
})
