<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: 'AI 관리 · 라자 관리자' })

interface AiConfig {
  enabled: boolean
  baseUrl: string
  model: string
  timeoutSec: number
  dailyLimit: number
  perIpHourly: number
  features: { guide_qa: boolean, admin_write: boolean, translate: boolean }
}
interface Usage {
  day: { calls: number, ok: number, avgMs: number }
  week: { calls: number, ok: number, avgMs: number }
  recent: { feature: string, label: string, model: string, ok: boolean, ms: number, error: string, created_at: string }[]
}
interface TestResult {
  ok: boolean
  ms: number
  reply?: string
  error?: string
  modelsError?: string
  models: { id: string, label: string, available: boolean }[]
}

const api = useApi('admin')
const toast = useToast()

const loading = ref(true)
const saving = ref(false)
const testing = ref(false)
const config = ref<AiConfig | null>(null)
const defaults = ref<AiConfig | null>(null)
const usage = ref<Usage | null>(null)
const test = ref<TestResult | null>(null)

async function load() {
  loading.value = true
  try {
    const res = await api<{ config: AiConfig, defaults: AiConfig, usage: Usage }>('/ai')
    config.value = res.config
    defaults.value = res.defaults
    usage.value = res.usage
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function save() {
  if (!config.value) return
  saving.value = true
  try {
    const res = await api<{ config: AiConfig }>('/ai', { method: 'PUT', body: config.value })
    config.value = res.config
    toast.add({ title: 'AI 설정을 저장했습니다', color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    saving.value = false
  }
}

async function runTest() {
  if (!config.value) return
  testing.value = true
  test.value = null
  try {
    test.value = await api<TestResult>('/ai/test', { method: 'POST', body: { baseUrl: config.value.baseUrl, model: config.value.model } })
    await load2()
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    testing.value = false
  }
}
// 시험 뒤에는 사용 기록만 새로 읽습니다 (입력 중인 설정은 그대로 둡니다).
async function load2() {
  const res = await api<{ usage: Usage }>('/ai')
  usage.value = res.usage
}

function resetDefaults() {
  if (defaults.value) config.value = JSON.parse(JSON.stringify(defaults.value))
}

const errorText: Record<string, string> = {
  timeout: '응답 시간이 너무 오래 걸렸습니다 (시간 초과)',
  network: '서버에 연결하지 못했습니다',
  empty: '빈 답변이 왔습니다',
  error: '알 수 없는 오류'
}
const describe = (code?: string) => (code ? (errorText[code] ?? (code.startsWith('http_') ? `상대 서버가 오류를 돌려줬습니다 (${code.slice(5)})` : code)) : '')

const rate = (u?: { calls: number, ok: number }) => (u && u.calls ? `${Math.round((u.ok / u.calls) * 100)}%` : '-')
const when = (iso: string) => new Date(iso).toLocaleString('ko-KR', { timeZone: 'Asia/Vientiane', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })

// --- 글쓰기 도우미 ---
const kinds = [
  { label: '문장 다듬기', value: 'polish', hint: '다듬을 글을 붙여 넣으세요.' },
  { label: '업체 소개 문구', value: 'intro', hint: '업체 메모(업종, 위치, 특징)를 적으세요. 적은 내용만 가지고 써요.' },
  { label: '문의 답장 초안', value: 'reply', hint: '받은 문의 내용을 붙여 넣으세요. 이름·연락처는 가려서 보냅니다.' },
  { label: '공지 문구', value: 'notice', hint: '공지에 담을 내용을 적으세요.' }
]
const writer = reactive({ kind: 'polish', text: '', draft: '', ms: 0, loading: false })
const hint = computed(() => kinds.find(k => k.value === writer.kind)?.hint ?? '')

async function write() {
  writer.loading = true
  writer.draft = ''
  try {
    const res = await api<{ draft: string, ms: number }>('/ai/write', { method: 'POST', body: { kind: writer.kind, text: writer.text } })
    writer.draft = res.draft
    writer.ms = res.ms
    await load2()
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    writer.loading = false
  }
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: '복사했습니다', color: 'success' })
  } catch {
    toast.add({ title: '복사하지 못했습니다', color: 'warning' })
  }
}
</script>

<template>
  <UContainer class="py-8">
    <h1 class="text-2xl font-extrabold text-highlighted">
      AI 관리
    </h1>
    <p class="mt-1 text-sm text-muted">
      가이드 AI 질문과 관리자 글쓰기 도우미에 쓰는 외부 AI를 관리합니다. 질문·답변 내용은 저장하지 않고 호출 결과만 기록해요.
    </p>

    <p v-if="loading" class="mt-6 text-muted" role="status">
      불러오는 중…
    </p>

    <template v-else-if="config">
      <!-- 사용 현황 -->
      <section class="mt-6 grid gap-3 sm:grid-cols-4" aria-label="사용 현황">
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            최근 24시간 호출
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ usage?.day.calls ?? 0 }}<span class="text-sm font-bold text-muted"> / {{ config.dailyLimit || '제한 없음' }}</span>
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            최근 7일 호출
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ usage?.week.calls ?? 0 }}
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            성공률 (7일)
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ rate(usage?.week) }}
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            평균 응답 (7일)
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ usage?.week.avgMs ? (usage.week.avgMs / 1000).toFixed(1) + '초' : '-' }}
          </p>
        </div>
      </section>

      <div class="mt-6 grid gap-6 lg:grid-cols-2">
        <!-- 연결 설정 -->
        <form class="box3d border border-default bg-default p-6" aria-labelledby="cfg-title" @submit.prevent="save">
          <h2 id="cfg-title" class="font-bold text-highlighted">
            연결 설정
          </h2>

          <div class="mt-4 flex items-center justify-between gap-3 border border-default p-3">
            <div>
              <p class="text-sm font-bold text-highlighted">
                AI 기능 전체
              </p>
              <p class="text-xs text-muted">
                끄면 사이트의 AI 질문 칸이 사라지고 모든 AI 호출이 멈춰요.
              </p>
            </div>
            <USwitch v-model="config.enabled" aria-label="AI 기능 전체 켜기" />
          </div>

          <div class="mt-3 flex items-center justify-between gap-3 border border-default p-3">
            <div>
              <p class="text-sm font-bold text-highlighted">
                가이드 AI 질문 (방문자)
              </p>
              <p class="text-xs text-muted">
                가이드 화면의 "AI에게 물어보기" 카드
              </p>
            </div>
            <USwitch v-model="config.features.guide_qa" aria-label="가이드 AI 질문 켜기" />
          </div>
          <div class="mt-3 flex items-center justify-between gap-3 border border-default p-3">
            <div>
              <p class="text-sm font-bold text-highlighted">
                글쓰기 도우미 (관리자)
              </p>
              <p class="text-xs text-muted">
                이 화면 아래의 글쓰기 도우미
              </p>
            </div>
            <USwitch v-model="config.features.admin_write" aria-label="글쓰기 도우미 켜기" />
          </div>
          <div class="mt-3 flex items-center justify-between gap-3 border border-default p-3">
            <div>
              <p class="text-sm font-bold text-highlighted">
                커뮤니티 번역 (방문자)
              </p>
              <p class="text-xs text-muted">
                커뮤니티 글의 "번역해서 보기" (영어·라오어). 업체 소개글 다듬기 버튼은 글쓰기 도우미를 함께 써요.
              </p>
            </div>
            <USwitch v-model="config.features.translate" aria-label="커뮤니티 번역 켜기" />
          </div>

          <label for="ai-url" class="mt-5 block text-sm font-bold text-highlighted">AI 주소 (OpenAI 호환)</label>
          <UInput id="ai-url" v-model="config.baseUrl" class="mt-1 w-full" placeholder="https://…/api" />
          <p class="mt-1 text-xs text-muted">
            https:// 로 시작하는 외부 주소만 쓸 수 있어요. 뒤에 /chat/completions 를 붙여 호출합니다.
          </p>

          <label for="ai-model" class="mt-4 block text-sm font-bold text-highlighted">모델</label>
          <UInput id="ai-model" v-model="config.model" class="mt-1 w-full" placeholder="auto" />

          <div class="mt-4 grid grid-cols-3 gap-3">
            <div>
              <label for="ai-timeout" class="block text-xs font-bold text-highlighted">시간 제한(초)</label>
              <UInput id="ai-timeout" v-model.number="config.timeoutSec" type="number" :min="5" :max="90" class="mt-1 w-full" />
            </div>
            <div>
              <label for="ai-daily" class="block text-xs font-bold text-highlighted">하루 상한(0=무제한)</label>
              <UInput id="ai-daily" v-model.number="config.dailyLimit" type="number" :min="0" :max="5000" class="mt-1 w-full" />
            </div>
            <div>
              <label for="ai-ip" class="block text-xs font-bold text-highlighted">1명당 시간당</label>
              <UInput id="ai-ip" v-model.number="config.perIpHourly" type="number" :min="1" :max="60" class="mt-1 w-full" />
            </div>
          </div>

          <div class="mt-5 flex flex-wrap gap-2">
            <UButton type="submit" label="저장" :loading="saving" />
            <UButton type="button" label="연결 시험" variant="outline" icon="i-lucide-plug-zap" :loading="testing" @click="runTest" />
            <UButton type="button" label="기본값으로" variant="ghost" color="neutral" @click="resetDefaults" />
          </div>
          <p class="mt-2 text-xs text-muted">
            시험은 저장하지 않은 주소와 모델로도 할 수 있어요. 마음에 들면 저장하세요.
          </p>

          <div v-if="test" class="mt-4 border p-3 text-sm" :class="test.ok ? 'border-success bg-success/5' : 'border-error bg-error/5'" role="status">
            <p class="font-bold" :class="test.ok ? 'text-success' : 'text-error'">
              {{ test.ok ? '연결 성공' : '연결 실패' }} · {{ (test.ms / 1000).toFixed(1) }}초
            </p>
            <p v-if="test.ok" class="mt-1 text-highlighted">
              AI 답변: {{ test.reply }}
            </p>
            <p v-else class="mt-1 text-highlighted">
              {{ describe(test.error) }}
            </p>
            <p v-if="test.modelsError" class="mt-1 text-xs text-muted">
              모델 목록을 읽지 못했습니다: {{ describe(test.modelsError) }}
            </p>
            <div v-else-if="test.models.length" class="mt-2">
              <p class="text-xs font-bold text-muted">
                쓸 수 있는 모델 (눌러서 선택)
              </p>
              <div class="mt-1 flex flex-wrap gap-1.5">
                <button
                  v-for="m in test.models"
                  :key="m.id"
                  type="button"
                  class="border px-2 py-1 text-xs font-semibold disabled:opacity-40"
                  :class="config.model === m.id ? 'border-primary bg-primary/10 text-primary' : 'border-default text-highlighted'"
                  :disabled="!m.available"
                  @click="config.model = m.id"
                >
                  {{ m.id }}
                </button>
              </div>
            </div>
          </div>
        </form>

        <!-- 글쓰기 도우미 -->
        <section class="box3d border border-default bg-default p-6" aria-labelledby="write-title">
          <h2 id="write-title" class="font-bold text-highlighted">
            글쓰기 도우미
          </h2>
          <p class="mt-1 text-sm text-muted">
            AI가 쓴 글은 초안이에요. 사실과 금액을 직접 확인하고 고쳐서 쓰세요.
          </p>

          <label for="w-kind" class="mt-4 block text-sm font-bold text-highlighted">무엇을 할까요</label>
          <USelect id="w-kind" v-model="writer.kind" :items="kinds" class="mt-1 w-full" />

          <label for="w-text" class="mt-4 block text-sm font-bold text-highlighted">내용</label>
          <UTextarea id="w-text" v-model="writer.text" :rows="6" maxlength="2000" class="mt-1 w-full" :placeholder="hint" />
          <UButton class="mt-3" label="초안 만들기" icon="i-lucide-sparkles" :loading="writer.loading" :disabled="writer.text.trim().length < 2 || !config.enabled || !config.features.admin_write" @click="write" />
          <p v-if="!config.enabled || !config.features.admin_write" class="mt-2 text-xs text-error">
            글쓰기 도우미가 꺼져 있어요. 왼쪽에서 켜고 저장하세요.
          </p>

          <div v-if="writer.draft" class="mt-4 border border-default p-3">
            <p class="whitespace-pre-line break-words text-sm leading-relaxed text-highlighted">
              {{ writer.draft }}
            </p>
            <div class="mt-3 flex items-center gap-3">
              <UButton size="sm" variant="outline" label="복사" icon="i-lucide-copy" @click="copy(writer.draft)" />
              <span class="text-xs text-muted">{{ (writer.ms / 1000).toFixed(1) }}초</span>
            </div>
          </div>
        </section>
      </div>

      <!-- 최근 호출 기록 -->
      <section class="box3d mt-6 border border-default bg-default p-6" aria-labelledby="log-title">
        <h2 id="log-title" class="font-bold text-highlighted">
          최근 호출 기록
        </h2>
        <p v-if="!usage?.recent.length" class="mt-3 text-sm text-muted">
          아직 기록이 없어요.
        </p>
        <ul v-else class="mt-3 divide-y divide-default text-sm">
          <li v-for="(r, i) in usage.recent" :key="i" class="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
            <UBadge :color="r.ok ? 'success' : 'error'" variant="subtle">
              {{ r.ok ? '성공' : '실패' }}
            </UBadge>
            <span class="font-semibold text-highlighted">{{ r.label }}</span>
            <span class="text-muted">{{ r.model }}</span>
            <span class="text-muted">{{ (r.ms / 1000).toFixed(1) }}초</span>
            <span v-if="!r.ok && r.error" class="text-error">{{ describe(r.error) }}</span>
            <span class="ms-auto text-muted">{{ when(r.created_at) }}</span>
          </li>
        </ul>
        <p class="mt-3 text-xs text-muted">
          기록은 30일 동안 보관하고, 질문·답변 내용은 저장하지 않습니다.
        </p>
      </section>

      <p class="mt-6 max-w-3xl text-xs leading-relaxed text-muted">
        이 AI는 외부 서비스를 거쳐 호출돼요. 이용자의 질문이 외부로 전달되니 개인정보를 받지 않도록 화면에 안내하고 있고, 이메일·전화번호처럼 보이는 글자는 보내기 전에 가립니다. 서비스가 느리거나 멈추면 이 화면의 "AI 기능 전체"를 끄면 바로 사이트에서 사라집니다.
      </p>
    </template>
  </UContainer>
</template>
