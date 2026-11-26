import { infiniteQueryOptions, queryOptions } from '@tanstack/react-query'
import { fetchShowDetail, fetchShowsPage, searchShows, ApiError } from './tvmaze'

const MIN = 60 * 1000

/**
 * 캐시 전략
 * - 목록(/shows?page): 방송 목록은 자주 바뀌지 않으므로 staleTime 10분. 뒤로가기/재진입 시 즉시 렌더.
 * - 검색: 입력마다 키가 달라지므로 staleTime 5분으로 같은 검색어 재요청을 막는다.
 * - 상세: 에피소드/출연진 변동이 적어 staleTime 15분. hover 프리패치가 이 값을 그대로 공유한다.
 */
export const STALE = { list: 10 * MIN, search: 5 * MIN, detail: 15 * MIN } as const

export const showKeys = {
  all: ['shows'] as const,
  list: () => ['shows', 'list'] as const,
  search: (q: string) => ['shows', 'search', q] as const,
  detail: (id: number) => ['shows', 'detail', id] as const,
}

export const showsListOptions = () =>
  infiniteQueryOptions({
    queryKey: showKeys.list(),
    queryFn: ({ pageParam, signal }) => fetchShowsPage(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage, _pages, lastPageParam) => (lastPage.length === 0 ? undefined : lastPageParam + 1),
    staleTime: STALE.list,
  })

export const searchOptions = (q: string) =>
  queryOptions({
    queryKey: showKeys.search(q),
    queryFn: ({ signal }) => searchShows(q, signal),
    staleTime: STALE.search,
  })

export const detailOptions = (id: number) =>
  queryOptions({
    queryKey: showKeys.detail(id),
    queryFn: ({ signal }) => fetchShowDetail(id, signal),
    staleTime: STALE.detail,
  })

/** 4xx(429 제외)는 재시도해도 결과가 같으므로 바로 에러 상태로 넘긴다. */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429) return false
  return failureCount < 2
}
