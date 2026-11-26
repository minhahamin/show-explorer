import { useIsFavorite, useFavorites } from '../hooks/useFavorites'
import type { FavoriteShow } from '../lib/favorites'
import { HeartIcon } from './Icons'

interface Props {
  show: FavoriteShow
  variant?: 'overlay' | 'solid'
}

export function FavoriteButton({ show, variant = 'overlay' }: Props) {
  const active = useIsFavorite(show.id)
  const { toggle } = useFavorites()

  const base =
    variant === 'overlay'
      ? 'absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-bg/80 backdrop-blur-sm'
      : 'inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium'

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={variant === 'overlay' ? `${show.name} 즐겨찾기` : undefined}
      onClick={() => toggle(toFavoriteShow(show))}
      className={`${base} transition-colors hover:bg-accent-soft ${active ? 'text-accent-strong' : 'text-fg'}`}
    >
      <HeartIcon filled={active} width={18} height={18} />
      {variant === 'solid' && <span>{active ? '즐겨찾기 해제' : '즐겨찾기 추가'}</span>}
    </button>
  )
}

function toFavoriteShow(show: FavoriteShow): FavoriteShow {
  const { id, name, rating, year, genres, imageMedium } = show
  return { id, name, rating, year, genres, imageMedium }
}
