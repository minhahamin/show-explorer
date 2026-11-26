import { useState } from 'react'
import { FilmIcon } from './Icons'

interface PosterProps {
  src: string | null
  alt: string
  /** 첫 화면에 보이는 이미지는 lazy 를 끄고 우선 로드한다. */
  priority?: boolean
  className?: string
}

/**
 * 레이아웃 시프트 방지: 이미지가 로드되기 전에도 aspect-ratio 로 영역을 확보한다.
 * TVmaze medium 포스터는 210x295 이므로 같은 비율을 쓰고, width/height 속성도 함께 지정한다.
 */
export function Poster({ src, alt, priority = false, className = '' }: PosterProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  return (
    <div className={`relative aspect-[210/295] w-full overflow-hidden bg-surface-2 ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          width={210}
          height={295}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted" role="img" aria-label={`${alt} 포스터 없음`}>
          <FilmIcon width={28} height={28} />
          <span className="px-3 text-center text-xs">이미지 없음</span>
        </div>
      )}
    </div>
  )
}
