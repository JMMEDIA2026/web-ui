<script setup lang="ts">
// 협력업체: 내 업체 소개·영업시간·연락처와 사진을 직접 관리합니다.
// 업체 이름·분류·공개 여부·위치(좌표)는 라자 운영팀이 관리해요.
definePageMeta({ layout: 'admin', middleware: 'partner-auth' })
useSeoMeta({ title: '내 업체 정보 · 라자 협력업체' })

interface Biz {
  id: string
  name: string
  category: string
  area: string
  address: string
  description: string
  hours: string
  contact: string
  map_url: string
  active: number
  photo_ids: string | null
}

const api = useApi('partner')
const toast = useToast()
const rows = ref<Biz[]>([])
const loading = ref(true)
const drafts = reactive<Record<string, { description: string, hours: string, address: string, contact: string, mapUrl: string }>>({})
const savingId = ref('')

async function load() {
  loading.value = true
  try {
    rows.value = await api<Biz[]>('/businesses')
    for (const b of rows.value) {
      drafts[b.id] = { description: b.description, hours: b.hours, address: b.address, contact: b.contact, mapUrl: b.map_url }
    }
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function save(b: Biz) {
  const d = drafts[b.id]
  if (!d) return
  savingId.value = b.id
  try {
    await api(`/businesses/${b.id}`, { method: 'PATCH', body: { description: d.description, hours: d.hours, address: d.address, contact: d.contact, mapUrl: d.mapUrl } })
    toast.add({ title: '저장했어요', color: 'success' })
    await load()
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    savingId.value = ''
  }
}

// ---- 사진: 올리기 전에 브라우저에서 줄입니다(큰 사진 1600px, 작은 사진 16:9) ----
const MAX_PHOTOS = 12
const uploadingId = ref('')
const deleteTarget = ref('')
const photosOf = (b: Biz) => (b.photo_ids ? b.photo_ids.split(',') : [])

async function uploadPhotos(b: Biz, e: Event) {
  const input = e.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (!files.length) return
  const room = MAX_PHOTOS - photosOf(b).length
  if (room <= 0) {
    toast.add({ title: `사진은 ${MAX_PHOTOS}장까지 올릴 수 있어요`, color: 'warning' })
    return
  }
  uploadingId.value = b.id
  let done = 0
  for (const f of files.slice(0, room)) {
    if (!f.type.startsWith('image/')) {
      toast.add({ title: `${f.name}: 이미지 파일이 아니에요`, color: 'error' })
      continue
    }
    try {
      const full = await shrinkImage(f, FULL_MAX_SIDE, FULL_MAX_CHARS)
      const thumb = await cropThumb(f)
      await api(`/businesses/${b.id}/photos`, { method: 'POST', body: { full, thumb } })
      done++
    } catch (err) {
      toast.add({ title: `${f.name}: ${errorMessage(err, '올리지 못했어요')}`, color: 'error' })
    }
  }
  if (files.length > room) toast.add({ title: `${MAX_PHOTOS}장까지만 올릴 수 있어 ${files.length - room}장은 건너뛰었어요`, color: 'warning' })
  uploadingId.value = ''
  if (done) toast.add({ title: `사진 ${done}장을 올렸어요`, color: 'success' })
  await load()
}

async function setCover(photoId: string) {
  try {
    await api(`/photos/${photoId}/cover`, { method: 'POST' })
    toast.add({ title: '대표(썸네일) 사진으로 지정했어요', color: 'success' })
    await load()
  } catch (err) {
    toast.add({ title: errorMessage(err), color: 'error' })
  }
}

// 실수로 지우지 않도록 한 번 더 눌러야 삭제돼요.
async function removePhoto(photoId: string) {
  if (deleteTarget.value !== photoId) {
    deleteTarget.value = photoId
    setTimeout(() => { if (deleteTarget.value === photoId) deleteTarget.value = '' }, 4000)
    return
  }
  deleteTarget.value = ''
  try {
    await api(`/photos/${photoId}`, { method: 'DELETE' })
    toast.add({ title: '사진을 삭제했어요', color: 'success' })
    await load()
  } catch (err) {
    toast.add({ title: errorMessage(err), color: 'error' })
  }
}
</script>

<template>
  <UContainer class="py-8">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-2xl font-extrabold text-highlighted">
        내 업체 정보
      </h1>
      <UButton to="/partner" label="예약 확인으로" color="neutral" variant="outline" size="sm" icon="i-lucide-calendar-check" />
    </div>
    <p class="mt-1 text-sm text-muted">
      소개·영업시간·연락처와 사진을 직접 올리고 고칠 수 있어요. 이름·분류·위치는 라자 운영팀이 관리해요. 저장하면 공개 중인 업체는 바로 사이트에 반영돼요.
    </p>

    <div v-if="rows.length" class="mt-5 flex flex-col gap-6">
      <section v-for="b in rows" :key="b.id" class="box3d border border-default bg-default p-4" :aria-labelledby="`biz-${b.id}`">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <h2 :id="`biz-${b.id}`" class="text-lg font-extrabold text-highlighted">
            {{ b.name }}
          </h2>
          <UBadge :label="b.active ? '공개 중' : '비공개(운영팀 확인 중)'" :color="b.active ? 'success' : 'neutral'" variant="subtle" />
        </div>

        <label :for="`d-${b.id}`" class="mt-4 block text-sm font-bold text-highlighted">소개 (500자까지)</label>
        <textarea :id="`d-${b.id}`" v-model="drafts[b.id]!.description" rows="4" maxlength="500" class="mt-2 w-full border border-default bg-default px-3 py-2.5 text-base" />

        <label :for="`h-${b.id}`" class="mt-4 block text-sm font-bold text-highlighted">영업시간</label>
        <input :id="`h-${b.id}`" v-model="drafts[b.id]!.hours" type="text" maxlength="200" placeholder="예: 매일 10:00~22:00 (일요일 휴무)" class="mt-2 w-full border border-default bg-default px-3 py-2.5 text-base">

        <label :for="`a-${b.id}`" class="mt-4 block text-sm font-bold text-highlighted">주소</label>
        <input :id="`a-${b.id}`" v-model="drafts[b.id]!.address" type="text" maxlength="200" class="mt-2 w-full border border-default bg-default px-3 py-2.5 text-base">

        <p class="mt-4 text-sm font-bold text-highlighted">
          연락처
        </p>
        <ContactEditor v-model="drafts[b.id]!.contact" :id-prefix="`c-${b.id}`" class="mt-1" />

        <label :for="`m-${b.id}`" class="mt-4 block text-sm font-bold text-highlighted">지도 링크 (선택)</label>
        <input :id="`m-${b.id}`" v-model="drafts[b.id]!.mapUrl" type="url" maxlength="500" placeholder="https://" class="mt-2 w-full border border-default bg-default px-3 py-2.5 text-base">

        <UButton label="저장하기" color="primary" class="mt-4" :loading="savingId === b.id" @click="save(b)" />

        <div class="mt-6 border-t border-default pt-4">
          <p class="text-sm font-bold text-highlighted">
            사진 {{ photosOf(b).length }}/{{ MAX_PHOTOS }} · 첫 번째가 대표(썸네일)
          </p>
          <ul v-if="photosOf(b).length" class="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            <li v-for="(pid, i) in photosOf(b)" :key="pid" class="relative">
              <img :src="`/api/photos/${pid}?size=thumb`" :alt="`${b.name} 사진 ${i + 1}`" class="aspect-video w-full border border-default object-cover">
              <div class="mt-1 flex flex-wrap gap-1">
                <UButton v-if="i > 0" label="대표로" size="xs" color="neutral" variant="outline" @click="setCover(pid)" />
                <UButton :label="deleteTarget === pid ? '한 번 더' : '삭제'" size="xs" :color="deleteTarget === pid ? 'error' : 'neutral'" variant="outline" @click="removePhoto(pid)" />
              </div>
            </li>
          </ul>
          <p v-else class="mt-1 text-xs text-muted">
            아직 사진이 없어요. 사진이 없으면 업종 아이콘이 대신 보여요.
          </p>
          <div class="mt-3">
            <input :id="`photo-${b.id}`" type="file" accept="image/*" multiple class="peer sr-only" :disabled="uploadingId === b.id || photosOf(b).length >= MAX_PHOTOS" @change="uploadPhotos(b, $event)">
            <label
              :for="`photo-${b.id}`"
              class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 border border-default bg-default px-3 py-2 text-sm font-bold text-highlighted peer-focus-visible:outline peer-focus-visible:outline-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
            >
              <UIcon name="i-lucide-image-plus" class="size-4" />
              {{ uploadingId === b.id ? '올리는 중…' : '사진 올리기 (여러 장 가능)' }}
            </label>
            <p class="mt-1 text-xs text-muted">
              직접 찍었거나 올릴 권리가 있는 사진만 올려 주세요. 가게 전경, 내부, 간판 사진이 좋아요. 목록 썸네일은 가운데 부분이 보여요. 사진은 자동으로 줄여서 올라가요.
            </p>
          </div>
        </div>
      </section>
    </div>
    <UEmpty
      v-else-if="!loading"
      class="mt-8"
      icon="i-lucide-store"
      title="연결된 업체가 아직 없어요"
      description="라자 운영팀이 내 계정에 업체를 연결하면 여기서 소개와 사진을 관리할 수 있어요."
    />
  </UContainer>
</template>
