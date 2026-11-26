import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { searchOptions, showsListOptions } from '../api/queries'
import { applyFilters } from '../lib/filters'
import type { Filters, Show } from '../lib/types'

/**
 * 검색어가 있으면 /search/shows, 없으면 /shows?page=N 무한 쿼리를 사용한다.
 * 장르/평점/정렬은 API 가 지원하지 않아 "지금까지 불러온 데이터"에 클라이언트에서 적용한다.
 */
export function useBrowseShows(filters: Filters) {
  const searching = filters.q.length > 0

  const list = useInfiniteQuery({ ...showsListOptions(), enabled: !searching })
  const search = useQuery({
    ...searchOptions(filters.q),
    enabled: searching,
    placeholderData: keepPreviousData, // 타이핑 중 이전 결과를 유지해 화면이 깜빡이지 않게 한다.
  })

  const source: Show[] = useMemo(
    () => (searching ? (search.data ?? []) : (list.data?.pages.flat() ?? [])),
    [searching, search.data, list.data],
  )
  const shows = useMemo(() => applyFilters(source, filters), [source, filters])

  const { hasNextPage, isFetchingNextPage, isError: listError, fetchNextPage } = list
  const fetchMore = useCallback(() => {
    if (!searching && hasNextPage && !isFetchingNextPage && !listError) void fetchNextPage()
  }, [searching, hasNextPage, isFetchingNextPage, listError, fetchNextPage])

  const active = searching ? search : list
  return {
    shows,
    loadedCount: source.length,
    isLoading: active.isPending,
    // 이미 일부 페이지를 불러온 뒤 다음 페이지만 실패한 경우는 전체 에러가 아니라 목록 하단 재시도로 처리한다.
    isError: active.isError && !(!searching && list.data),
    error: active.error,
    refetch: () => void active.refetch(),
    isRefetching: active.isRefetching && !active.isPending,
    hasMore: !searching && (list.hasNextPage ?? false),
    isFetchingMore: !searching && list.isFetchingNextPage,
    fetchMore,
    nextPageFailed: !searching && list.isError && !!list.data,
    retryMore: () => void list.fetchNextPage(),
  }
}
