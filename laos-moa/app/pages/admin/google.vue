<script setup lang="ts">
import { categories } from '~/data/businesses'
import { hoursKo } from '../../../shared/utils/osm'

definePageMeta({ layout: 'admin', middleware: 'admin-auth' })
useSeoMeta({ title: '구글·OSM 업체 관리 · 라자 관리자' })

interface Summary {
  configured: boolean
  keyHint: string
  enabled: boolean
  dailyLimit: number
  usedToday: number
  staleDays: number
  tableReady: boolean
  counts: { pending: number, review: number, approved: number, hidden: number }
  stale: number
  photos: { saved: number, places: number, none: number, pending: number, pendingApproved: number }
  linked: number
  /** OpenStreetMap 업체: 015-osm-source.sql 적용 여부와 가져온 수 */
  osm?: { ready: boolean, total: number }
}
interface Place {
  id: string
  placeId: string
  /** 가져온 곳: google(구글 지도) / osm(OpenStreetMap) */
  source: 'google' | 'osm'
  hours: string
  /** OSM 업체와 이름이 같은 기존 업체(중복 공개 방지용 표시) */
  duplicateOf: { kind: 'business' | 'google', name: string } | null
  name: string
  category: string
  area: string
  address: string
  phone: string
  mapsUrl: string
  rating: number | null
  ratingCount: number | null
  status: 'pending' | 'review' | 'approved' | 'hidden'
  /** 필수 검토로 보낸 이유 */
  flag: string
  query: string
  fetchedAt: string
  stale: boolean
  photoCount: number
  photoState: 'saved' | 'none' | 'pending'
  businessId: string
  businessName: string
}
interface SearchResult { found: number, added: number, updated: number, skipped: number, pages: number, stoppedBy: string }

const api = useApi('admin')
const toast = useToast()

// 구글에서 가져올 수 있는 분류만 고를 수 있어요 (회원전용·KTV는 제외)
const GOOGLE_CATEGORY_KEYS = ['food', 'mart', 'massage', 'golf', 'hospital', 'school', 'rent', 'job']
const categoryOptions = categories.filter(c => GOOGLE_CATEGORY_KEYS.includes(c.key)).map(c => ({ value: c.key, label: c.label }))
const categoryLabel = Object.fromEntries(categories.map(c => [c.key, c.label])) as Record<string, string>

const PRESETS = [
  { label: '마사지·스파', query: 'massage spa in Vientiane Laos', category: 'massage' },
  { label: '한식당', query: 'Korean restaurant in Vientiane Laos', category: 'food' },
  { label: '한인 마트', query: 'Korean mart grocery in Vientiane Laos', category: 'mart' },
  { label: '병원·약국', query: 'hospital clinic pharmacy in Vientiane Laos', category: 'hospital' },
  { label: '골프', query: 'golf course in Vientiane Laos', category: 'golf' },
  { label: '학교·학원', query: 'international school in Vientiane Laos', category: 'school' },
  { label: '렌트·부동산', query: 'real estate rental agency in Vientiane Laos', category: 'rent' }
]

const loading = ref(true)
const summary = ref<Summary | null>(null)
const places = ref<Place[]>([])
const placesError = ref('')

// 설정 폼
const form = reactive({ enabled: true, dailyLimit: 300, apiKey: '' })
const saving = ref(false)
const testing = ref(false)
const testResult = ref<{ ok: boolean, message: string } | null>(null)

async function loadSummary() {
  const s = await api<Summary>('/google')
  summary.value = s
  form.enabled = s.enabled
  form.dailyLimit = s.dailyLimit
}

async function loadPlaces() {
  placesError.value = ''
  try {
    places.value = await api<Place[]>('/google/places')
  } catch (e) {
    places.value = []
    placesError.value = errorMessage(e)
  }
}

async function load() {
  loading.value = true
  try {
    await loadSummary()
    await loadPlaces()
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    loading.value = false
  }
}
onMounted(load)

async function saveConfig(extra: { clearKey?: boolean } = {}) {
  saving.value = true
  try {
    await api('/google', {
      method: 'PUT',
      body: {
        enabled: form.enabled,
        dailyLimit: Number(form.dailyLimit),
        ...(form.apiKey.trim() ? { apiKey: form.apiKey.trim() } : {}),
        ...(extra.clearKey ? { clearKey: true } : {})
      }
    })
    form.apiKey = ''
    testResult.value = null
    await loadSummary()
    toast.add({ title: extra.clearKey ? '저장된 API 키를 지웠습니다' : '구글 설정을 저장했습니다', color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    saving.value = false
  }
}

async function removeKey() {
  if (!confirm('저장된 API 키를 지울까요? 이미 가져온 업체는 그대로 있지만, 후기를 불러오거나 새로 가져올 수 없게 돼요.')) return
  await saveConfig({ clearKey: true })
}

async function runTest() {
  testing.value = true
  testResult.value = null
  try {
    testResult.value = await api<{ ok: boolean, message: string }>('/google/test', { method: 'POST' })
    await loadSummary()
  } catch (e) {
    testResult.value = { ok: false, message: errorMessage(e) }
  } finally {
    testing.value = false
  }
}

// ---------- 가져오기 ----------
const importing = ref(false)
const importLog = ref<string[]>([])
const custom = reactive({ query: '', category: 'massage', area: '비엔티안', pages: 2 })

function describe(r: SearchResult) {
  const parts = [`${r.found}곳 찾음`, `새로 ${r.added}곳`, `갱신 ${r.updated}곳`]
  if (r.skipped) parts.push(`폐업 ${r.skipped}곳 제외`)
  if (r.stoppedBy) parts.push(`중간에 멈춤: ${r.stoppedBy}`)
  return parts.join(' · ')
}

async function runSearch(query: string, category: string, area: string, pages: number, label: string) {
  const r = await api<SearchResult>('/google/search', { method: 'POST', body: { query, category, area, pages } })
  importLog.value.unshift(`${label}: ${describe(r)}`)
  return r
}

async function importOne(p: { label: string, query: string, category: string }) {
  if (importing.value) return
  importing.value = true
  try {
    await runSearch(p.query, p.category, '비엔티안', 2, p.label)
    await Promise.all([loadSummary(), loadPlaces()])
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    importing.value = false
  }
}

async function importAll() {
  if (importing.value) return
  if (!confirm(`분류 ${PRESETS.length}가지를 한 번에 가져올까요?\n구글에 요청이 약 ${PRESETS.length * 2}번 나가요(분류마다 최대 2쪽). 하루 한도를 넘으면 멈춰요.`)) return
  importing.value = true
  importLog.value = []
  try {
    for (const p of PRESETS) {
      await runSearch(p.query, p.category, '비엔티안', 2, p.label)
    }
    toast.add({ title: '가져오기를 마쳤습니다. 아래에서 검토해 공개해 주세요', color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    importing.value = false
    await Promise.all([loadSummary(), loadPlaces()]).catch(() => {})
  }
}

async function importCustom() {
  if (importing.value) return
  if (custom.query.trim().length < 2) {
    toast.add({ title: '검색어를 두 글자 이상 적어 주세요', color: 'warning' })
    return
  }
  importing.value = true
  try {
    await runSearch(custom.query.trim(), custom.category, custom.area.trim() || '비엔티안', Number(custom.pages) || 1, `"${custom.query.trim()}"`)
    await Promise.all([loadSummary(), loadPlaces()])
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    importing.value = false
  }
}

// ---------- 사진 ----------
// 구글 사진을 받아 DB에 저장합니다. (구글 이용약관은 저장을 허용하지 않아요. 운영자가 위험을 알고 쓰는 기능이고, 아래 "모두 지우기"로 되돌릴 수 있어요)
const photoRunning = ref(false)
const photoLog = ref('')

async function importPhotos() {
  if (photoRunning.value || !summary.value) return
  const pending = summary.value.photos.pendingApproved
  if (!pending) {
    toast.add({ title: '사진을 받을 공개 업체가 없어요. 먼저 업체를 공개해 주세요', color: 'warning' })
    return
  }
  const room = summary.value.dailyLimit ? Math.max(0, summary.value.dailyLimit - summary.value.usedToday) : 99999
  if (!confirm(
    `공개 중인 ${pending}곳의 사진(업체당 최대 3장)을 구글에서 받아 DB에 저장할까요?\n`
    + `구글 요청이 최대 ${pending * 4}번 나가요(업체당 최대 4번). 오늘 남은 한도는 ${room >= 99999 ? '제한 없음' : room + '번'}이고, 넘으면 멈춰요.\n\n`
    + '※ 구글 이용약관은 사진 저장을 허용하지 않아요. 구글이 키나 프로젝트를 정지할 위험이 있어요.'
  )) return
  photoRunning.value = true
  const total = { places: 0, photos: 0, noPhoto: 0 }
  try {
    for (let i = 0; i < 60; i++) {
      const r = await api<{ places: number, photos: number, noPhoto: number, remaining: number, stoppedBy: string }>('/google/photos', { method: 'POST', body: { limit: 4, scope: 'approved' } })
      total.places += r.places
      total.photos += r.photos
      total.noPhoto += r.noPhoto
      photoLog.value = `${total.places}곳 처리 · 사진 ${total.photos}장 저장 · 사진 없는 업체 ${total.noPhoto}곳 · 남은 업체 ${r.remaining}곳`
      if (r.stoppedBy) {
        toast.add({ title: `멈췄어요: ${r.stoppedBy}`, color: 'warning' })
        break
      }
      if (!r.remaining || !r.places) break
    }
    toast.add({ title: `사진 ${total.photos}장을 저장했습니다`, color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    photoRunning.value = false
    await Promise.all([loadSummary(), loadPlaces()]).catch(() => {})
  }
}

// 고른 업체의 사진만 받기(이미 받은 업체는 새로 받아 바꿉니다)
async function fetchPhotosFor() {
  // 구글 업체만 사진을 받을 수 있어요(OSM 업체는 제외).
  const ids = [...selected.value].filter(id => places.value.find(p => p.id === id)?.source !== 'osm')
  if (selected.value.size && !ids.length) { toast.add({ title: 'OSM 업체는 구글에서 사진을 받을 수 없어요. 우리 업체로 등록한 뒤 업체 관리에서 사진을 올려 주세요', color: 'warning' }); return }
  if (!ids.length || photoRunning.value) return
  const redo = places.value.filter(p => selected.value.has(p.id) && p.photoState === 'saved').length
  if (!confirm(
    `고른 ${ids.length}곳의 사진을 구글에서 받아 저장할까요?\n구글 요청이 최대 ${ids.length * 4}번 나가요.`
    + (redo ? `\n이미 사진을 받은 ${redo}곳은 새로 받은 사진으로 바꿔요.` : '')
    + '\n\n※ 구글 이용약관은 사진 저장을 허용하지 않아요.'
  )) return
  photoRunning.value = true
  let photos = 0
  try {
    for (let i = 0; i < ids.length; i += 4) {
      const r = await api<{ photos: number, stoppedBy: string }>('/google/photos', { method: 'POST', body: { ids: ids.slice(i, i + 4) } })
      photos += r.photos
      if (r.stoppedBy) { toast.add({ title: `멈췄어요: ${r.stoppedBy}`, color: 'warning' }); break }
    }
    toast.add({ title: `사진 ${photos}장을 저장했습니다`, color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    photoRunning.value = false
    await Promise.all([loadSummary(), loadPlaces()]).catch(() => {})
  }
}

async function clearPhotos() {
  if (!summary.value?.photos.saved) return
  if (!confirm(`저장해 둔 구글 사진 ${summary.value.photos.saved}장을 모두 지울까요? 업체는 그대로 남고, 사진은 다시 받을 수 있어요.`)) return
  try {
    const r = await api<{ deleted: number }>('/google/photos', { method: 'DELETE' })
    photoLog.value = ''
    toast.add({ title: `사진 ${r.deleted}장을 지웠습니다`, color: 'success' })
    await Promise.all([loadSummary(), loadPlaces()])
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  }
}

// ---------- 목록 관리 ----------
const statusTabs = [
  { key: 'all', label: '전체' },
  { key: 'review', label: '필수 검토' },
  { key: 'pending', label: '검토 대기' },
  { key: 'approved', label: '공개' },
  { key: 'hidden', label: '숨김' }
] as const
const statusFilter = ref<(typeof statusTabs)[number]['key']>('pending')
// 가져온 곳으로 나눠 보기: 전체 / 구글 지도 / OpenStreetMap
const sourceTabs = [
  { key: 'all', label: '전체' },
  { key: 'google', label: '구글 지도' },
  { key: 'osm', label: 'OpenStreetMap' }
] as const
const sourceFilter = ref<(typeof sourceTabs)[number]['key']>('all')
const inSource = (p: Place) => sourceFilter.value === 'all' || p.source === sourceFilter.value
const sourceCount = (k: string) => k === 'all' ? places.value.length : places.value.filter(p => p.source === k).length
const statusCount = (k: string) => places.value.filter(p => inSource(p) && (k === 'all' || p.status === k)).length
const categoryFilter = ref('')
const term = ref('')
const selected = ref<Set<string>>(new Set())
const busy = ref(false)

const statusLabel: Record<string, string> = { pending: '검토 대기', review: '필수 검토', approved: '공개', hidden: '숨김' }

// 사진 상태로 나눠 보기: 받아 둠 / 받아 봤지만 구글에 없음 / 아직 안 받음
const photoTabs = [
  { key: 'all', label: '사진 전체' },
  { key: 'saved', label: '사진 받음' },
  { key: 'none', label: '구글에 사진 없음' },
  { key: 'pending', label: '아직 안 받음' }
] as const
const photoFilter = ref<(typeof photoTabs)[number]['key']>('all')
const photoCountOf = (k: string) => k === 'all' ? places.value.length : places.value.filter(p => p.photoState === k).length
const photoStateLabel: Record<string, string> = { saved: '사진 받음', none: '구글에 사진 없음', pending: '아직 안 받음' }

// 우리 업체와 연결 (나중에 구글 평점·후기·사진을 우리 업체에 붙일 때 씁니다)
const myBusinesses = ref<{ id: string, name: string, category: string }[]>([])
async function loadBusinesses() {
  try {
    const rows = await api<{ id: string, name: string, category: string }[]>('/businesses')
    myBusinesses.value = rows.filter(b => b.category !== 'ktv' && b.category !== 'members')
  } catch {
    myBusinesses.value = []
  }
}
onMounted(loadBusinesses)

// 구글 업체를 우리 업체(비공개 초안)로 등록하고 연결 → 업체 관리에서 사진·소개를 채웁니다.
async function promote(p: Place) {
  if (busy.value) return
  if (!confirm(
    `"${p.name}"을(를) 라자 업체로 등록할까요?\n\n`
    + '- 이름·분류·지역·주소·전화번호로 비공개 초안 업체를 만들고 이 구글 업체를 연결해요.\n'
    + '- 평점·후기는 연결로 이어지고, 구글 사진·좌표는 복사하지 않아요.\n'
    + '- 만든 뒤 업체 관리에서 정보를 직접 확인해 고치고, 사진·소개를 채워 공개해 주세요.'
  )) return
  busy.value = true
  try {
    const r = await api<{ businessId: string }>(`/google/places/${p.id}/promote`, { method: 'POST' })
    toast.add({ title: '업체 초안을 만들었어요. 업체 관리에서 사진·소개를 채워 공개해 주세요', color: 'success' })
    await navigateTo(`/admin/businesses?biz=${encodeURIComponent(r.businessId)}`)
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
    busy.value = false
  }
}

async function linkBusiness(p: Place, businessId: string) {
  busy.value = true
  try {
    await api(`/google/places/${p.id}`, { method: 'PATCH', body: { businessId } })
    p.businessId = businessId
    p.businessName = myBusinesses.value.find(b => b.id === businessId)?.name ?? ''
    await loadSummary()
    toast.add({ title: businessId ? `"${p.businessName}"에 연결했습니다. 사이트에서는 구글 업체가 따로 나오지 않고 이 업체에 구글 평점·후기가 붙어요` : '연결을 풀었습니다', color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
    await loadPlaces()
  } finally {
    busy.value = false
  }
}

const filtered = computed(() => {
  const t = term.value.trim().toLowerCase()
  return places.value.filter(p =>
    inSource(p)
    && (statusFilter.value === 'all' || p.status === statusFilter.value)
    && (photoFilter.value === 'all' || p.photoState === photoFilter.value)
    && (!categoryFilter.value || p.category === categoryFilter.value)
    && (!t || `${p.name} ${p.address}`.toLowerCase().includes(t))
  )
})

watch([sourceFilter, statusFilter, photoFilter, categoryFilter, term], () => { selected.value = new Set() })

const allChecked = computed(() => filtered.value.length > 0 && filtered.value.every(p => selected.value.has(p.id)))
function toggleAll() {
  selected.value = allChecked.value ? new Set() : new Set(filtered.value.map(p => p.id))
}
function toggle(id: string) {
  const next = new Set(selected.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  selected.value = next
}

async function bulk(action: 'approve' | 'hide' | 'pending' | 'review' | 'delete') {
  const ids = [...selected.value]
  if (!ids.length) return
  if (action === 'delete' && !confirm(`${ids.length}곳을 목록에서 지울까요? 구글에는 영향이 없고, 다시 가져오면 검토 대기로 돌아와요.`)) return
  busy.value = true
  try {
    // 한 번에 90곳까지만 처리해서 나눠 보냅니다.
    for (let i = 0; i < ids.length; i += 90) {
      await api('/google/bulk', { method: 'POST', body: { ids: ids.slice(i, i + 90), action } })
    }
    selected.value = new Set()
    await Promise.all([loadSummary(), loadPlaces()])
    toast.add({ title: `${ids.length}곳을 처리했습니다`, color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    busy.value = false
  }
}

async function patch(p: Place, body: Partial<Pick<Place, 'status' | 'category'>>) {
  busy.value = true
  try {
    await api(`/google/places/${p.id}`, { method: 'PATCH', body })
    Object.assign(p, body)
    await loadSummary()
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    busy.value = false
  }
}

async function removeOne(p: Place) {
  if (!confirm(`"${p.name}"을(를) 목록에서 지울까요?`)) return
  busy.value = true
  try {
    await api(`/google/places/${p.id}`, { method: 'DELETE' })
    places.value = places.value.filter(x => x.id !== p.id)
    await loadSummary()
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    busy.value = false
  }
}

// 갱신 기한이 지난 업체를 구글에서 다시 받습니다. (한 번에 20곳, 남아 있으면 이어서)
const refreshing = ref(false)
async function refreshStale() {
  if (refreshing.value) return
  refreshing.value = true
  try {
    let refreshed = 0
    let closed = 0
    for (let i = 0; i < 10; i++) {
      const r = await api<{ refreshed: number, closed: number, failed: number, remainingStale: number, stoppedBy: string }>('/google/refresh', { method: 'POST', body: {} })
      refreshed += r.refreshed
      closed += r.closed
      if (r.stoppedBy) { toast.add({ title: r.stoppedBy, color: 'warning' }); break }
      if (!r.remainingStale || (!r.refreshed && !r.closed)) break
    }
    toast.add({ title: `갱신 ${refreshed}곳${closed ? `, 구글에서 사라졌거나 폐업이라 숨김 ${closed}곳` : ''}`, color: 'success' })
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    refreshing.value = false
    await Promise.all([loadSummary(), loadPlaces()]).catch(() => {})
  }
}

async function refreshSelected() {
  // 구글 업체만 구글에서 갱신할 수 있어요(OSM 업체는 "OpenStreetMap에서 가져오기"를 다시 누르면 갱신돼요).
  const ids = [...selected.value].filter(id => places.value.find(p => p.id === id)?.source !== 'osm').slice(0, 20)
  if (selected.value.size && !ids.length) { toast.add({ title: 'OSM 업체는 위의 "OpenStreetMap에서 가져오기"를 다시 누르면 갱신돼요', color: 'warning' }); return }
  if (!ids.length) return
  busy.value = true
  try {
    const r = await api<{ refreshed: number, closed: number, stoppedBy: string }>('/google/refresh', { method: 'POST', body: { ids } })
    toast.add({ title: r.stoppedBy || `갱신 ${r.refreshed}곳${r.closed ? `, 숨김 ${r.closed}곳` : ''}`, color: r.stoppedBy ? 'warning' : 'success' })
    await Promise.all([loadSummary(), loadPlaces()])
  } catch (e) {
    toast.add({ title: errorMessage(e), color: 'error' })
  } finally {
    busy.value = false
  }
}

// OSM 가져오기가 끝나면 방금 들어온 "검토 대기" OSM 업체가 바로 보이게 합니다.
async function afterOsmImport(result: { review: number } | null) {
  await Promise.all([loadSummary(), loadPlaces()])
  sourceFilter.value = 'osm'
  // "필수 검토"로 간 곳이 있으면 그쪽부터 보여 줍니다(꼭 사람이 확인해야 하는 곳).
  statusFilter.value = result?.review ? 'review' : 'pending'
}

const dateOf = (iso: string) => iso ? new Date(iso).toLocaleDateString('ko-KR', { timeZone: 'Asia/Vientiane', month: 'numeric', day: 'numeric' }) : '-'
</script>

<template>
  <UContainer class="py-8">
    <h1 class="text-2xl font-extrabold text-highlighted">
      구글·OSM 업체 관리
    </h1>
    <p class="mt-1 text-sm text-muted">
      구글 지도(Places API)와 OpenStreetMap(OSM)에서 업체를 가져와 검토한 뒤 공개합니다. OSM은 무료이고 지도에 핀이 찍혀요. 구글 업체는 예약을 받지 않고, 평점과 후기는 구글 것을 그대로 보여 줘요.
    </p>

    <p v-if="loading" class="mt-6 text-muted" role="status">
      불러오는 중…
    </p>

    <template v-else-if="summary">
      <p v-if="!summary.tableReady" class="mt-6 border border-error/40 bg-error/10 p-4 text-sm text-highlighted" role="alert">
        구글 업체 표가 아직 만들어지지 않았어요. 데이터베이스에 <code>011-google-places.sql</code>을 적용해야 합니다. (docs/OPERATIONS.md 참고)
      </p>

      <!-- 현황 -->
      <section class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6" aria-label="현황">
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            오늘 구글 요청
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ summary.usedToday }}<span class="text-sm font-bold text-muted"> / {{ summary.dailyLimit || '제한 없음' }}</span>
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            공개 중
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ summary.counts.approved }}
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            필수 검토
          </p>
          <p class="mt-1 text-2xl font-extrabold" :class="summary.counts.review ? 'text-error' : 'text-highlighted'">
            {{ summary.counts.review }}
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            검토 대기
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ summary.counts.pending }}
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            숨김
          </p>
          <p class="mt-1 text-2xl font-extrabold text-highlighted">
            {{ summary.counts.hidden }}
          </p>
        </div>
        <div class="box3d border border-default bg-default p-4">
          <p class="text-xs font-bold text-muted">
            갱신 필요 ({{ summary.staleDays }}일 지남)
          </p>
          <p class="mt-1 text-2xl font-extrabold" :class="summary.stale ? 'text-error' : 'text-highlighted'">
            {{ summary.stale }}
          </p>
        </div>
      </section>

      <p v-if="summary.stale" class="mt-3 border border-warning/50 bg-warning/10 p-3 text-sm text-highlighted" role="status">
        갱신 기한({{ summary.staleDays }}일)이 지난 업체는 구글 정책에 맞추려고 <b>사이트에서 잠시 숨겨져요.</b> 아래 "갱신 기한 지난 업체 갱신"을 누르면 다시 보여요.
        <UButton class="ms-2" size="xs" label="지금 갱신" :loading="refreshing" @click="refreshStale" />
      </p>

      <div class="mt-6 grid gap-6 lg:grid-cols-2">
        <!-- 연결 설정 -->
        <form class="box3d border border-default bg-default p-6" aria-labelledby="g-cfg" @submit.prevent="saveConfig()">
          <h2 id="g-cfg" class="font-bold text-highlighted">
            연결 설정
          </h2>

          <div class="mt-4 flex items-center justify-between gap-3 border border-default p-3">
            <div>
              <p class="text-sm font-bold text-highlighted">
                구글 연동 켜기
              </p>
              <p class="text-xs text-muted">
                끄면 새로 가져오기·후기 불러오기가 멈춰요. 이미 공개한 업체 목록은 그대로 보여요.
              </p>
            </div>
            <USwitch v-model="form.enabled" aria-label="구글 연동 켜기" />
          </div>

          <label for="g-key" class="mt-4 block text-sm font-bold text-highlighted">Google API 키</label>
          <UInput id="g-key" v-model="form.apiKey" type="password" autocomplete="off" class="mt-1 w-full" :placeholder="summary.configured ? `저장됨 ${summary.keyHint} (바꿀 때만 새로 입력)` : '키를 붙여 넣고 저장하세요'" />
          <p class="mt-1 text-xs text-muted">
            Google Cloud에서 "Places API (New)"를 켠 키예요. 키는 저장 후 다시 보이지 않고 끝 4자리만 알려 줘요.
            키 제한은 "API 제한: Places API (New)만"으로 걸고, 하루 사용량 한도도 Google Cloud에서 꼭 정해 두세요.
          </p>

          <label for="g-limit" class="mt-4 block text-sm font-bold text-highlighted">하루 요청 한도 (24시간)</label>
          <UInput id="g-limit" v-model.number="form.dailyLimit" type="number" :min="0" :max="5000" class="mt-1 w-full" />
          <p class="mt-1 text-xs text-muted">
            가져오기·갱신·후기 불러오기가 모두 이 한도를 함께 써요. 넘으면 내일까지 멈춰서 비용이 갑자기 늘지 않아요.
          </p>

          <div class="mt-5 flex flex-wrap gap-2">
            <UButton type="submit" label="저장" :loading="saving" />
            <UButton type="button" label="연결 시험" variant="outline" icon="i-lucide-plug-zap" :loading="testing" :disabled="!summary.configured" @click="runTest" />
            <UButton v-if="summary.configured" type="button" label="키 지우기" variant="ghost" color="error" @click="removeKey" />
          </div>
          <p v-if="testResult" class="mt-3 text-sm" :class="testResult.ok ? 'text-success' : 'text-error'" role="status">
            {{ testResult.ok ? '✅' : '⚠️' }} {{ testResult.message }}
          </p>
        </form>

        <!-- 가져오기 -->
        <section class="box3d border border-default bg-default p-6" aria-labelledby="g-imp">
          <h2 id="g-imp" class="font-bold text-highlighted">
            구글에서 가져오기
          </h2>
          <p class="mt-1 text-xs text-muted">
            버튼 하나가 구글 검색 1~2번이에요(결과 최대 20곳씩). 가져온 업체는 <b>검토 대기</b>로 들어오고, 공개로 바꿔야 사이트에 보여요.
          </p>

          <div class="mt-3 flex flex-wrap gap-2">
            <UButton v-for="p in PRESETS" :key="p.label" size="sm" variant="outline" :label="p.label" :disabled="importing || !summary.configured" @click="importOne(p)" />
          </div>
          <UButton class="mt-3" label="비엔티안 전체 한 번에 가져오기" icon="i-lucide-download-cloud" :loading="importing" :disabled="!summary.configured" @click="importAll" />

          <div class="mt-5 border-t border-default pt-4">
            <p class="text-sm font-bold text-highlighted">
              직접 검색
            </p>
            <div class="mt-2 grid gap-2 sm:grid-cols-2">
              <div class="sm:col-span-2">
                <label for="c-q" class="sr-only">검색어</label>
                <UInput id="c-q" v-model="custom.query" class="w-full" placeholder="예: Thai massage in Vientiane" />
              </div>
              <div>
                <label for="c-cat" class="text-xs font-bold text-muted">분류</label>
                <select id="c-cat" v-model="custom.category" class="field mt-1">
                  <option v-for="c in categoryOptions" :key="c.value" :value="c.value">
                    {{ c.label }}
                  </option>
                </select>
              </div>
              <div>
                <label for="c-area" class="text-xs font-bold text-muted">지역 표시</label>
                <UInput id="c-area" v-model="custom.area" class="mt-1 w-full" />
              </div>
              <div>
                <label for="c-pages" class="text-xs font-bold text-muted">쪽 수 (1쪽 = 요청 1번)</label>
                <select id="c-pages" v-model.number="custom.pages" class="field mt-1">
                  <option :value="1">
                    1쪽 (최대 20곳)
                  </option>
                  <option :value="2">
                    2쪽 (최대 40곳)
                  </option>
                  <option :value="3">
                    3쪽 (최대 60곳)
                  </option>
                </select>
              </div>
              <div class="flex items-end">
                <UButton label="검색해서 가져오기" icon="i-lucide-search" :loading="importing" :disabled="!summary.configured" @click="importCustom" />
              </div>
            </div>
          </div>

          <div class="mt-5 border-t border-default pt-4">
            <p class="text-sm font-bold text-highlighted">
              업체 사진
            </p>
            <p class="mt-1 text-xs text-muted">
              받음 {{ summary.photos.places }}곳 ({{ summary.photos.saved }}장) · 구글에 사진 없음 {{ summary.photos.none }}곳 · 아직 안 받음 {{ summary.photos.pending }}곳 (공개 중 {{ summary.photos.pendingApproved }}곳)
            </p>
            <p class="mt-1 text-xs text-warning">
              구글 이용약관은 사진 저장을 허용하지 않아요. 구글이 키·프로젝트를 정지할 수 있는 위험을 알고 쓰는 기능이에요.
            </p>
            <div class="mt-2 flex flex-wrap gap-2">
              <UButton size="sm" icon="i-lucide-image-down" label="공개 업체 사진 가져와 저장" :loading="photoRunning" :disabled="!summary.configured || !summary.photos.pendingApproved" @click="importPhotos" />
              <UButton size="sm" variant="ghost" color="error" label="구글 사진 모두 지우기" :disabled="!summary.photos.saved || photoRunning" @click="clearPhotos" />
            </div>
            <p v-if="photoLog" class="mt-2 text-xs text-muted" aria-live="polite">
              {{ photoLog }}
            </p>
          </div>

          <ul v-if="importLog.length" class="mt-4 space-y-1 text-xs text-muted" aria-live="polite">
            <li v-for="(l, i) in importLog.slice(0, 12)" :key="i">
              {{ l }}
            </li>
          </ul>
        </section>
      </div>

      <AdminOsmImport :ready="summary.osm?.ready ?? false" :total="summary.osm?.total ?? 0" @done="afterOsmImport" />

      <!-- 가져온 업체 -->
      <section class="mt-8" aria-labelledby="g-list">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 id="g-list" class="text-lg font-extrabold text-highlighted">
            가져온 업체
          </h2>
          <UButton size="sm" variant="outline" icon="i-lucide-refresh-cw" label="갱신 기한 지난 업체 갱신" :loading="refreshing" :disabled="!summary.configured || !summary.stale" @click="refreshStale" />
        </div>

        <div class="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="가져온 곳 고르기">
          <button
            v-for="t in sourceTabs"
            :key="t.key"
            type="button"
            class="inline-flex min-h-10 items-center border px-3 text-sm font-bold"
            :class="sourceFilter === t.key ? 'border-primary bg-primary text-white' : 'border-default bg-default text-muted'"
            :aria-pressed="sourceFilter === t.key"
            @click="sourceFilter = t.key"
          >
            {{ t.label }}
            <span class="ms-1 text-xs font-normal">{{ sourceCount(t.key) }}</span>
          </button>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="상태 고르기">
          <button
            v-for="t in statusTabs"
            :key="t.key"
            type="button"
            class="inline-flex min-h-10 items-center border px-3 text-sm font-bold"
            :class="statusFilter === t.key ? 'border-inverted bg-inverted text-inverted' : 'border-default bg-default text-muted'"
            :aria-pressed="statusFilter === t.key"
            @click="statusFilter = t.key"
          >
            {{ t.label }}
            <span class="ms-1 text-xs font-normal">{{ statusCount(t.key) }}</span>
          </button>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-2" role="group" aria-label="사진 상태 고르기">
          <button
            v-for="t in photoTabs"
            :key="t.key"
            type="button"
            class="inline-flex min-h-10 items-center border px-3 text-sm font-bold"
            :class="photoFilter === t.key ? 'border-primary bg-primary text-white' : 'border-default bg-default text-muted'"
            :aria-pressed="photoFilter === t.key"
            @click="photoFilter = t.key"
          >
            {{ t.label }}
            <span class="ms-1 text-xs font-normal">{{ photoCountOf(t.key) }}</span>
          </button>
        </div>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <select v-model="categoryFilter" class="field w-auto" aria-label="분류로 거르기">
            <option value="">
              모든 분류
            </option>
            <option v-for="c in categoryOptions" :key="c.value" :value="c.value">
              {{ c.label }}
            </option>
          </select>
          <UInput v-model="term" class="min-w-48 flex-1" placeholder="이름·주소 검색" aria-label="이름·주소 검색" />
        </div>

        <div v-if="selected.size" class="mt-3 flex flex-wrap items-center gap-2 border border-primary/40 bg-primary/5 p-3" role="region" aria-label="선택한 업체 처리">
          <span class="text-sm font-bold text-highlighted">{{ selected.size }}곳 선택</span>
          <UButton size="sm" label="공개" :loading="busy" @click="bulk('approve')" />
          <UButton size="sm" variant="outline" label="숨김" :loading="busy" @click="bulk('hide')" />
          <UButton size="sm" variant="outline" label="검토 대기로" :loading="busy" @click="bulk('pending')" />
          <UButton size="sm" variant="outline" label="필수 검토로" :loading="busy" @click="bulk('review')" />
          <UButton size="sm" variant="outline" label="구글에서 갱신 (20곳까지)" :loading="busy" @click="refreshSelected" />
          <UButton size="sm" variant="outline" icon="i-lucide-image-down" label="사진 받기" :loading="photoRunning" @click="fetchPhotosFor" />
          <UButton size="sm" variant="ghost" color="error" label="목록에서 지우기" :loading="busy" @click="bulk('delete')" />
        </div>

        <p v-if="placesError" class="mt-3 text-sm text-error" role="alert">
          {{ placesError }}
        </p>
        <p v-else-if="!places.length" class="mt-4 text-sm text-muted">
          아직 가져온 업체가 없어요. 위에서 API 키를 저장하고 "구글에서 가져오기"를 눌러 보세요.
        </p>
        <p v-else-if="!filtered.length" class="mt-4 text-sm text-muted">
          조건에 맞는 업체가 없어요.
        </p>

        <div v-else class="box3d mt-3 overflow-x-auto border border-default bg-default">
          <table class="w-full min-w-[820px] text-left text-sm">
            <thead class="bg-muted text-xs text-muted">
              <tr>
                <th scope="col" class="w-10 p-3">
                  <input type="checkbox" class="size-4" :checked="allChecked" aria-label="목록 전체 선택" @change="toggleAll">
                </th>
                <th scope="col" class="p-3">
                  업체
                </th>
                <th scope="col" class="p-3">
                  분류
                </th>
                <th scope="col" class="p-3">
                  구글 평점
                </th>
                <th scope="col" class="p-3">
                  상태
                </th>
                <th scope="col" class="p-3">
                  불러온 날
                </th>
                <th scope="col" class="p-3 text-end">
                  처리
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              <tr v-for="p in filtered" :key="p.id" class="align-top">
                <td class="p-3">
                  <input type="checkbox" class="size-4" :checked="selected.has(p.id)" :aria-label="`${p.name} 선택`" @change="toggle(p.id)">
                </td>
                <td class="max-w-80 p-3">
                  <p class="font-bold text-highlighted">
                    {{ p.name }}
                    <span v-if="p.source === 'osm'" class="ms-1 rounded-md bg-muted px-1.5 py-0.5 align-middle text-[0.6875rem] font-bold text-muted">OSM</span>
                  </p>
                  <p class="mt-0.5 text-xs text-muted">
                    {{ p.address || '주소 없음' }}
                  </p>
                  <p v-if="p.source === 'osm' && p.hours" class="mt-0.5 text-xs text-muted">
                    영업시간 {{ hoursKo(p.hours) }}<template v-if="p.phone"> · {{ p.phone }}</template>
                  </p>
                  <p v-else-if="p.source === 'osm' && p.phone" class="mt-0.5 text-xs text-muted">
                    {{ p.phone }}
                  </p>
                  <p v-if="p.status === 'review' && p.flag" class="mt-1 text-xs font-bold text-error">
                    🔍 필수 검토: {{ p.flag }}
                  </p>
                  <p v-if="p.duplicateOf" class="mt-1 text-xs font-bold text-warning">
                    ⚠️ 이름이 같은 {{ p.duplicateOf.kind === 'business' ? '우리 업체' : '구글 업체' }}가 있어요: {{ p.duplicateOf.name }}
                  </p>
                  <a v-if="p.mapsUrl" :href="p.mapsUrl" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-primary underline underline-offset-2">{{ p.source === 'osm' ? 'OpenStreetMap에서 보기' : '구글 지도에서 보기' }}</a>
                  <span v-if="p.source !== 'osm'" class="ms-2 text-xs font-bold" :class="p.photoState === 'saved' ? 'text-success' : p.photoState === 'none' ? 'text-muted' : 'text-warning'">{{ photoStateLabel[p.photoState] }}<template v-if="p.photoState === 'saved'"> {{ p.photoCount }}장</template></span>
                  <label class="mt-1.5 flex items-center gap-1 text-xs text-muted">
                    <span class="shrink-0">연결 업체</span>
                    <select class="field w-auto max-w-44 text-xs" :value="p.businessId" :aria-label="`${p.name} 연결 업체`" :disabled="busy" @change="linkBusiness(p, ($event.target as HTMLSelectElement).value)">
                      <option value="">연결 안 함</option>
                      <option v-for="b in myBusinesses" :key="b.id" :value="b.id">{{ b.name }}</option>
                      <option v-if="p.businessId && !myBusinesses.some(b => b.id === p.businessId)" :value="p.businessId">{{ p.businessName || p.businessId }}</option>
                    </select>
                  </label>
                  <p class="mt-1 text-xs">
                    <NuxtLink v-if="p.businessId" :to="`/admin/businesses?biz=${encodeURIComponent(p.businessId)}`" class="font-bold text-primary underline underline-offset-2">연결된 업체 관리 열기</NuxtLink>
                    <button v-else type="button" class="font-bold text-primary underline underline-offset-2 disabled:opacity-50" :disabled="busy" @click="promote(p)">우리 업체로 등록</button>
                  </p>
                </td>
                <td class="p-3">
                  <select class="field w-auto" :value="p.category" :aria-label="`${p.name} 분류`" :disabled="busy" @change="patch(p, { category: ($event.target as HTMLSelectElement).value })">
                    <option v-for="c in categoryOptions" :key="c.value" :value="c.value">
                      {{ c.label }}
                    </option>
                    <option v-if="!categoryOptions.some(c => c.value === p.category)" :value="p.category">
                      {{ categoryLabel[p.category] ?? p.category }}
                    </option>
                  </select>
                </td>
                <td class="p-3 whitespace-nowrap">
                  <template v-if="p.rating != null">
                    ★ {{ p.rating.toFixed(1) }} <span class="text-xs text-muted">({{ p.ratingCount ?? 0 }})</span>
                  </template>
                  <span v-else class="text-muted">-</span>
                </td>
                <td class="p-3 whitespace-nowrap">
                  <span class="font-bold" :class="p.status === 'approved' ? 'text-success' : p.status === 'hidden' ? 'text-muted' : p.status === 'review' ? 'text-error' : 'text-warning'">{{ statusLabel[p.status] }}</span>
                  <span v-if="p.stale" class="ms-1 text-xs font-bold text-error">갱신 필요</span>
                </td>
                <td class="p-3 whitespace-nowrap text-muted">
                  {{ dateOf(p.fetchedAt) }}
                </td>
                <td class="p-3 text-end whitespace-nowrap">
                  <UButton v-if="p.status !== 'approved'" size="xs" label="공개" :disabled="busy" @click="patch(p, { status: 'approved' })" />
                  <UButton v-if="p.status !== 'hidden'" size="xs" variant="outline" label="숨김" class="ms-1" :disabled="busy" @click="patch(p, { status: 'hidden' })" />
                  <UButton size="xs" variant="ghost" color="error" label="삭제" class="ms-1" :disabled="busy" @click="removeOne(p)" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- 알아 둘 점 -->
      <section class="mt-8 border border-default bg-muted p-4 text-sm leading-relaxed text-muted" aria-labelledby="g-notes">
        <h2 id="g-notes" class="font-bold text-highlighted">
          알아 둘 점
        </h2>
        <ul class="mt-2 list-disc space-y-1 ps-5">
          <li>구글은 장소마다 <b>최근 후기 최대 5개</b>만 알려 줘요. 전체 후기를 가져오는 것은 구글 정책상 불가능해요. 업체 화면에서 "구글 지도에서 모든 후기 보기" 링크로 이어 줘요.</li>
          <li>후기 내용은 저장하지 않고, 업체 화면을 열 때 구글에서 불러와 최대 1시간 기억해요. 구글 업체는 외부 API(/api/v1)로 내보내지 않아요.</li>
          <li>구글 사진은 약관상 저장이 허용되지 않지만 운영자의 결정으로 DB에 저장해요. 사진마다 올린 사람을 "사진 출처"로 보여 주고, "구글 사진 모두 지우기"로 언제든 되돌릴 수 있어요.</li>
          <li>구글 정책에 따라 구글 정보는 {{ summary.staleDays }}일 안에 갱신해야 해요. 지나면 사이트에서 숨겨지니 한 달에 한 번 "갱신"을 눌러 주세요.</li>
          <li>구글 업체는 지도에 핀을 찍지 않고 주소와 구글 지도 링크로만 안내해요. (구글 데이터는 구글 지도가 아닌 지도에 올릴 수 없어요)</li>
          <li>OpenStreetMap(OSM) 업체는 <b>무료</b>이고 지도에 핀이 찍혀요. 대신 전화번호가 있는 곳이 약 20%, 영업시간이 있는 곳이 약 20%뿐이에요. 사진·평점은 없어요.</li>
          <li>OSM 업체는 "우리 업체로 등록"하면 좌표와 영업시간도 함께 복사돼요. 그 뒤 소개글·사진을 채워 공개하면 예약도 받을 수 있어요.</li>
          <li>OSM 자료는 출처 표기(© OpenStreetMap contributors)가 필수예요. 업체 상세 화면에 이미 적혀 있어요. OSM 업체는 검색에 나가지 않고 외부 API(/api/v1)로도 내보내지 않아요.</li>
          <li>OSM 업체를 다시 가져오면 주소·좌표·전화·영업시간만 갱신돼요. 이름·분류·지역·공개 상태는 그대로 두니 안심하고 다시 눌러도 돼요. 이름이 같은 업체가 이미 있으면 ⚠️ 표시가 떠요.</li>
          <li><b>필수 검토</b>는 이름이 이상하거나(너무 일반적·특수문자), 마사지·스파 이름이 아니거나, 성인·민감한 이름이거나, 같은 자리에 다른 이름이 있는 업체예요. 이름만 보고 어림짐작한 것이라 틀릴 수 있으니 꼭 눈으로 확인한 뒤 "공개" 또는 "숨김"으로 정해 주세요. 이미 있는 업체와 이름이 같거나 한쪽이 다른 쪽에 들어 있으면 아예 새로 가져오지 않아요.</li>
          <li>공개 전에 업종이 맞는지, 폐업·성인 업소가 섞이지 않았는지 꼭 확인해 주세요. 회원전용·KTV 분류는 구글에서 가져올 수 없어요.</li>
        </ul>
      </section>
    </template>
  </UContainer>
</template>
