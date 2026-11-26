/**
 * 상세 페이지에 다녀왔을 때 목록 위치를 복원하기 위한 메모리 저장소.
 * HashRouter(비 data router)에는 ScrollRestoration 이 없어 직접 구현했다.
 * 키는 필터 직렬화 문자열이라 같은 필터 조합으로 돌아오면 같은 위치로 복원된다.
 */
interface ListState {
  visible: number
  scrollY: number
}

const memory = new Map<string, ListState>()

export const listMemory = {
  get: (key: string) => memory.get(key),
  set: (key: string, state: ListState) => void memory.set(key, state),
  clear: () => memory.clear(),
}
