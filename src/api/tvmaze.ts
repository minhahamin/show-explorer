import { toShow, toShowDetail } from '../lib/transform'
import type { RawSearchResult, RawShow, Show, ShowDetail } from '../lib/types'

export const API_BASE = 'https://api.tvmaze.com'

export class ApiError extends Error {
  readonly status: number
  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, signal?: AbortSignal): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, { signal })
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') throw err
    throw new ApiError(0, '네트워크에 연결할 수 없습니다.')
  }
  if (!res.ok) throw new ApiError(res.status, `요청에 실패했습니다. (${res.status})`)
  return (await res.json()) as T
}

/** 한 페이지(최대 250건). 마지막 페이지를 넘으면 TVmaze 가 404 를 주므로 빈 배열로 취급한다. */
export async function fetchShowsPage(page: number, signal?: AbortSignal): Promise<Show[]> {
  try {
    const raw = await request<RawShow[]>(`/shows?page=${page}`, signal)
    return raw.map(toShow)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return []
    throw err
  }
}

export async function searchShows(query: string, signal?: AbortSignal): Promise<Show[]> {
  const raw = await request<RawSearchResult[]>(`/search/shows?q=${encodeURIComponent(query)}`, signal)
  return raw.map((r) => toShow(r.show))
}

export async function fetchShowDetail(id: number, signal?: AbortSignal): Promise<ShowDetail> {
  const raw = await request<RawShow>(`/shows/${id}?embed[]=cast&embed[]=seasons`, signal)
  return toShowDetail(raw)
}
