import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { detailOptions } from '../api/queries'
import { ApiError } from '../api/tvmaze'
import { FavoriteButton } from '../components/FavoriteButton'
import { ArrowLeftIcon, ExternalIcon, StarIcon } from '../components/Icons'
import { Poster } from '../components/Poster'
import { ErrorState } from '../components/States'
import { toFavorite } from '../lib/favorites'
import type { ShowDetail } from '../lib/types'

const STATUS_LABEL: Record<string, string> = {
  Running: '방영 중',
  Ended: '종영',
  'To Be Determined': '미정',
  'In Development': '제작 중',
}

export function DetailPage() {
  const { id } = useParams()
  const showId = Number(id)
  const valid = Number.isInteger(showId) && showId > 0
  const navigate = useNavigate()
  const location = useLocation()

  const query = useQuery({ ...detailOptions(valid ? showId : 0), enabled: valid })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [showId])

  useEffect(() => {
    document.title = query.data ? `${query.data.name} - Show Explorer` : 'Show Explorer'
  }, [query.data])

  // 앱 안에서 들어왔으면 뒤로가기(필터/스크롤 복원), 링크로 직접 들어왔으면 홈으로.
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/'))

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6">
      <button
        type="button"
        onClick={goBack}
        className="mb-6 inline-flex h-10 items-center gap-2 rounded-full pr-3 text-sm font-medium text-muted hover:text-fg"
      >
        <ArrowLeftIcon width={18} height={18} />
        목록으로
      </button>

      {!valid ? (
        <ErrorState title="잘못된 주소예요" message="작품 번호를 확인해 주세요." />
      ) : query.isPending ? (
        <DetailSkeleton />
      ) : query.isError ? (
        query.error instanceof ApiError && query.error.status === 404 ? (
          <ErrorState title="작품을 찾을 수 없어요" message="삭제되었거나 존재하지 않는 작품입니다." />
        ) : (
          <ErrorState
            message={query.error instanceof Error ? query.error.message : undefined}
            onRetry={() => void query.refetch()}
            busy={query.isRefetching}
          />
        )
      ) : (
        <DetailView show={query.data} />
      )}
    </div>
  )
}

function DetailView({ show }: { show: ShowDetail }) {
  const facts: [string, string][] = [
    ['상태', show.status ? (STATUS_LABEL[show.status] ?? show.status) : ''],
    ['첫 방영', show.year ? `${show.year}년` : ''],
    ['방송사', show.network ?? ''],
    ['언어', show.language ?? ''],
    ['러닝타임', show.runtime ? `${show.runtime}분` : ''],
    ['시즌', show.seasonCount ? `${show.seasonCount}개` : ''],
  ]

  return (
    <article className="grid gap-8 md:grid-cols-[280px_1fr] md:gap-12">
      <div className="mx-auto w-full max-w-[280px] md:mx-0">
        <Poster
          src={show.imageOriginal}
          alt={`${show.name} 포스터`}
          priority
          className="rounded-2xl border border-line shadow-md"
        />
      </div>

      <div>
        <h1 className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{show.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {show.rating !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent-strong">
              <StarIcon width={14} height={14} />
              <span className="sr-only">평점</span>
              {show.rating.toFixed(1)}
            </span>
          )}
          {show.genres.map((g) => (
            <span key={g} className="rounded-full border border-line px-3 py-1 text-sm text-muted">
              {g}
            </span>
          ))}
        </div>

        <p className="mt-6 max-w-prose leading-relaxed text-fg/90">{show.summary || '등록된 줄거리가 없어요.'}</p>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 sm:grid-cols-3">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-0.5 text-sm font-medium">{v}</dd>
              </div>
            ))}
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          <FavoriteButton show={toFavorite(show)} variant="solid" />
          {show.officialSite && (
            <a
              href={show.officialSite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium hover:bg-accent-soft"
            >
              공식 사이트
              <ExternalIcon width={16} height={16} />
              <span className="sr-only">(새 탭에서 열림)</span>
            </a>
          )}
        </div>

        {show.cast.length > 0 && (
          <section className="mt-12" aria-labelledby="cast-title">
            <h2 id="cast-title" className="text-lg font-semibold">
              출연진
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {show.cast.slice(0, 12).map((c) => (
                <li key={c.personId} className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-surface-2">
                    {c.image && (
                      <img src={c.image} alt="" width={48} height={48} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{c.name}</p>
                    <p className="truncate text-xs text-muted">{c.character}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  )
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-[280px_1fr] md:gap-12" aria-busy="true" aria-label="불러오는 중">
      <div className="mx-auto aspect-[210/295] w-full max-w-[280px] animate-pulse rounded-2xl bg-surface-2 md:mx-0" />
      <div className="space-y-4">
        <div className="h-10 w-2/3 animate-pulse rounded bg-surface-2" />
        <div className="h-7 w-1/2 animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-full animate-pulse rounded bg-surface-2" />
        <div className="h-4 w-4/5 animate-pulse rounded bg-surface-2" />
      </div>
    </div>
  )
}
