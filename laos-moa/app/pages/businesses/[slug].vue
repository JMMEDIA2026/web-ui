<script setup lang="ts">
import type { Business } from '~/data/businesses'
import { categoryMap } from '~/data/businesses'
import { parseContacts } from '../../../shared/utils/contact'

// 상세 화면은 하단 메뉴 대신 하단 행동 바(길찾기·연락하기·예약)를 씁니다.
definePageMeta({ header: false, nav: false })

const route = useRoute()
const router = useRouter()
const toast = useToast()

const { real } = await useBusinessList()
let business = real.value.find(b => b.slug === route.params.slug)
if (!business) {
  // 회원전용 업체는 공개 목록에 없고, 로그인한 회원만 불러올 수 있어요.
  business = await useRequestFetch()<Business>(`/api/members-only/businesses/${encodeURIComponent(String(route.params.slug))}`).catch(() => undefined)
}

if (!business) {
  throw createError({ statusCode: 404, statusMessage: '업체를 찾을 수 없어요', fatal: true })
}

const category = categoryMap[business.category]
// KTV 업체는 로그인하지 않으면 이름과 사진만 옵니다. (나머지 정보는 서버가 아예 보내지 않아요)
const locked = business.locked === true
const loginTo = { path: '/login', query: { next: route.fullPath, need: '1' } }
const EMOJI: Record<string, string> = { food: '🍚', mart: '🛒', ktv: '🎤', massage: '💆', hospital: '🏥', school: '🎓', rent: '🏠', job: '💼', members: '🔐' }
const catEmoji = EMOJI[business.category] ?? '🏷️'
const located = hasCoords(business)
const directions = directionsUrl(business)
const contact = contactAction(business.contact)
const contacts = parseContacts(business.contact)
const firstType = contacts[0]?.type ?? 'etc'

// 가져온 업체: 구글 지도(google)는 평점·후기를 구글에서 불러오고, OpenStreetMap(osm)은 좌표·영업시간만 있어요. 둘 다 예약을 받지 않습니다.
const isGoogle = business.source === 'google'
const isOsm = business.source === 'osm'
const isExternal = isGoogle || isOsm

// 구글 지도(API 키 없이 쓰는 삽입 지도와 링크)
const embedUrl = located
  ? `https://www.google.com/maps?q=${business.lat},${business.lng}&z=17&output=embed&hl=ko`
  : business.address
    ? `https://www.google.com/maps?q=${encodeURIComponent(business.address)}&z=16&output=embed&hl=ko`
    : ''
// OSM 업체의 mapUrl 은 OpenStreetMap 페이지 주소라서 구글 지도 링크로는 쓰지 않고 좌표로 만듭니다.
const osmUrl = isOsm && /^https:\/\/www\.openstreetmap\.org\//.test(business.mapUrl ?? '') ? business.mapUrl! : ''
const googleOpenUrl = !isOsm && /^https:\/\//i.test(business.mapUrl ?? '')
  ? business.mapUrl!
  : located
    ? `https://www.google.com/maps/search/?api=1&query=${business.lat},${business.lng}`
    : business.address
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.address)}`
      : ''

// 구글 지도에서 가져온 업체: 평점·후기는 구글에서 그때그때 불러옵니다.
// 우리 업체에 구글 업체를 연결해 둔 경우에도 구글 평점·후기를 보여 줍니다(예약은 그대로 받아요).
const googleId = isGoogle ? business.slug : (business.googleId ?? '')
const hasGoogle = !!googleId
interface GoogleLive {
  available: boolean
  message?: string
  rating?: number | null
  ratingCount?: number | null
  website?: string
  mapsUrl?: string
  hours?: string[]
  reviews?: { author: string, authorUrl: string, rating: number, when: string, text: string }[]
}
const { data: live, pending: livePending } = useFetch<GoogleLive>(`/api/google/reviews/${encodeURIComponent(googleId || 'none')}`, {
  key: `google-live-${googleId || 'none'}`,
  server: false,
  lazy: true,
  immediate: hasGoogle,
  default: () => ({ available: false })
})
// 후기는 화면이 열린 뒤에 불러오므로, 처음 그릴 때는 서버·브라우저가 같은 "불러오는 중" 문구를 보여 줍니다(하이드레이션 불일치 방지).
const liveReady = ref(false)
onMounted(() => { liveReady.value = true })
const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n)
const googleReviewsUrl = computed(() => (isGoogle ? googleOpenUrl : '') || live.value?.mapsUrl || '')
const creditNames = [...new Set((business.photoCredits ?? []).filter(Boolean))]

// 이 업체에 달린 후기 개수 (가져온 업체는 라자 후기를 받지 않아요)
const { data: reviewData } = isExternal
  ? { data: ref({ total: 0 }) }
  : await useFetch<{ total: number }>('/api/community/posts', { key: `reviews-${business.slug}`, headers: useRequestHeaders(['cookie']), query: { board: 'review', business: business.slug, limit: 1 }, default: () => ({ total: 0 }) })
const reviewCount = computed(() => reviewData.value?.total ?? 0)

const checkedOn = business.updatedAt
  ? new Date(business.updatedAt).toLocaleDateString('ko-KR', { timeZone: 'Asia/Vientiane', year: 'numeric', month: 'long', day: 'numeric' })
  : ''

// 탐색 화면에서 왔으면 뒤로 가서 지도·목록 상태를 그대로 복원합니다.
function back() {
  if (router.options.history.state?.back) router.back()
  else navigateTo('/businesses')
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.add({ title: '연락처를 복사했어요', color: 'success' })
  } catch {
    toast.add({ title: '복사하지 못했어요', description: text, color: 'warning' })
  }
}

// 회원전용·KTV·구글/OSM에서 가져온 업체는 검색에 나가지 않습니다. (사이트맵에서도 뺍니다)
const indexable = !(business.category === 'members' || business.category === 'ktv' || isExternal)
if (indexable) useCanonical()
const jsonLd = indexable ? businessJsonLd(business) : null
if (jsonLd) {
  useHead({
    script: [
      { type: 'application/ld+json', innerHTML: jsonLdScript(jsonLd) },
      { type: 'application/ld+json', innerHTML: jsonLdScript(breadcrumbJsonLd([['라자', '/'], ['업체', '/businesses'], [business.name, `/businesses/${business.slug}`]])) }
    ]
  })
}

useSeoMeta({
  title: `${business.name} · 라자`,
  description: business.description || `${business.name} · ${category?.label ?? ''} · ${business.area || '비엔티안'}`,
  ...(indexable ? {} : { robots: 'noindex' }),
  ...(business.photos?.length ? { ogImage: `https://laja.joybox.day/api/photos/${business.photos[0]}` } : {})
})

const actionCount = locked ? 1 : [!!directions, !!contact, isGoogle ? !!googleOpenUrl : !isOsm].filter(Boolean).length
</script>

<template>
  <div class="min-h-dvh bg-default" :style="{ paddingBottom: actionCount ? 'calc(88px + env(safe-area-inset-bottom, 0px))' : '24px' }">
    <!-- 상단: 뒤로가기와 업체명 -->
    <header
      class="sticky top-0 z-30 flex items-center gap-1 border-b border-default bg-default px-2"
      style="height: calc(56px + env(safe-area-inset-top, 0px)); padding-top: env(safe-area-inset-top, 0px)"
    >
      <button type="button" class="grid size-11 shrink-0 place-items-center rounded-md text-highlighted" aria-label="뒤로가기" @click="back">
        <AppIcon name="back" class="size-7" />
      </button>
      <p class="min-w-0 flex-1 truncate text-[1.0625rem] font-bold text-highlighted">
        {{ business.name }}
      </p>
    </header>

    <!-- 실제 업체 사진이 아직 없으면 업종 아이콘을 보여 줍니다. -->
    <PhotoGallery v-if="business.photos?.length" :photos="business.photos" :name="business.name" />
    <p v-if="business.photoCredits?.length && business.photos?.length" class="px-4 pt-2 text-[0.75rem] leading-snug text-muted sm:px-5">
      사진 출처: Google 지도<template v-if="creditNames.length"> · {{ creditNames.join(', ') }}</template>
    </p>
    <img v-if="!business.photos?.length && business.category !== 'ktv'" :src="`/images/categories/${business.category}.jpg`" :alt="`${category?.label} 업종 대표 이미지`" width="1200" height="675" class="aspect-video w-full object-cover">
    <div v-else-if="!business.photos?.length" class="grid aspect-video w-full place-items-center bg-tone-sun">
      <img :src="category?.emoji" alt="" class="size-28">
    </div>

    <div class="px-4 pt-5 sm:px-5">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center gap-1 rounded-md bg-primary/10 px-3 py-1 text-[0.8125rem] font-bold text-primary">
          <span aria-hidden="true">{{ catEmoji }}</span>{{ category?.label }}
        </span>
        <span v-if="business.sponsored" class="inline-flex items-center gap-1 rounded-md bg-gold-50 px-3 py-1 text-[0.8125rem] font-bold text-gold-700">
          <span aria-hidden="true">⭐</span>광고
        </span>
      </div>
      <h1 data-page-title tabindex="-1" class="mt-2 text-[1.75rem] font-bold leading-tight text-highlighted [text-wrap:balance]">
        {{ business.name }}
      </h1>
      <p v-if="!locked" class="mt-1.5 flex items-center gap-1 text-[0.9375rem] text-muted">
        <span aria-hidden="true">📍</span>{{ business.area || '비엔티안' }}
      </p>
      <p v-if="business.googleRating != null" class="mt-1 text-[1rem] font-bold text-highlighted">
        <span aria-hidden="true">★</span> {{ business.googleRating.toFixed(1) }}
        <span class="font-normal text-muted">· 구글 후기 {{ business.googleRatingCount ?? 0 }}개</span>
      </p>

      <!-- KTV 업체를 로그인하지 않고 볼 때: 이름과 사진만 보이고 나머지는 로그인 안내 -->
      <section v-if="locked" class="card mt-5 p-5 text-center" aria-labelledby="lock-title">
        <p class="text-[2rem]" aria-hidden="true">
          🔒
        </p>
        <h2 id="lock-title" class="mt-1 text-[1.25rem] font-extrabold text-highlighted">
          회원에게만 보여 드려요
        </h2>
        <p class="mt-2 text-[0.9375rem] leading-relaxed text-muted">
          주소·영업시간·연락처·소개·후기는 로그인한 회원에게만 공개돼요. 가게 이름과 사진은 누구나 볼 수 있어요.
        </p>
        <div class="mt-4 flex flex-wrap justify-center gap-2">
          <UButton color="primary" variant="solid" size="lg" :to="loginTo">
            로그인하고 정보 보기
          </UButton>
          <UButton color="neutral" variant="outline" size="lg" :to="{ path: '/signup' }">
            회원가입
          </UButton>
        </div>
      </section>

      <template v-if="!locked">
      <section class="card mt-5 overflow-hidden" aria-labelledby="info-title">
        <h2 id="info-title" class="flex items-center gap-2 px-4 pt-4 text-[1.125rem] font-bold text-highlighted">
          <span aria-hidden="true">🧭</span>업체 정보
        </h2>
        <ul class="mt-2 divide-y divide-default">
          <li v-if="business.address" class="flex gap-3 px-4 py-3">
            <span class="grid size-10 shrink-0 place-items-center rounded-md bg-primary/10 text-[1.25rem]" aria-hidden="true">📍</span>
            <div class="min-w-0 flex-1">
              <p class="text-[0.8125rem] text-muted">
                주소
              </p>
              <p class="break-words text-[1rem] leading-snug text-highlighted">
                {{ business.address }}
              </p>
              <button type="button" class="mt-1 inline-flex min-h-11 items-center gap-1 text-[0.875rem] font-bold text-primary underline underline-offset-4" @click="copy(business.address!)">
                <span aria-hidden="true">📋</span>주소 복사
              </button>
            </div>
          </li>
          <!-- 영업시간은 확인된 업체만 보여 줍니다. 없으면 이 줄 자체를 생략합니다. -->
          <li v-if="business.hours" class="flex gap-3 px-4 py-3">
            <span class="grid size-10 shrink-0 place-items-center rounded-md bg-primary/10 text-[1.25rem]" aria-hidden="true">🕒</span>
            <div class="min-w-0 flex-1">
              <p class="text-[0.8125rem] text-muted">
                영업시간
              </p>
              <p class="text-[1rem] text-highlighted">
                {{ business.hours }}
              </p>
            </div>
          </li>
        </ul>
        <p v-if="isGoogle" class="border-t border-default bg-muted px-4 py-3 text-[0.875rem] leading-relaxed text-muted">
          구글 지도에서 가져온 업체예요. 라자에서는 예약을 받지 않으니 업체에 직접 연락해 주세요.
        </p>
        <p v-else-if="isOsm" class="border-t border-default bg-muted px-4 py-3 text-[0.875rem] leading-relaxed text-muted">
          OpenStreetMap에 올라 있는 정보로 만든 업체예요. 라자에서는 예약을 받지 않으니 업체에 직접 연락해 주세요. 전화번호와 영업시간은 오래됐을 수 있어요.
          <span class="mt-1 block text-[0.8125rem]">자료 출처: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" class="font-bold text-primary underline underline-offset-2">OpenStreetMap</a> 기여자 (ODbL)</span>
        </p>
      </section>

      <!-- 연락처: 로고 아이콘만 한 줄, 누르면 아이디와 복사 버튼 -->
      <section class="card mt-3 p-4" aria-labelledby="contact-title">
        <h2 id="contact-title" class="flex items-center gap-2 text-[1.125rem] font-extrabold text-highlighted">
          <span aria-hidden="true">📞</span>연락처
        </h2>
        <ContactIcons v-if="contacts.length" :items="contacts" class="mt-3" />
        <p v-else class="mt-2 text-[1rem] text-muted">
          등록된 연락처가 없어요
        </p>
      </section>

      <section v-if="business.description" class="card mt-3 p-4" aria-labelledby="intro-title">
        <h2 id="intro-title" class="flex items-center gap-2 text-[1.125rem] font-bold text-highlighted">
          <span aria-hidden="true">✨</span>소개
        </h2>
        <p class="mt-2 text-[1rem] leading-relaxed text-highlighted">
          {{ business.description }}
        </p>
      </section>

      <!-- 구글 평점·후기 (구글이 보여 주는 최근 후기 최대 5개를 그때그때 불러옵니다) -->
      <section v-if="hasGoogle" class="card mt-3 p-4" aria-labelledby="g-title">
        <h2 id="g-title" class="flex items-center gap-2 text-[1.125rem] font-extrabold text-highlighted">
          <span aria-hidden="true">⭐</span>구글 평점·후기
        </h2>
        <p class="mt-1 text-[0.9375rem] text-muted">
          <template v-if="business.googleRating != null">★ {{ business.googleRating.toFixed(1) }} · 후기 {{ business.googleRatingCount ?? 0 }}개 (구글 기준)</template>
          <template v-else>구글에 등록된 평점이 아직 없어요.</template>
        </p>
        <p v-if="!liveReady || livePending" class="mt-3 text-[0.9375rem] text-muted" role="status">
          후기를 불러오는 중이에요…
        </p>
        <template v-else-if="live?.available">
          <ul v-if="live.reviews?.length" class="mt-3 divide-y divide-default">
            <li v-for="(r, i) in live.reviews" :key="i" class="py-3">
              <p class="flex flex-wrap items-center gap-x-2 text-[0.875rem]">
                <a v-if="r.authorUrl" :href="r.authorUrl" target="_blank" rel="noopener noreferrer" class="font-bold text-highlighted underline underline-offset-2">{{ r.author }}</a>
                <span v-else class="font-bold text-highlighted">{{ r.author }}</span>
                <span class="text-gold-700" :aria-label="`별 5개 중 ${r.rating}개`">{{ stars(r.rating) }}</span>
                <span v-if="r.when" class="text-muted">{{ r.when }}</span>
              </p>
              <p v-if="r.text" class="mt-1 whitespace-pre-line break-words text-[0.9375rem] leading-relaxed text-highlighted">
                {{ r.text }}
              </p>
            </li>
          </ul>
          <p v-else class="mt-3 text-[0.9375rem] text-muted">
            {{ (business.googleRatingCount ?? 0) > 0 ? '지금은 후기 내용을 불러오지 못했어요. 구글 지도에서 확인해 주세요.' : '구글에 올라온 후기 글이 아직 없어요.' }}
          </p>
          <div v-if="live.hours?.length" class="mt-3">
            <p class="text-[0.8125rem] font-bold text-muted">
              영업시간 (구글 기준)
            </p>
            <ul class="mt-1 text-[0.875rem] text-highlighted">
              <li v-for="h in live.hours" :key="h">
                {{ h }}
              </li>
            </ul>
          </div>
        </template>
        <p v-else class="mt-3 text-[0.9375rem] text-muted">
          {{ live?.message || '후기를 지금은 불러올 수 없어요. 구글 지도에서 확인해 주세요.' }}
        </p>
        <p class="mt-3 text-[0.8125rem] leading-relaxed text-muted">
          구글이 알려 주는 최근 후기 최대 5개만 보여 드려요. 전체 후기는 구글 지도에서 볼 수 있어요. 후기와 평점은 Google 이용자가 작성한 것이며 라자와는 관계가 없어요.
        </p>
        <UButton v-if="googleReviewsUrl" class="mt-2" color="neutral" variant="outline" size="md" :href="googleReviewsUrl" target="_blank" rel="noopener">
          <span aria-hidden="true">🔎</span>구글 지도에서 모든 후기 보기
        </UButton>
        <p class="mt-3 text-[0.75rem] font-bold text-muted">
          Google 지도 제공
        </p>
      </section>

      <section v-if="!isExternal" class="card mt-3 p-4" aria-labelledby="rv-title">
        <h2 id="rv-title" class="flex items-center gap-2 text-[1.125rem] font-extrabold text-highlighted">
          <span aria-hidden="true">⭐</span>후기
        </h2>
        <p class="mt-1 text-[0.9375rem] text-muted">
          {{ reviewCount ? `이용한 분들의 후기가 ${reviewCount}개 있어요.` : '아직 후기가 없어요. 다녀오셨다면 첫 후기를 남겨 주세요.' }}
        </p>
        <div class="mt-3 flex flex-wrap gap-2">
          <UButton color="neutral" variant="outline" size="md" v-if="reviewCount" :to="{ path: '/community', query: { board: 'review', business: business.slug } }">
            후기 보기
          </UButton>
          <UButton color="primary" variant="solid" size="md" :to="{ path: '/community/write', query: { board: 'review', business: business.slug } }">
            <span aria-hidden="true">✏️</span>후기 쓰기
          </UButton>
        </div>
      </section>

      <section v-if="embedUrl" class="card mt-3 overflow-hidden" aria-labelledby="loc-title">
        <h2 id="loc-title" class="flex items-center gap-2 px-4 pt-4 text-[1.125rem] font-bold text-highlighted">
          <span aria-hidden="true">🗺️</span>위치 안내
        </h2>
        <iframe
          :src="embedUrl"
          :title="`${business.name} 위치 지도`"
          class="mt-3 h-64 w-full border-0"
          loading="lazy"
          referrerpolicy="no-referrer"
        />
        <div class="flex flex-wrap items-center gap-x-3 px-4 py-3">
          <a v-if="googleOpenUrl" :href="googleOpenUrl" target="_blank" rel="noopener" class="inline-flex min-h-11 items-center gap-1 font-bold text-primary underline underline-offset-2">
            <span aria-hidden="true">🔎</span>
            구글 지도에서 열기
          </a>
          <a v-if="osmUrl" :href="osmUrl" target="_blank" rel="noopener" class="inline-flex min-h-11 items-center gap-1 font-bold text-primary underline underline-offset-2">
            <span aria-hidden="true">🗺️</span>
            OpenStreetMap에서 보기·고치기
          </a>
          <p class="text-[0.8125rem] leading-snug text-muted">
            지도 위치는 실제와 조금 다를 수 있어요. 방문 전에 업체에 확인해 주세요.
          </p>
        </div>
      </section>

      <!-- 정보 확인일과 수정 제안 -->
      <p class="mt-4 text-[0.8125rem] leading-relaxed text-muted">
        <template v-if="checkedOn"><span aria-hidden="true">🗓️ </span>{{ isGoogle ? '구글에서 불러온 날' : isOsm ? 'OpenStreetMap에서 불러온 날' : '정보 확인일' }} {{ checkedOn }}. </template>
        <template v-if="isGoogle">정보가 다르면 구글 지도에서 수정을 제안할 수 있어요.</template>
        <template v-else-if="isOsm">정보가 다르면 OpenStreetMap에서 누구나 고칠 수 있어요.</template>
        <template v-else>정보가 다르거나 바뀌었나요?</template>
        <NuxtLink v-if="!isExternal" :to="{ path: '/advertise', query: { type: 'correction', company: business.name }, hash: '#inquiry' }" class="inline-flex min-h-11 items-center font-bold text-primary underline underline-offset-2">정보 수정 요청하기</NuxtLink>
      </p>
      </template>
    </div>

    <!-- 하단 고정 행동 바 -->
    <div
      v-if="actionCount"
      class="fixed bottom-0 left-1/2 z-40 w-full max-w-[560px] -translate-x-1/2 border-t border-default bg-default px-4 pt-3"
      style="padding-bottom: calc(12px + env(safe-area-inset-bottom, 0px))"
    >
      <div class="grid gap-2" style="grid-template-columns: repeat(auto-fit, minmax(6.5rem, 1fr))">
        <UButton color="neutral" variant="outline" size="lg" class="min-w-0 px-2 text-[0.9375rem]" v-if="directions" :href="directions" target="_blank" rel="noopener">
          <AppIcon name="compass" class="size-5" />
          길찾기
        </UButton>
        <template v-if="contact">
          <UButton color="neutral" variant="outline" size="lg" class="min-w-0 px-2 text-[0.9375rem]" v-if="contact.kind === 'tel'" :href="contact.href">
            <SnsIcon :type="firstType" class="size-5" />
            {{ contact.label }}
          </UButton>
          <UButton color="neutral" variant="outline" size="lg" class="min-w-0 px-2 text-[0.9375rem]" v-else-if="contact.kind === 'link'" :href="contact.href" target="_blank" rel="noopener">
            <SnsIcon :type="firstType" class="size-5" />
            {{ contact.label }}
          </UButton>
          <UButton color="neutral" variant="outline" size="lg" class="min-w-0 px-2 text-[0.9375rem]" v-else type="button"  @click="copy(contact.text)">
            <SnsIcon :type="firstType" class="size-5" />
            {{ contact.label }}
          </UButton>
        </template>
        <UButton v-if="locked" color="primary" variant="solid" size="lg" class="min-w-0 px-2 text-[0.9375rem]" :to="loginTo">
          <span aria-hidden="true">🔒</span>
          로그인하고 정보 보기
        </UButton>
        <UButton v-else-if="isGoogle && googleOpenUrl" color="primary" variant="solid" size="lg" class="min-w-0 px-2 text-[0.9375rem]" :href="googleOpenUrl" target="_blank" rel="noopener">
          <span aria-hidden="true">🔎</span>
          구글 지도
        </UButton>
        <UButton v-else-if="!isExternal" color="primary" variant="solid" size="lg" class="min-w-0 px-2 text-[0.9375rem]" :to="{ path: '/reserve', query: { business: business.slug } }">
          <span aria-hidden="true">📅</span>
          예약 요청
        </UButton>
      </div>
    </div>
  </div>
</template>
