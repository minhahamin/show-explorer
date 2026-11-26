import type { Filters, Show, SortKey } from './types'

export const GENRES = [
  'Drama',
  'Comedy',
  'Action',
  'Crime',
  'Thriller',
  'Science-Fiction',
  'Fantasy',
  'Horror',
  'Romance',
  'Mystery',
  'Adventure',
  'Family',
  'Anime',
  'Documentary',
] as const

export const RATING_OPTIONS = [0, 6, 7, 8, 9] as const

export const SORT_LABELS: Record<SortKey, string> = {
  default: '기본 순서',
  rating: '평점 높은 순',
  newest: '최신 방영 순',
  name: '이름 순',
}

const SORT_KEYS = Object.keys(SORT_LABELS) as SortKey[]

export const DEFAULT_FILTERS: Filters = { q: '', genres: [], minRating: 0, sort: 'default' }

/** URL 쿼리 -> 필터. 잘못된 값은 기본값으로 떨어뜨려 공유 링크가 깨져도 앱이 죽지 않게 한다. */
export function parseFilters(params: URLSearchParams): Filters {
  const rawSort = params.get('sort') as SortKey | null
  const rating = Number(params.get('rating'))
  const genres = (params.get('genre') ?? '')
    .split(',')
    .map((g) => g.trim())
    .filter(Boolean)
  return {
    q: (params.get('q') ?? '').trim(),
    genres: [...new Set(genres)],
    minRating: Number.isFinite(rating) && rating > 0 && rating <= 10 ? rating : 0,
    sort: rawSort && SORT_KEYS.includes(rawSort) ? rawSort : 'default',
  }
}

/** 필터 -> URL 쿼리. 기본값은 생략해 URL 을 짧게 유지한다. */
export function serializeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.genres.length) params.set('genre', filters.genres.join(','))
  if (filters.minRating > 0) params.set('rating', String(filters.minRating))
  if (filters.sort !== 'default') params.set('sort', filters.sort)
  return params
}

export function hasActiveFilters(filters: Filters): boolean {
  return filters.q !== '' || filters.genres.length > 0 || filters.minRating > 0 || filters.sort !== 'default'
}

export function applyFilters(shows: Show[], filters: Pick<Filters, 'genres' | 'minRating' | 'sort'>): Show[] {
  const filtered = shows.filter((show) => {
    if (filters.minRating > 0 && (show.rating ?? 0) < filters.minRating) return false
    // 선택한 장르를 모두 포함하는 작품만 남긴다(AND).
    return filters.genres.every((g) => show.genres.includes(g))
  })
  return sortShows(filtered, filters.sort)
}

export function sortShows(shows: Show[], sort: SortKey): Show[] {
  if (sort === 'default') return shows
  const copy = [...shows]
  switch (sort) {
    case 'rating':
      // 평점이 없는 작품은 항상 뒤로 보낸다.
      return copy.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || a.name.localeCompare(b.name))
    case 'newest':
      return copy.sort((a, b) => (b.year ?? -1) - (a.year ?? -1) || a.name.localeCompare(b.name))
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name))
  }
}
