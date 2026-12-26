// 검색 엔진에 "이 페이지의 대표 주소"를 알립니다. (주소 뒤의 ?필터 등은 뺍니다)
// 검색에 나가는 공개 페이지에서 호출하세요. 로그인·관리자·noindex 페이지에서는 부르지 않습니다.
export function useCanonical(path?: string) {
  const route = useRoute()
  useHead({ link: [{ rel: 'canonical', href: canonicalUrl(path ?? route.path) }] })
}
