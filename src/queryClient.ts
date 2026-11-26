import { QueryClient } from '@tanstack/react-query'
import { shouldRetry } from './api/queries'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000), // 지수 백오프 (TVmaze 는 429 로 속도 제한)
        gcTime: 30 * 60 * 1000, // 화면을 떠나도 30분간 캐시를 유지해 재방문 시 즉시 렌더
        refetchOnWindowFocus: false, // 읽기 전용 공개 데이터라 탭 전환마다 재요청할 필요가 없다.
      },
    },
  })
}
