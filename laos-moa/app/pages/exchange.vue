<script setup lang="ts">
useCanonical()
useSeoMeta({
  title: '환율 · 라자',
  description: '원·킵·달러 기준 환율과 환율 계산기.'
})

const route = useRoute()
// 홈 계산기에서 입력한 금액을 그대로 이어받습니다.
const amount = Number(route.query.amount) > 0 ? Math.round(Number(route.query.amount)) : 10000
const curs = ['KRW', 'LAK', 'USD'] as const
type Cur = typeof curs[number]
const pick = (v: unknown, d: Cur): Cur => (curs.includes(v as Cur) ? (v as Cur) : d)
const from = pick(route.query.from, 'KRW')
const to = pick(route.query.to, 'LAK')

interface Rates { updatedAt: string, usdKrw: number, usdLak: number, krwLak: number }
const { data: rates } = await useFetch<Rates>('/api/rates', { key: 'rates' })
const fmt = (n: number) => n.toLocaleString('ko-KR', { maximumFractionDigits: 0 })
</script>

<template>
  <div class="px-4 pt-3 sm:px-5">
    <div class="flex items-center gap-1">
      <NuxtLink to="/" class="-ml-2 grid size-11 place-items-center rounded-md text-highlighted" aria-label="홈으로">
        <AppIcon name="back" class="size-7" />
      </NuxtLink>
      <h1 data-page-title tabindex="-1" class="text-[1.5rem] font-bold text-highlighted">
        환율
      </h1>
    </div>

    <div class="mt-3">
      <RateCalculator :initial-amount="amount" :initial-from="from" :initial-to="to === from ? 'LAK' : to" />
    </div>

    <!-- 기준 환율은 불러온 경우에만 표시합니다. -->
    <section v-if="rates" class="card mt-5 p-4" aria-labelledby="ref-title">
      <h2 id="ref-title" class="text-[1.125rem] font-bold text-highlighted">
        기준 환율
      </h2>
      <dl class="rows mt-2">
        <div class="flex items-baseline justify-between gap-3 py-3">
          <dt class="text-[0.9375rem] text-muted">
            1,000원
          </dt>
          <dd class="text-[1.25rem] font-bold tabular-nums text-highlighted">
            ₭ {{ fmt(1000 * rates.krwLak) }}
          </dd>
        </div>
        <div class="flex items-baseline justify-between gap-3 py-3">
          <dt class="text-[0.9375rem] text-muted">
            1달러
          </dt>
          <dd class="text-[1.25rem] font-bold tabular-nums text-highlighted">
            ₭ {{ fmt(rates.usdLak) }}
          </dd>
        </div>
        <div class="flex items-baseline justify-between gap-3 py-3">
          <dt class="text-[0.9375rem] text-muted">
            1달러
          </dt>
          <dd class="text-[1.25rem] font-bold tabular-nums text-highlighted">
            ₩ {{ fmt(rates.usdKrw) }}
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>
