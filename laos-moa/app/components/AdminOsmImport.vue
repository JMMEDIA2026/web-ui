<script setup lang="ts">
import { OSM_PRESETS, OSM_RADII_KM } from '../../shared/utils/osm'

// 관리자: OpenStreetMap(OSM)에서 업체 가져오기. API 키가 필요 없어요.
// 가져온 업체는 "검토 대기"로 들어가고, 관리자가 공개로 바꿔야 사이트에 보입니다.
const props = defineProps<{
  /** 015-osm-source.sql 을 적용했는지 */
  ready: boolean
  /** 지금까지 가져온 OSM 업체 수 */
  total: number
}>()
const emit = defineEmits<{ done: [result: { review: number } | null] }>()

interface OsmResult {
  found: number
  added: number
  /** added 중 "필수 검토"로 보낸 곳 */
  review: number
  reviewSamples: { name: string, reason: string }[]
  /** 이미 있는 업체와 겹쳐서 새로 가져오지 않은 곳 */
  duplicates: number
  duplicateSamples: { name: string, with: string, kind: string }[]
  updated: number
  noName: number
  noCoord: number
  noMatch: number
  mirror: string
  radiusKm: number
  byPreset: Record<string, number>
  remark: string
}

const api = useApi('admin')

const radius = ref<number>(5)
// 처음에는 좁게: 한식당과 마사지·스파부터. 나머지는 필요할 때 켜세요.
const picked = ref<string[]>(['korean-food', 'massage'])
const running = ref(false)
const result = ref<OsmResult | null>(null)
const error = ref('')

function toggle(key: string) {
  picked.value = picked.value.includes(key) ? picked.value.filter(k => k !== key) : [...picked.value, key]
}

async function run() {
  if (running.value || !picked.value.length || !props.ready) return
  running.value = true
  error.value = ''
  result.value = null
  try {
    result.value = await api<OsmResult>('/google/osm', { method: 'POST', body: { radiusKm: radius.value, presets: picked.value } })
    emit('done', { review: result.value.review })
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    running.value = false
  }
}

// 이미 가져온 업체를 같은 규칙으로 다시 검사: 먼저 미리 보고, 확인한 뒤에 옮깁니다.
interface Recheck {
  applied: boolean
  checked: number
  total: number
  fromPublic: number
  duplicates: number
  flagged: { name: string, status: string, reason: string }[]
}
const rechecking = ref(false)
const recheck = ref<Recheck | null>(null)
const recheckError = ref('')

async function runRecheck(apply: boolean) {
  if (rechecking.value || !props.ready) return
  rechecking.value = true
  recheckError.value = ''
  try {
    recheck.value = await api<Recheck>('/google/osm-recheck', { method: 'POST', body: { apply } })
    if (apply) emit('done', { review: recheck.value.total })
  } catch (e) {
    recheckError.value = errorMessage(e)
  } finally {
    rechecking.value = false
  }
}
</script>

<template>
  <section class="box3d mt-6 border border-default bg-default p-6" aria-labelledby="osm-imp">
    <h2 id="osm-imp" class="font-bold text-highlighted">
      OpenStreetMap에서 가져오기
    </h2>
    <p class="mt-1 text-xs text-muted">
      비엔티안 중심에서 반경 안의 업체를 가져와요. API 키도 비용도 없어요. 이미 있는 업체와 <b>겹치는 곳은 새로 가져오지 않고</b>,
      이름이 이상하거나 업종과 안 맞는 곳은 <b>필수 검토</b>로, 나머지는 <b>검토 대기</b>로 들어와요. 공개로 바꿔야 사이트에 보여요.
      구글 업체와 달리 <b>지도에 핀</b>이 찍히고 영업시간이 있어요. 전화번호·영업시간이 비어 있는 곳이 많아요.
      지금까지 가져온 업체 {{ total }}곳.
    </p>
    <p v-if="!ready" class="mt-3 border border-error/40 bg-error/10 p-3 text-sm text-highlighted" role="alert">
      OSM 업체를 담을 열이 아직 없어요. 데이터베이스에 <code>015-osm-source.sql</code>을 적용해야 합니다. (docs/OPERATIONS.md 참고)
    </p>

    <p class="mt-4 text-sm font-bold text-highlighted">
      중심에서 반경
    </p>
    <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="가져올 반경">
      <button
        v-for="r in OSM_RADII_KM"
        :key="r"
        type="button"
        class="inline-flex min-h-10 items-center border px-3 text-sm font-bold"
        :class="radius === r ? 'border-inverted bg-inverted text-inverted' : 'border-default bg-default text-muted'"
        :aria-pressed="radius === r"
        @click="radius = r"
      >
        {{ r }}km
      </button>
    </div>

    <p class="mt-4 text-sm font-bold text-highlighted">
      가져올 업종
    </p>
    <div class="mt-2 flex flex-wrap gap-2" role="group" aria-label="가져올 업종">
      <label
        v-for="p in OSM_PRESETS"
        :key="p.key"
        class="inline-flex min-h-10 cursor-pointer items-center gap-2 border px-3 text-sm font-bold"
        :class="picked.includes(p.key) ? 'border-primary bg-primary/5 text-highlighted' : 'border-default bg-default text-muted'"
        :title="p.note"
      >
        <input type="checkbox" class="size-4" :checked="picked.includes(p.key)" @change="toggle(p.key)">
        {{ p.label }}
      </label>
    </div>
    <p class="mt-2 text-xs text-muted">
      식당은 <b>한식(cuisine=korean)</b>으로 표시된 곳만 가져와요. 전체를 받으면 800곳이 넘어 검토할 양이 너무 많아요.
    </p>

    <UButton
      class="mt-4"
      icon="i-lucide-map-pinned"
      :label="running ? 'OpenStreetMap에서 받는 중… (최대 1분)' : `반경 ${radius}km 가져와서 검토 대기에 넣기`"
      :loading="running"
      :disabled="!ready || !picked.length"
      @click="run"
    />

    <p v-if="error" class="mt-3 text-sm text-error" role="alert">
      ⚠️ {{ error }}
    </p>
    <div v-if="result" class="mt-3 border border-success/40 bg-success/5 p-3 text-sm text-highlighted" role="status" aria-live="polite">
      <p>
        ✅ {{ result.found }}곳을 받았어요. <b>새로 {{ result.added }}곳</b>이 들어왔어요
        (검토 대기 {{ result.added - result.review }}곳 · <b>필수 검토 {{ result.review }}곳</b>).
        이미 있던 {{ result.updated }}곳은 주소·전화·영업시간만 갱신했어요.
      </p>
      <p v-if="result.duplicates" class="mt-1 text-xs text-muted">
        이미 있는 업체와 겹쳐서 <b>새로 가져오지 않은 곳 {{ result.duplicates }}곳</b>:
        <template v-for="(d, i) in result.duplicateSamples" :key="d.name + i">{{ i ? ' · ' : '' }}{{ d.name }}({{ d.kind }} {{ d.with }}와 겹침)</template>
        <template v-if="result.duplicates > result.duplicateSamples.length"> 외</template>
      </p>
      <p v-if="result.review" class="mt-1 text-xs text-warning">
        필수 검토로 보낸 곳:
        <template v-for="(r, i) in result.reviewSamples" :key="r.name + i">{{ i ? ' · ' : '' }}{{ r.name }}({{ r.reason }})</template>
        <template v-if="result.review > result.reviewSamples.length"> 외</template>
      </p>
      <p v-if="result.noName || result.noCoord" class="mt-1 text-xs text-muted">
        이름이 없어 뺀 곳 {{ result.noName }}곳<template v-if="result.noCoord">, 좌표가 이상해 뺀 곳 {{ result.noCoord }}곳</template>.
      </p>
      <p v-if="Object.keys(result.byPreset).length" class="mt-1 text-xs text-muted">
        업종별: <template v-for="(n, label, i) in result.byPreset" :key="label">{{ i ? ' · ' : '' }}{{ label }} {{ n }}</template>
        (서버: {{ result.mirror }})
      </p>
      <p v-if="result.remark" class="mt-1 text-xs text-warning">
        OSM 서버가 알려 준 말: {{ result.remark }}
      </p>
      <p class="mt-1 text-xs text-muted">
        아래 목록의 <b>"필수 검토" 탭부터</b> 확인하세요. 이유를 읽고 괜찮으면 "공개", 아니면 "숨김"으로 정해 주세요. 마사지·스파는 성인 업소가 아닌지 꼭 보고 공개해 주세요.
      </p>
    </div>

    <div class="mt-5 border-t border-default pt-4">
      <p class="text-sm font-bold text-highlighted">
        이미 가져온 업체 다시 검사
      </p>
      <p class="mt-1 text-xs text-muted">
        앞서 가져온 업체 중 <b>겹치거나 이름이 이상한 곳</b>을 찾아 "필수 검토"로 옮겨요. 먼저 목록만 보여 주고, 확인한 뒤에 옮겨요.
        지우지 않고, 숨김·우리 업체와 연결된 곳은 건드리지 않아요. 공개 중인 곳은 옮기면 사이트에서 내려가요.
      </p>
      <div class="mt-2 flex flex-wrap gap-2">
        <UButton size="sm" variant="outline" icon="i-lucide-search-check" label="먼저 목록만 보기" :loading="rechecking && !recheck?.applied" :disabled="!ready || rechecking" @click="runRecheck(false)" />
        <UButton
          v-if="recheck && !recheck.applied && recheck.total"
          size="sm"
          icon="i-lucide-shield-alert"
          :label="`${recheck.total}곳을 필수 검토로 옮기기`"
          :loading="rechecking"
          :disabled="rechecking"
          @click="runRecheck(true)"
        />
      </div>
      <p v-if="recheckError" class="mt-2 text-sm text-error" role="alert">
        ⚠️ {{ recheckError }}
      </p>
      <div v-if="recheck" class="mt-2 text-sm text-highlighted" role="status" aria-live="polite">
        <p v-if="recheck.applied">
          ✅ {{ recheck.total }}곳을 필수 검토로 옮겼어요. (공개 중이던 {{ recheck.fromPublic }}곳은 사이트에서 내려갔어요)
        </p>
        <p v-else-if="!recheck.total">
          ✅ 검사한 {{ recheck.checked }}곳 모두 괜찮아요.
        </p>
        <p v-else>
          검사한 {{ recheck.checked }}곳 중 <b>{{ recheck.total }}곳</b>(겹침 의심 {{ recheck.duplicates }}곳 · 이름 이상 {{ recheck.total - recheck.duplicates }}곳)을 옮길 수 있어요. 공개 중인 {{ recheck.fromPublic }}곳이 사이트에서 내려가요.
        </p>
        <ul v-if="recheck.total" class="mt-1 max-h-56 list-disc overflow-y-auto ps-5 text-xs text-muted">
          <li v-for="(f, i) in recheck.flagged" :key="f.name + i">
            <b class="text-highlighted">{{ f.name }}</b> <span v-if="f.status === 'approved'">(공개 중)</span> — {{ f.reason }}
          </li>
        </ul>
      </div>
    </div>

    <p class="mt-4 text-xs text-muted">
      자료 출처: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" class="font-bold text-primary underline underline-offset-2">OpenStreetMap</a> 기여자 (ODbL).
      OpenStreetMap 공용 서버를 함께 쓰니, 한 번 가져온 뒤 20초는 쉬어야 해요.
    </p>
  </section>
</template>
