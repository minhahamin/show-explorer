import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { HeartIcon } from '../components/Icons'
import { ShowCard } from '../components/ShowCard'
import { EmptyState } from '../components/States'
import { useFavorites } from '../hooks/useFavorites'

export function FavoritesPage() {
  const { favorites } = useFavorites()

  useEffect(() => {
    document.title = '즐겨찾기 - Show Explorer'
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">즐겨찾기</h1>
      <p className="mt-2 text-sm text-muted" role="status">
        {favorites.length}편 저장됨. 이 브라우저(localStorage)에만 저장됩니다.
      </p>
      {favorites.length === 0 ? (
        <EmptyState
          title="아직 저장한 작품이 없어요"
          message="카드의 하트를 눌러 나중에 볼 작품을 모아 보세요."
          action={
            <Link
              to="/"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-strong"
            >
              <HeartIcon width={16} height={16} />
              작품 둘러보기
            </Link>
          }
        />
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {favorites.map((show) => (
            <ShowCard key={show.id} show={show} />
          ))}
        </ul>
      )}
    </div>
  )
}
