<script setup lang="ts">
// 가이드 내용을 바탕으로 AI가 답해 주는 질문 카드 (관리자가 켜 둔 경우에만 보입니다)
const props = defineProps<{ slug: string }>()

const { data: status } = useFetch<{ guideQa: boolean }>('/api/ai/status', {
  server: false,
  default: () => ({ guideQa: false })
})

const suggestions = [
  '처음 가는데 꼭 알아야 할 것 3가지만 알려 주세요',
  '비용은 대략 얼마나 드나요?',
  '조심해야 할 점이 있나요?'
]

const question = ref('')
const answer = ref('')
const error = ref('')
const loading = ref(false)

async function ask(q = question.value) {
  const text = q.trim()
  if (text.length < 2 || loading.value) return
  question.value = text
  answer.value = ''
  error.value = ''
  loading.value = true
  try {
    const res = await $fetch<{ answer: string }>('/api/ai/guide', { method: 'POST', body: { slug: props.slug, question: text } })
    answer.value = res.answer
  } catch (e) {
    error.value = errorMessage(e, '지금은 AI가 답하지 못해요. 잠시 후 다시 시도해 주세요.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section v-if="status?.guideQa" class="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-4" aria-labelledby="ai-title">
    <h2 id="ai-title" class="flex items-center gap-2 text-[1.0625rem] font-extrabold text-highlighted">
      <span aria-hidden="true">✨</span>AI에게 물어보기
      <span class="rounded-md bg-primary px-1.5 py-0.5 text-[0.75rem] font-bold text-white">베타</span>
    </h2>
    <p class="mt-1 text-[0.875rem] leading-relaxed text-muted">
      이 가이드 내용을 바탕으로 AI가 답해 드려요.
    </p>

    <div class="mt-3 flex flex-wrap gap-2">
      <button
        v-for="s in suggestions"
        :key="s"
        type="button"
        class="min-h-11 rounded-md border border-default bg-default px-3 py-2 text-start text-[0.875rem] font-semibold text-highlighted disabled:opacity-50"
        :disabled="loading"
        @click="ask(s)"
      >
        {{ s }}
      </button>
    </div>

    <form class="mt-3" @submit.prevent="ask()">
      <label for="ai-q" class="sr-only">궁금한 점</label>
      <UTextarea id="ai-q" v-model="question" :rows="2" maxlength="300" size="xl" class="w-full" placeholder="궁금한 점을 적어 주세요 (300자까지)" />
      <UButton type="submit" label="물어보기" color="primary" size="xl" block class="mt-2" :loading="loading" :disabled="question.trim().length < 2" />
    </form>

    <p v-if="loading" class="mt-3 text-[0.9375rem] font-semibold text-muted" role="status">
      AI가 가이드를 읽고 있어요. 30초 정도 걸릴 수 있어요…
    </p>
    <p v-if="error" class="mt-3 rounded-md bg-error/10 p-3 text-[0.9375rem] font-semibold text-error" role="alert">
      {{ error }}
    </p>
    <div v-if="answer" class="mt-3 rounded-md border border-default bg-default p-3" aria-live="polite">
      <p class="whitespace-pre-line break-words text-[1rem] leading-relaxed text-highlighted">
        {{ answer }}
      </p>
    </div>

    <p class="mt-3 text-[0.8125rem] leading-relaxed text-muted">
      AI 답변은 참고용이고 틀릴 수 있어요. 금액·시간·비자·안전 같은 중요한 내용은 공식 자료로 꼭 다시 확인하세요.
      질문은 외부 AI 서비스로 전달돼요. 이름·전화번호·이메일 같은 개인정보는 적지 마세요.
    </p>
  </section>
</template>
