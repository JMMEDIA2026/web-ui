<script setup lang="ts">
import type { Business } from '~/data/businesses'
import { categoryMap } from '~/data/businesses'
import { parseContacts } from '../../shared/utils/contact'

const props = defineProps<{
  business: Business
  selected: boolean
  /** 사용자 위치를 알 때만 전달됩니다(km). */
  distance?: number | null
}>()

const emit = defineEmits<{ select: [slug: string] }>()

const toast = useToast()
const loginTo = computed(() => ({ path: '/login', query: { next: `/businesses/${props.business.slug}`, need: '1' } }))
const category = computed(() => categoryMap[props.business.category])
const located = computed(() => hasCoords(props.business))
const isGoogle = computed(() => props.business.source === 'google')
const isOsm = computed(() => props.business.source === 'osm')
const directions = computed(() => directionsUrl(props.business))
const contact = computed(() => contactAction(props.business.contact))

// 목록 행에서는 좁은 칸에 맞춰 짧은 이름을 씁니다. (상세 화면에서는 "전화하기" 등 전체 이름)
const shortContactLabel = computed(() => contact.value?.short ?? '연락처')
const firstType = computed(() => parseContacts(props.business.contact)[0]?.type ?? 'etc')

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: '연락처를 복사했어요', color: 'success' })
  } catch {
    toast.add({ title: '복사하지 못했어요', description: text, color: 'warning' })
  }
}
</script>

<template>
  <li
    :id="`biz-${business.slug}`"
    class="border-l-4 px-4 py-3"
    :class="selected ? 'border-primary bg-primary/10' : 'border-transparent bg-default'"
  >
    <!-- 사진·이름·정보를 누르면 바로 상세 화면으로 갑니다. -->
    <NuxtLink
      :to="`/businesses/${business.slug}`"
      class="flex min-h-[88px] w-full gap-3 rounded-lg text-left"
      :aria-current="selected ? 'true' : undefined"
      @click="emit('select', business.slug)"
    >
      <!-- 실제 업체 사진이 없으면 업종 아이콘만 보여 줍니다. 다른 업체 사진으로 대체하지 않습니다. -->
      <span class="grid h-[72px] w-[128px] shrink-0 place-items-center overflow-hidden rounded-lg bg-primary/5 text-primary">
        <img v-if="business.photos?.length" :src="`/api/photos/${business.photos[0]}?size=thumb`" alt="" width="128" height="72" class="size-full object-cover" loading="lazy">
        <img v-else-if="business.category !== 'ktv'" :src="`/images/categories/${business.category}.jpg`" alt="" width="128" height="72" class="size-full object-cover" loading="lazy">
        <span v-else class="grid size-full place-items-center bg-tone-sun"><img :src="category?.emoji" alt="" class="size-12"></span>
      </span>
      <span class="min-w-0 flex-1">
        <span class="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.8125rem] text-muted">
          <span v-if="business.sponsored" class="shrink-0 rounded-md bg-gold-50 px-1.5 py-0.5 text-[0.75rem] font-bold text-gold-700">광고</span>
          <span v-if="business.locked" class="min-w-0">{{ category?.label }} · 회원 전용</span>
          <span v-else class="min-w-0">{{ category?.label }} · {{ business.area || '비엔티안' }}<template v-if="distance != null"> · {{ formatDistance(distance) }}</template></span>
          <span v-if="isGoogle" class="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[0.75rem] font-bold text-muted">구글 지도</span>
          <span v-else-if="isOsm" class="shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[0.75rem] font-bold text-muted" title="OpenStreetMap 자료">OSM 지도</span>
        </span>
        <span class="mt-0.5 block break-words [overflow-wrap:anywhere] [text-wrap:balance] text-[1.0625rem] font-bold leading-snug text-highlighted">{{ business.name }}</span>
        <span v-if="isGoogle || business.googleRating != null" class="mt-1 block text-[0.875rem] text-highlighted">
          <template v-if="business.googleRating != null"><span aria-hidden="true">★</span> {{ business.googleRating.toFixed(1) }} <span class="text-muted">· 구글 후기 {{ business.googleRatingCount ?? 0 }}개</span></template>
          <span v-else class="text-muted">구글 평점 없음</span>
        </span>
        <span v-if="(isGoogle || isOsm) && business.address" class="mt-0.5 line-clamp-1 block text-[0.8125rem] text-muted">{{ business.address }}</span>
        <span v-if="business.hours" class="mt-1 block text-[0.875rem] text-highlighted">영업시간 {{ business.hours }}</span>
        <span v-if="business.locked" class="mt-1 inline-flex items-center gap-1 text-[0.8125rem] font-bold text-primary">
          <span aria-hidden="true">🔒</span>
          로그인하면 정보가 보여요
        </span>
        <span v-else-if="!located && !isGoogle" class="mt-1 inline-flex items-center gap-1 text-[0.8125rem] font-bold text-muted">
          <AppIcon name="pin" class="size-4" />
          위치 확인 중
        </span>
      </span>
    </NuxtLink>

    <div v-if="business.locked" class="mt-2">
      <UButton color="primary" variant="soft" size="md" class="w-full min-w-0 px-1 text-[0.8125rem]" :to="loginTo">
        <span aria-hidden="true">🔒</span>
        로그인하고 정보 보기
      </UButton>
    </div>
    <div v-else class="mt-2 grid gap-2" style="grid-template-columns: repeat(auto-fit, minmax(4.6rem, 1fr))">
      <UButton color="neutral" variant="outline" size="md" class="min-w-0 px-1 text-[0.8125rem]" v-if="directions" :href="directions" target="_blank" rel="noopener">
        <AppIcon name="compass" class="size-4 shrink-0" />
        길찾기
      </UButton>
      <template v-if="contact">
        <UButton color="neutral" variant="outline" size="md" class="min-w-0 px-1 text-[0.8125rem]" v-if="contact.kind === 'tel'" :href="contact.href">
          <SnsIcon :type="firstType" class="size-4 shrink-0" />
          {{ shortContactLabel }}
        </UButton>
        <UButton color="neutral" variant="outline" size="md" class="min-w-0 px-1 text-[0.8125rem]" v-else-if="contact.kind === 'link'" :href="contact.href" target="_blank" rel="noopener">
          <SnsIcon :type="firstType" class="size-4 shrink-0" />
          {{ shortContactLabel }}
        </UButton>
        <UButton color="neutral" variant="outline" size="md" class="min-w-0 px-1 text-[0.8125rem]" v-else type="button"  @click="copy(contact.text)">
          <SnsIcon :type="firstType" class="size-4 shrink-0" />
          {{ shortContactLabel }}
        </UButton>
      </template>
      <!-- 구글에서 가져온 업체는 라자가 예약을 중개하지 않아서 예약 버튼이 없어요. -->
      <UButton v-if="!isGoogle" color="primary" variant="solid" size="md" class="min-w-0 px-1 text-[0.8125rem]" :to="{ path: '/reserve', query: { business: business.slug } }">
        예약 요청
      </UButton>
    </div>
  </li>
</template>
