import type { Business } from '~/data/businesses'

// 사이트에 등록된 실제 업체(DB). 화면 구성용 예시 업체는 보여 주지 않습니다.
// KTV 업체는 로그인하지 않으면 이름과 사진만 오므로, 로그인·로그아웃하면 다시 받아 옵니다.
export async function useBusinessList() {
  const { member } = useMember()
  const { data, pending, error, refresh } = await useFetch<Business[]>('/api/businesses', {
    key: 'businesses',
    headers: useRequestHeaders(['cookie']),
    watch: [() => member.value?.id],
    default: () => []
  })

  const real = computed(() => data.value ?? [])

  return { real, pending, error, refresh }
}
