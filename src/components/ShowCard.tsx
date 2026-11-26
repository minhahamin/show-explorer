import { Link } from 'react-router-dom'
import { usePrefetchShow } from '../hooks/usePrefetchShow'
import type { FavoriteShow } from '../lib/favorites'
import { FavoriteButton } from './FavoriteButton'
import { StarIcon } from './Icons'
import { Poster } from './Poster'

interface Props {
  show: FavoriteShow
  priority?: boolean
}

export function ShowCard({ show, priority }: Props) {
  const prefetch = usePrefetchShow(show.id)
  const genres = show.genres.slice(0, 2).join(' / ')

  return (
    <li className="group relative">
      <Link
        to={`/show/${show.id}`}
        onMouseEnter={prefetch.start}
        onMouseLeave={prefetch.cancel}
        onFocus={prefetch.start}
        onBlur={prefetch.cancel}
        className="block rounded-xl"
      >
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md">
          <Poster src={show.imageMedium} alt={`${show.name} 포스터`} priority={priority} />
        </div>
        <div className="mt-2.5 px-0.5">
          <h3 className="line-clamp-1 text-[15px] font-semibold leading-snug">{show.name}</h3>
          <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-xs text-muted">
            {show.rating !== null ? (
              <span className="inline-flex items-center gap-0.5 font-medium text-accent-strong">
                <StarIcon width={12} height={12} />
                <span className="sr-only">평점</span>
                {show.rating.toFixed(1)}
              </span>
            ) : (
              <span>평점 없음</span>
            )}
            {show.year !== null && <span aria-hidden="true">·</span>}
            {show.year !== null && <span>{show.year}</span>}
            {genres && <span aria-hidden="true">·</span>}
            {genres && <span className="truncate">{genres}</span>}
          </p>
        </div>
      </Link>
      <FavoriteButton show={show} />
    </li>
  )
}

export function ShowCardSkeleton() {
  return (
    <li aria-hidden="true">
      <div className="aspect-[210/295] w-full animate-pulse rounded-xl bg-surface-2" />
      <div className="mt-2.5 h-4 w-3/4 animate-pulse rounded bg-surface-2" />
      <div className="mt-1.5 h-3 w-1/2 animate-pulse rounded bg-surface-2" />
    </li>
  )
}
