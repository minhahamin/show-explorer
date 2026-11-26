/** TVmaze 원본 응답 중 이 앱이 사용하는 필드만 정의한다. */
export interface RawImage {
  medium?: string | null
  original?: string | null
}

export interface RawShow {
  id: number
  name: string
  genres?: string[]
  status?: string | null
  language?: string | null
  runtime?: number | null
  averageRuntime?: number | null
  premiered?: string | null
  ended?: string | null
  officialSite?: string | null
  rating?: { average?: number | null } | null
  network?: { name?: string | null } | null
  webChannel?: { name?: string | null } | null
  image?: RawImage | null
  summary?: string | null
  _embedded?: {
    cast?: RawCastMember[]
    seasons?: unknown[]
  }
}

export interface RawCastMember {
  person: { id: number; name: string; image?: RawImage | null }
  character: { id?: number; name: string }
}

export interface RawSearchResult {
  score: number
  show: RawShow
}

/** 앱 내부에서 쓰는 정규화된 작품 모델 */
export interface Show {
  id: number
  name: string
  genres: string[]
  rating: number | null
  year: number | null
  status: string | null
  language: string | null
  network: string | null
  runtime: number | null
  officialSite: string | null
  summary: string
  imageMedium: string | null
  imageOriginal: string | null
}

export interface CastMember {
  personId: number
  name: string
  character: string
  image: string | null
}

export interface ShowDetail extends Show {
  cast: CastMember[]
  seasonCount: number
}

export type SortKey = 'default' | 'rating' | 'newest' | 'name'

export interface Filters {
  q: string
  genres: string[]
  minRating: number
  sort: SortKey
}
