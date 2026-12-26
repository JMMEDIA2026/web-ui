<script setup lang="ts">
import type { PostListItem } from '~/data/community'

useCanonical()
useSeoMeta({
  title: '질문 모음 · 라자',
  description: '라오스 생활·여행에서 자주 나오는 질문과 답변을 한곳에서 검색해 보세요. 숙소, 골프, 병원, 차량, 환전, 유심, 맛집, 비자.'
})

const route = useRoute()
const router = useRouter()
const { member } = useMember()

// 자주 찾는 주제. 누르면 그 단어로 검색합니다.
const topics = ['숙소', '한달살이', '골프', '병원', '차량', '환전', '유심', '맛집', '비자']

const keyword = ref(typeof route.query.q === 'string' ? route.query.q.slice(0, 40) : '')
const answeredOnly = ref(route.query.answered === '1')
const draft = ref(keyword.value)

const posts = ref<PostListItem[]>([])
const total = ref(0)
const hasMore = ref(false)
const loading = ref(false)
const failed = ref(false)

interface ListRes { posts: PostListItem[], hasMore: boolean, total: number }

const baseQuery = () => ({
  board: 'qna',
  ...(keyword.value ? { q: keyword.value } : {}),
  ...(answeredOnly.value ? { answered: '1' } : {})
})

async function load(reset: boolean) {
  loading.value = true
  failed.value = false
  try {
    const res = await $fetch<ListRes>('/api/community/posts', {
      query: { ...baseQuery(), offset: reset ? 0 : posts.value.length, limit: 20 }
    })
    posts.value = reset ? res.posts : [...posts.value, ...res.posts]
    hasMore.value = res.hasMore
    total.value = res.total
  } catch {
    failed.value = true
  } finally {
    loading.value = false
  }
}

// 처음 목록은 서버에서 그려서 검색 엔진도 질문을 볼 수 있게 합니다. (서버에서는 useRequestFetch 로 불러야 합니다)
const requestFetch = useRequestFetch()
const { data: first } = await useAsyncData(`questions:${keyword.value}:${answeredOnly.value ? 1 : 0}`, () =>
  requestFetch<ListRes>('/api/community/posts', { query: { ...baseQuery(), limit: 20 } }).catch(() => null))
if (first.value) { posts.value = first.value.posts; hasMore.value = first.value.hasMore; total.value = first.value.total } else { failed.value = true }

function apply() {
  router.replace({ query: { ...(keyword.value ? { q: keyword.value } : {}), ...(answeredOnly.value ? { answered: '1' } : {}) } })
  load(true)
}

function search() {
  keyword.value = draft.value.trim().slice(0, 40)
  apply()
}

function pickTopic(t: string) {
  // 이미 고른 주제를 다시 누르면 검색을 풀어 줍니다.
  keyword.value = keyword.value === t ? '' : t
  draft.value = keyword.value
  apply()
}

function toggleAnswered() {
  answeredOnly.value = !answeredOnly.value
  apply()
}

const searching = computed(() => !!keyword.value || answeredOnly.value)
const askLink = computed(() => ({ path: '/community/write', query: { board: 'qna' } }))
</script>

<template>
  <div class="px-4 pt-4">
    <h1 data-page-title tabindex="-1" class="text-[1.625rem] font-extrabold text-highlighted">
      질문 모음
    </h1>
    <p class="mt-0.5 text-[0.9375rem] text-muted">
      라오스 생활·여행 질문과 답변을 한곳에서 찾아보세요
    </p>

    <!-- 검색 -->
    <form class="mt-3 flex gap-2" role="search" @submit.prevent="search">
      <label for="q-input" class="sr-only">질문 검색</label>
      <input
        id="q-input"
        v-model="draft"
        type="search"
        enterkeyhint="search"
        maxlength="40"
        autocomplete="off"
        placeholder="예: 유심, 비자 연장, 골프장"
        class="min-h-12 min-w-0 flex-1 rounded-2xl border border-default bg-default px-4 text-[1rem] text-highlighted placeholder:text-dimmed focus:border-primary focus:outline-none"
      >
      <UButton type="submit" color="primary" variant="solid" size="lg" class="shrink-0">
        검색
      </UButton>
    </form>

    <!-- 자주 찾는 주제 -->
    <div class="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4" role="group" aria-label="자주 찾는 주제">
      <button v-for="t in topics" :key="t" type="button" class="chip" :aria-pressed="keyword === t" @click="pickTopic(t)">
        {{ t }}
      </button>
    </div>

    <div class="mt-3 flex items-center justify-between gap-3">
      <p class="text-[0.8125rem] text-muted" aria-live="polite">
        <template v-if="keyword">
          ‘{{ keyword }}’ 질문 {{ total }}개
        </template>
        <template v-else>
          질문 {{ total }}개
        </template>
      </p>
      <button type="button" class="chip" :aria-pressed="answeredOnly" @click="toggleAnswered">
        답변 있는 질문만
      </button>
    </div>

    <ul v-if="posts.length" class="divide-y divide-default">
      <li v-for="p in posts" :key="p.id">
        <PostCard :post="p" :show-board="false" />
      </li>
    </ul>
    <div v-else-if="failed" class="mt-3 rounded-lg bg-muted p-5 text-center" role="alert">
      <p class="font-bold text-highlighted">
        질문을 불러오지 못했어요
      </p>
      <UButton color="primary" variant="solid" size="md" class="mt-3" type="button" @click="load(true)">
        다시 불러오기
      </UButton>
    </div>
    <div v-else class="mt-3 rounded-lg bg-muted p-6 text-center">
      <p class="text-[2rem]" aria-hidden="true">
        🙋
      </p>
      <p class="mt-1 font-bold text-highlighted">
        {{ searching ? '찾는 질문이 아직 없어요' : '아직 질문이 없어요' }}
      </p>
      <p class="mt-1 text-[0.875rem] text-muted">
        {{ searching ? '다른 단어로 찾거나, 직접 물어보세요.' : '궁금한 점을 첫 번째로 물어보세요.' }}
      </p>
      <div class="mt-3 flex flex-wrap justify-center gap-2">
        <UButton color="primary" variant="solid" size="md" :to="askLink">
          {{ member ? '질문하기' : '로그인하고 질문하기' }}
        </UButton>
        <UButton v-if="searching" color="neutral" variant="outline" size="md" type="button" @click="keyword = ''; draft = ''; answeredOnly = false; apply()">
          검색 풀기
        </UButton>
      </div>
    </div>

    <button v-if="hasMore" type="button" class="mt-3 flex min-h-12 w-full items-center justify-center rounded-2xl border border-default text-[0.9375rem] font-bold text-highlighted active:bg-muted" :disabled="loading" @click="load(false)">
      {{ loading ? '불러오는 중…' : '더 보기' }}
    </button>

    <!-- 가이드로 이어 주기: 질문이 적을 때도 도움이 되도록 -->
    <section class="mt-6 rounded-lg bg-primary/5 p-4" aria-labelledby="guide-hint">
      <h2 id="guide-hint" class="text-[1.0625rem] font-extrabold text-highlighted">
        가이드에서 먼저 찾아보세요
      </h2>
      <p class="mt-1 text-[0.9375rem] leading-relaxed text-muted">
        비자, 통신, 은행, 병원처럼 자주 묻는 내용은 출처와 확인일을 적어 정리해 두었어요.
      </p>
      <UButton color="primary" variant="soft" size="md" class="mt-3" to="/guides">
        생활 가이드 보기
      </UButton>
    </section>
  </div>
</template>
