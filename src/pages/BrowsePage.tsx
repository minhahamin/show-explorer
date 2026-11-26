import { useCallback, useEffect, useRef, useState } from 'react'
import { FilterBar } from '../components/FilterBar'
import { SearchIcon, CloseIcon } from '../components/Icons'
import { ShowCard, ShowCardSkeleton } from '../components/ShowCard'
import { EmptyState, ErrorState, PrimaryButton } from '../components/States'
import { useBrowseShows } from '../hooks/useBrowseShows'
import { useOnVisible } from '../hooks/useOnVisible'
import { useSearchDraft } from '../hooks/useSearchDraft'
import { useShowFilters } from '../hooks/useShowFilters'
import { hasActiveFilters, serializeFilters } from '../lib/filters'
import { listMemory } from '../lib/listMemory'
import type { Show } from '../lib/types'

const CHUNK = 24
const GRID = 'grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6'

export function BrowsePage() {
  const { filters, update, toggleGenre, reset } = useShowFilters()
  const commitQuery = useCallback((q: string) => update({ q }), [update])
  const [draft, setDraft] = useSearchDraft(filters.q, commitQuery)
  const browse = useBrowseShows(filters)
  const filtersKey = serializeFilters(filters).toString()

  useEffect(() => {
    document.title = filters.q ? `"${filters.q}" 검색 - Show Explorer` : 'Show Explorer'
  }, [filters.q])

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          다음에 볼 작품을
          <br />
          <span className="text-accent">찾아보세요</span>
        </h1>
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mt-6">
          <label htmlFor="search" className="sr-only">
            작품 검색
          </label>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            id="search"
            type="search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="작품 제목으로 검색 (예: Breaking Bad)"
            autoComplete="off"
            className="h-12 w-full rounded-full border border-line bg-surface pl-12 pr-12 text-base placeholder:text-muted/80 hover:border-accent [&::-webkit-search-cancel-button]:hidden"
          />
          {draft && (
            <button
              type="button"
              aria-label="검색어 지우기"
              onClick={() => setDraft('')}
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-fg"
            >
              <CloseIcon width={18} height={18} />
            </button>
          )}
        </form>
      </div>

      <div className="mt-8">
        <FilterBar filters={filters} onToggleGenre={toggleGenre} onChange={update} onReset={reset} />
      </div>

      <div className="mt-8" aria-busy={browse.isLoading}>
        <p className="mb-5 min-h-5 text-sm text-muted" role="status" aria-live="polite">
          {!browse.isLoading && !browse.isError && (
            <>
              <strong className="font-semibold text-fg">{browse.shows.length}</strong>편
              {browse.shows.length !== browse.loadedCount ? ` (불러온 ${browse.loadedCount}편 중)` : ''}
              {browse.hasMore && browse.shows.length === browse.loadedCount ? ' · 스크롤하면 더 불러와요' : ''}
            </>
          )}
        </p>

        {browse.isLoading ? (
          <ul className={GRID} aria-label="불러오는 중">
            {Array.from({ length: 12 }, (_, i) => (
              <ShowCardSkeleton key={i} />
            ))}
          </ul>
        ) : browse.isError ? (
          <ErrorState
            message={browse.error instanceof Error ? browse.error.message : undefined}
            onRetry={browse.refetch}
            busy={browse.isRefetching}
          />
        ) : browse.shows.length === 0 && !browse.hasMore ? (
          <EmptyState
            title={filters.q ? `"${filters.q}"에 대한 결과가 없어요` : '조건에 맞는 작품이 없어요'}
            message="검색어를 바꾸거나 필터를 줄여 보세요."
            action={
              hasActiveFilters(filters) ? <PrimaryButton onClick={reset}>필터 초기화</PrimaryButton> : undefined
            }
          />
        ) : (
          // 필터 조합이 바뀌면 key 로 remount 해서 노출 개수/스크롤 복원 상태를 초기화한다.
          <ResultList
            key={filtersKey}
            memoryKey={filtersKey}
            shows={browse.shows}
            hasMore={browse.hasMore}
            isFetchingMore={browse.isFetchingMore}
            nextPageFailed={browse.nextPageFailed}
            fetchMore={browse.fetchMore}
            retryMore={browse.retryMore}
          />
        )}
      </div>
    </div>
  )
}

interface ResultListProps {
  memoryKey: string
  shows: Show[]
  hasMore: boolean
  isFetchingMore: boolean
  nextPageFailed: boolean
  fetchMore: () => void
  retryMore: () => void
}

function ResultList({ memoryKey, shows, hasMore, isFetchingMore, nextPageFailed, fetchMore, retryMore }: ResultListProps) {
  const [visible, setVisible] = useState(() => listMemory.get(memoryKey)?.visible ?? CHUNK)
  const scrollY = useRef(listMemory.get(memoryKey)?.scrollY ?? 0)
  const visibleRef = useRef(visible)
  visibleRef.current = visible

  // 상세 페이지에서 돌아왔을 때 위치 복원
  useEffect(() => {
    const saved = listMemory.get(memoryKey)
    if (saved && saved.scrollY > 0) window.scrollTo(0, saved.scrollY)
    const onScroll = () => {
      scrollY.current = window.scrollY
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      listMemory.set(memoryKey, { visible: visibleRef.current, scrollY: scrollY.current })
    }
  }, [memoryKey])

  // 1) 이미 받아 둔 데이터를 더 보여주고, 2) 다 보여줬으면 다음 API 페이지를 요청한다.
  const onVisible = useCallback(() => {
    if (visible < shows.length) setVisible((v) => v + CHUNK)
    else if (hasMore) fetchMore()
  }, [visible, shows.length, hasMore, fetchMore])

  const sentinel = useOnVisible<HTMLDivElement>(onVisible)
  const done = visible >= shows.length && !hasMore

  return (
    <>
      <ul className={GRID}>
        {shows.slice(0, visible).map((show, i) => (
          <ShowCard key={show.id} show={show} priority={i < 6} />
        ))}
        {isFetchingMore && Array.from({ length: 6 }, (_, i) => <ShowCardSkeleton key={`s${i}`} />)}
      </ul>
      <div ref={sentinel} className="h-px" aria-hidden="true" />
      <div className="mt-10 text-center text-sm text-muted">
        {nextPageFailed ? (
          <div role="alert" className="flex flex-col items-center gap-3">
            <p>다음 목록을 불러오지 못했어요.</p>
            <PrimaryButton onClick={retryMore}>다시 시도</PrimaryButton>
          </div>
        ) : done && shows.length > CHUNK ? (
          <p>마지막 작품까지 확인했어요.</p>
        ) : null}
      </div>
    </>
  )
}
