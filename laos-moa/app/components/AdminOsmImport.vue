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
const emit = defineEmits<{ done: [] }>()

interface OsmResult {
  found: number
  added: number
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
    emit('done')
  } catch (e) {
    error.value = errorMessage(e)
  } finally {
    running.value = false
  }
}
</script>

<template>
  <section class="box3d mt-6 border border-default bg-default p-6" aria-labelledby="osm-imp">
    <h2 id="osm-imp" class="font-bold text-highlighted">
      OpenStreetMap에서 가져오기
    </h2>
    <p class="mt-1 text-xs text-muted">
      비엔티안 중심에서 반경 안의 업체를 가져와요. API 키도 비용도 없어요. 가져온 업체는 <b>검토 대기</b>로 들어오고, 공개로 바꿔야 사이트에 보여요.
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
        ✅ {{ result.found }}곳을 받았어요. <b>새로 {{ result.added }}곳</b>을 검토 대기에 넣고, 이미 있던 {{ result.updated }}곳은 주소·전화·영업시간만 갱신했어요.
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
        아래 목록에서 "OSM"으로 거르고, 같은 이름이 이미 있다는 표시가 붙은 곳과 성인 업소가 아닌지 확인한 뒤 공개해 주세요.
      </p>
    </div>

    <p class="mt-4 text-xs text-muted">
      자료 출처: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" class="font-bold text-primary underline underline-offset-2">OpenStreetMap</a> 기여자 (ODbL).
      OpenStreetMap 공용 서버를 함께 쓰니, 한 번 가져온 뒤 20초는 쉬어야 해요.
    </p>
  </section>
</template>
