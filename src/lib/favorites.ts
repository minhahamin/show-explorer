import type { Show } from './types'

/** 즐겨찾기에는 목록 렌더에 필요한 최소 정보만 저장한다(네트워크 없이도 목록이 보이도록). */
export type FavoriteShow = Pick<Show, 'id' | 'name' | 'rating' | 'year' | 'genres' | 'imageMedium'>

export const FAVORITES_KEY = 'show-explorer:favorites'

export function toFavorite(show: Show): FavoriteShow {
  return {
    id: show.id,
    name: show.name,
    rating: show.rating,
    year: show.year,
    genres: show.genres,
    imageMedium: show.imageMedium,
  }
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

function isFavorite(value: unknown): value is FavoriteShow {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.id === 'number' && typeof v.name === 'string' && Array.isArray(v.genres)
}

/** useSyncExternalStore 와 맞물리도록 snapshot 참조가 변경 시에만 바뀌는 작은 스토어. */
export function createFavoritesStore(getStorage: () => StorageLike | null) {
  let snapshot: FavoriteShow[] | null = null
  const listeners = new Set<() => void>()

  function load(): FavoriteShow[] {
    try {
      const raw = getStorage()?.getItem(FAVORITES_KEY)
      if (!raw) return []
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed.filter(isFavorite) : []
    } catch {
      return [] // 손상된 JSON, 접근 차단(프라이빗 모드) 등
    }
  }

  function emit() {
    listeners.forEach((l) => l())
  }

  const store = {
    getSnapshot(): FavoriteShow[] {
      if (snapshot === null) snapshot = load()
      return snapshot
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    toggle(show: FavoriteShow) {
      const current = store.getSnapshot()
      snapshot = current.some((f) => f.id === show.id)
        ? current.filter((f) => f.id !== show.id)
        : [show, ...current]
      try {
        getStorage()?.setItem(FAVORITES_KEY, JSON.stringify(snapshot))
      } catch {
        // 저장에 실패해도 메모리 상태는 유지한다.
      }
      emit()
    },
    /** 다른 탭에서 바뀐 값을 반영 */
    reload() {
      snapshot = load()
      emit()
    },
  }
  return store
}

export const favoritesStore = createFavoritesStore(() => {
  try {
    return window.localStorage
  } catch {
    return null
  }
})

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === FAVORITES_KEY) favoritesStore.reload()
  })
}
