<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: '질문 등록 · 라자 관리자', robots: 'noindex' })

interface PreviewItem { index: number, title: string, excerpt: string, bodyFromTitle: boolean, answerCount: number, duplicate: boolean }
interface ImportRes {
  ok: boolean
  dryRun: boolean
  errors: string[]
  items: PreviewItem[]
  created: { id: string, title: string, answers: number }[]
  willCreate: number
  skipped: number
}

const api = useApi('admin')
const toast = useToast()

const text = ref('')
const checkedText = ref('')
const result = ref<ImportRes | null>(null)
const busy = ref(false)

// 미리보기를 한 뒤 글을 고치면 다시 미리보기를 해야 등록할 수 있어요.
const canRegister = computed(() => !!result.value?.ok && result.value.dryRun && result.value.willCreate > 0 && checkedText.value === text.value && !busy.value)

async function run(dryRun: boolean) {
  if (!text.value.trim()) {
    toast.add({ title: '질문을 붙여 넣어 주세요', color: 'warning' })
    return
  }
  busy.value = true
  try {
    const res = await api<ImportRes>('/questions/import', { method: 'POST', body: { text: text.value, dryRun } })
    result.value = res
    if (dryRun) {
      checkedText.value = text.value
    } else if (res.ok) {
      toast.add({ title: `질문 ${res.created.length}개를 등록했어요`, color: 'success' })
      text.value = ''
      checkedText.value = ''
    }
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    busy.value = false
  }
  // 결과가 입력창 아래에 있어서, 눌렀을 때 바로 보이도록 그 자리로 옮겨 줘요.
  await nextTick()
  document.getElementById('qa-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function register() {
  const n = result.value?.willCreate ?? 0
  if (!confirm(`질문 ${n}개를 등록할까요?\n운영진 이름으로 올라가고, 바로 공개돼요.`)) return
  run(false)
}

const placeholder = `Q: 라오스 유심은 어디서 사나요?
공항에서 사는 게 나은지, 시내가 나은지 궁금해요.
A: 공항 통신사 부스에서 여권을 보여 주고 살 수 있어요.
A: 시내 매장이 더 저렴한 경우가 많아요.
---
Q: 비자 연장은 어디서 하나요?
A: ...`
</script>

<template>
  <UContainer class="py-6">
    <h1 class="text-2xl font-extrabold text-highlighted">
      질문 일괄 등록
    </h1>
    <p class="mt-1 text-sm text-muted">
      질문과 답변을 한 번에 붙여 넣어 질문·답변 게시판에 올려요. 글은 <strong>운영진 이름</strong>으로 올라가고, 바로 공개돼요.
    </p>

    <section class="mt-5 rounded-lg bg-muted p-4 text-sm leading-relaxed text-default" aria-labelledby="how">
      <h2 id="how" class="font-bold text-highlighted">
        쓰는 방법
      </h2>
      <ul class="mt-2 list-disc space-y-1 ps-5">
        <li>질문은 <code>Q:</code>로, 답변은 <code>A:</code>로 시작해요. (<code>질문:</code>, <code>답변:</code>도 돼요)</li>
        <li><code>Q:</code> 아래에서 <code>A:</code> 전까지는 질문 내용이에요. 비워 두면 제목을 내용으로 써요.</li>
        <li>질문과 질문 사이에는 <code>---</code> 한 줄을 넣어요.</li>
        <li>한 번에 30개까지, 질문당 답변은 10개까지예요. 제목 80자·내용 3000자·답변 500자까지 쓸 수 있어요.</li>
        <li>이미 같은 제목의 질문이 있으면 건너뛰어요. 직접 겪은 내용과 확인한 정보만 올려 주세요.</li>
      </ul>
    </section>

    <label for="qa-text" class="mt-5 block text-sm font-bold text-highlighted">
      질문 붙여 넣기
    </label>
    <textarea
      id="qa-text"
      v-model="text"
      rows="16"
      spellcheck="false"
      :placeholder="placeholder"
      class="mt-1 w-full rounded-lg border border-default bg-default p-3 font-mono text-sm leading-relaxed text-highlighted placeholder:text-dimmed focus:border-primary focus:outline-none"
    />

    <div class="mt-3 flex flex-wrap gap-2">
      <UButton color="neutral" variant="outline" size="lg" :disabled="busy" @click="run(true)">
        {{ busy ? '확인 중…' : '미리보기' }}
      </UButton>
      <UButton color="primary" variant="solid" size="lg" :disabled="!canRegister" @click="register">
        등록하기{{ canRegister ? ` (${result?.willCreate}개)` : '' }}
      </UButton>
      <UButton color="neutral" variant="ghost" size="lg" to="/questions" target="_blank">
        질문 모음 보기
      </UButton>
    </div>
    <p v-if="result?.ok && result.dryRun && checkedText !== text" class="mt-2 text-sm font-semibold text-warning">
      글을 고쳤어요. 다시 미리보기를 눌러 확인해 주세요.
    </p>

    <div id="qa-result" class="scroll-mt-20" />

    <!-- 오류 -->
    <div v-if="result && result.errors.length" class="mt-5 rounded-lg border border-error bg-error/5 p-4" role="alert">
      <h2 class="font-bold text-error">
        고칠 곳이 있어요. 아무것도 등록하지 않았어요.
      </h2>
      <ul class="mt-2 list-disc space-y-1 ps-5 text-sm text-default">
        <li v-for="(e, i) in result.errors" :key="i">
          {{ e }}
        </li>
      </ul>
    </div>

    <!-- 미리보기 / 결과 -->
    <section v-if="result && result.items.length" class="mt-5" aria-live="polite">
      <h2 class="text-lg font-bold text-highlighted">
        <template v-if="result.created.length">
          등록했어요 ({{ result.created.length }}개)
        </template>
        <template v-else>
          미리보기 — {{ result.willCreate }}개 등록, {{ result.skipped }}개 건너뜀
        </template>
      </h2>
      <ul class="mt-2 divide-y divide-default rounded-lg border border-default">
        <li v-for="it in result.items" :key="it.index" class="p-3">
          <p class="flex flex-wrap items-center gap-2 text-sm">
            <span class="font-bold text-highlighted">{{ it.index }}. {{ it.title }}</span>
            <span v-if="it.duplicate" class="rounded bg-warning/15 px-1.5 py-0.5 text-xs font-bold text-warning">이미 있어서 건너뜀</span>
            <span class="text-muted">답변 {{ it.answerCount }}개</span>
          </p>
          <p class="mt-0.5 text-sm text-muted">
            <template v-if="it.bodyFromTitle">
              (내용을 비워 둬서 제목을 내용으로 써요)
            </template>
            <template v-else>
              {{ it.excerpt }}
            </template>
          </p>
        </li>
      </ul>
      <ul v-if="result.created.length" class="mt-3 space-y-1 text-sm">
        <li v-for="c in result.created" :key="c.id">
          <NuxtLink :to="`/community/${c.id}`" target="_blank" class="font-semibold text-primary underline">
            {{ c.title }}
          </NuxtLink>
          <span class="text-muted"> · 답변 {{ c.answers }}개</span>
        </li>
      </ul>
    </section>
  </UContainer>
</template>
