# 라자 운영 메모 (백업·복구·비밀 값)

## 1. 데이터 백업과 복구

운영 DB(D1 `laos-moa`)에는 회원, 예약, 문의, 업체, 글이 들어 있습니다.

### 자동 복구: D1 Time Travel (켜져 있음)
- Cloudflare D1은 **특정 시점으로 되돌리는 기능(Time Travel)** 을 자동으로 제공합니다. 별도 설정이 필요 없고, 2026-11-28에 `wrangler d1 time-travel info laos-moa`로 동작을 확인했습니다.
- 보관 기간은 Cloudflare 요금제에 따라 다릅니다(무료 7일, 유료 30일로 안내됨). 사용 중인 플랜의 기간은 Cloudflare 문서에서 확인하세요.
- 현재 시점 확인: `npx wrangler d1 time-travel info laos-moa`
- 특정 시각으로 복구:
  ```bash
  npx wrangler d1 time-travel restore laos-moa --timestamp=2026-11-28T03:00:00Z
  ```
  (또는 `--bookmark=<info로 확인한 값>`)
- ⚠️ **복구하면 그 시각 이후에 가입·예약된 데이터가 사라집니다.** 복구 직전에 아래 수동 내보내기를 먼저 해 두세요. 복구도 되돌릴 수 있게 "복구 전 북마크"가 출력되니 꼭 적어 두세요.
- 한계: DB 자체를 삭제하면 Time Travel도 함께 사라집니다. DB 삭제는 하지 마세요.

### 수동 백업: 파일로 내보내기
```bash
npx wrangler d1 export laos-moa --remote --output=laos-moa-backup.sql
```
- 파일에 **회원 이메일·실명·휴대폰이 그대로 들어 있습니다.** 저장소(git)에 올리지 말고, 암호를 건 폴더나 안전한 저장소에만 두세요.
- 큰 이미지(base64)도 들어 있어 파일이 커질 수 있습니다.
- 정기 자동 백업(예: 매주 R2에 저장)은 아직 없습니다. 필요하면 Cloudflare R2 사용 설정이 먼저 필요합니다.

## 2. Worker 비밀 값 (본인 터미널에서만 입력, 채팅·문서·코드에 쓰지 않기)
| 이름 | 용도 | 없으면 |
|------|------|--------|
| `SESSION_SECRET` | 로그인 쿠키·회원 토큰 서명 | 로그인 불가(503) |
| `INQUIRY_WEBHOOK_URL` | 문의·예약·키 변경 Slack 알림 | 알림이 로그에만 남음 |
| `MAIL_API_KEY`, `MAIL_FROM` | 이메일 발송(비밀번호 찾기, 예약 상태 안내) — Resend | 비밀번호 찾기 링크가 숨겨지고, 예약 안내 메일은 보내지 않음 |

등록: `npx wrangler secret put 이름 --name laos-moa`

## 3. 새 버전 배포 전 점검
1. `docs/PROJECT.md`의 규칙 확인(운영 배포는 요청받았을 때만)
2. DB 변경(`db/migrations`)이 있으면 **배포 전에** 운영 DB에 먼저 적용(추가만 하는 변경인지 확인)
3. 배포 후 홈·업체·가이드·로그인 화면과 외부 API(키 없이 401)가 열리는지 확인

## 4. 사진 저장소 (Cloudflare R2)

가이드·업종·홈 타일 사진(`/images/**`)은 Worker 번들 한도(무료 3MB)를 피하려고 R2 버킷 `laja-photos`에서 내려받아요.

- 원본은 저장소의 `photos/images/` 에 있어요. 사진을 추가·교체하면 R2에도 올려야 반영돼요.
- 올리기: `CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... ./scripts/upload-photos.sh` (로컬 확인용은 `--local`)
- Worker가 `PHOTOS` 바인딩(R2)에서 읽어 `/images/**` 로 응답해요(`server/routes/images/[...path].get.ts`). 주소는 그대로예요.
- 이모지·아이콘·로고는 `public/` 에 두고 번들에 포함해요(작아서 R2가 필요 없어요).
- 새 사진은 R2에 먼저 올린 뒤 배포하세요. 올리지 않고 배포하면 사진이 404로 보여요.

## 5. AI 기능 (관리자 > AI)

가이드의 "AI에게 물어보기", 커뮤니티 글의 "번역해서 보기"(영어·라오어), 관리자 글쓰기 도우미(업체 등록 화면의 "AI로 소개글 초안"도 이 도우미를 써요)는 OpenAI 호환 외부 AI(`POST {주소}/chat/completions`)를 불러요.

- 설정(켜기/끄기, 주소, 모델, 시간 제한, 하루·1명당 한도)은 관리자 화면 `/admin/ai` 에서 바꿔요. 값은 `settings` 테이블의 `ai_config` 키(JSON)에 저장돼요. 저장된 값이 없으면 `server/utils/ai.ts` 의 `DEFAULT_AI_CONFIG` 를 써요.
- 질문·답변 내용은 저장하지 않아요. 호출 결과(기능·모델·성공 여부·응답 시간·글자 수)만 `ai_logs` 에 30일 보관해요. 테이블은 `db/migrations/010-ai-logs.sql` 이에요(**배포 전에 운영 DB에 먼저 적용**).
- 외부 서비스로 질문이 나가요. 방문자 질문은 이메일·전화번호처럼 보이는 글자를 가린 뒤 보내고, 가이드 화면과 개인정보 안내에 그 사실을 적어 뒀어요. 가이드 자료는 서버가 `slug` 로 직접 만들어 붙여요(방문자가 자료를 바꿀 수 없어요).
- 방문자 한도: 1명(IP)당 시간당 `perIpHourly`회(기본 8), 전체 24시간 `dailyLimit`회(기본 300). 넘으면 안내 문구와 함께 429로 답해요.
- 서비스가 느리거나 멈추면 `/admin/ai` 에서 "AI 기능 전체"를 끄세요. 가이드의 AI 카드가 바로 사라져요.
- 더 안정적인 공식 API(예: Anthropic, OpenAI)로 바꾸려면 OpenAI 호환 주소를 쓰는 서비스를 고르고 주소·모델만 바꾸면 돼요. 키가 필요한 서비스는 헤더 지원을 추가해야 하고, 키는 Worker 비밀 값으로만 저장하세요.
