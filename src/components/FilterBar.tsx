import { GENRES, RATING_OPTIONS, SORT_LABELS, hasActiveFilters } from '../lib/filters'
import type { Filters, SortKey } from '../lib/types'

interface Props {
  filters: Filters
  onToggleGenre: (genre: string) => void
  onChange: (patch: Partial<Filters>) => void
  onReset: () => void
}

const selectCls =
  'h-10 rounded-full border border-line bg-surface px-4 text-sm text-fg transition-colors hover:border-accent'

export function FilterBar({ filters, onToggleGenre, onChange, onReset }: Props) {
  return (
    <section aria-label="필터와 정렬" className="space-y-4">
      <div role="group" aria-label="장르 (선택한 장르를 모두 포함)" className="flex flex-wrap gap-2">
        {GENRES.map((genre) => {
          const active = filters.genres.includes(genre)
          return (
            <button
              key={genre}
              type="button"
              aria-pressed={active}
              onClick={() => onToggleGenre(genre)}
              className={`h-9 rounded-full border px-3.5 text-sm transition-colors ${
                active
                  ? 'border-accent bg-accent text-on-accent'
                  : 'border-line bg-surface text-fg hover:border-accent hover:bg-accent-soft'
              }`}
            >
              {genre}
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm text-muted">
          평점
          <select
            className={selectCls}
            value={filters.minRating}
            onChange={(e) => onChange({ minRating: Number(e.target.value) })}
          >
            {RATING_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r === 0 ? '전체' : `${r}점 이상`}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          정렬
          <select
            className={selectCls}
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as SortKey })}
          >
            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
              <option key={key} value={key}>
                {SORT_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
        {hasActiveFilters(filters) && (
          <button
            type="button"
            onClick={onReset}
            className="h-10 rounded-full px-3 text-sm font-medium text-accent-strong underline-offset-4 hover:underline"
          >
            필터 초기화
          </button>
        )}
      </div>
    </section>
  )
}
