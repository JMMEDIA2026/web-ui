<script setup lang="ts">
// 커뮤니티 글 번역 (영어·라오어). 글 번호만 보내고, 서버가 글을 직접 읽어 외부 AI로 번역해요.
const props = defineProps<{ postId: string }>()

const { data: status } = useFetch<{ translate: boolean }>('/api/ai/status', {
  key: 'ai-status-translate',
  server: false,
  default: () => ({ translate: false })
})

const LANGS = [
  { key: 'en', label: 'English' },
  { key: 'lo', label: 'ລາວ (라오어)' }
] as const

const loading = ref<'en' | 'lo' | ''>('')
const error = ref('')
const result = ref<{ lang: 'en' | 'lo', text: string, clipped: boolean } | null>(null)

async function translate(lang: 'en' | 'lo') {
  if (loading.value) return
  loading.value = lang
  error.value = ''
  try {
    const r = await $fetch<{ translation: string, lang: 'en' | 'lo', clipped: boolean }>('/api/ai/translate', {
      method: 'POST',
      body: { postId: props.postId, lang }
    })
    result.value = { lang: r.lang, text: r.translation, clipped: r.clipped }
  } catch (e) {
    result.value = null
    error.value = errorMessage(e, '번역하지 못했어요. 잠시 후 다시 시도해 주세요')
  } finally {
    loading.value = ''
  }
}
</script>

<template>
  <section v-if="status?.translate" class="mt-4 rounded-lg border border-default bg-elevated/40 p-3" aria-label="글 번역">
    <p class="text-[0.8125rem] font-bold text-highlighted">
      <span aria-hidden="true">🌐</span> 이 글 번역해서 보기
    </p>
    <div class="mt-2 flex flex-wrap gap-2">
      <UButton
        v-for="l in LANGS"
        :key="l.key"
        type="button"
        size="md"
        color="neutral"
        variant="outline"
        :loading="loading === l.key"
        :disabled="!!loading"
        @click="translate(l.key)"
      >
        {{ l.label }}
      </UButton>
    </div>
    <p v-if="error" class="mt-2 text-[0.875rem] font-semibold text-error" role="alert">
      {{ error }}
    </p>
    <div v-if="result" class="mt-3" aria-live="polite">
      <p class="whitespace-pre-wrap break-words text-[0.9375rem] leading-relaxed text-highlighted" :lang="result.lang">
        {{ result.text }}
      </p>
      <p class="mt-2 text-[0.75rem] leading-relaxed text-muted">
        AI가 번역한 글이라 정확하지 않을 수 있어요.<span v-if="result.clipped"> 긴 글은 앞부분만 번역했어요.</span>
        글은 외부 AI 서비스로 전달되며 번역 결과는 저장하지 않아요.
      </p>
    </div>
  </section>
</template>
