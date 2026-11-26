import { describe, expect, it, vi } from 'vitest'
import { FAVORITES_KEY, createFavoritesStore, type FavoriteShow } from './favorites'

const a: FavoriteShow = { id: 1, name: 'A', rating: 8, year: 2020, genres: ['Drama'], imageMedium: null }
const b: FavoriteShow = { id: 2, name: 'B', rating: null, year: null, genres: [], imageMedium: null }

function memoryStorage(initial: Record<string, string> = {}) {
  const data = { ...initial }
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => void (data[k] = v),
  }
}

describe('favorites store', () => {
  it('토글로 추가/제거하고 localStorage 에 저장한다', () => {
    const storage = memoryStorage()
    const store = createFavoritesStore(() => storage)
    store.toggle(a)
    store.toggle(b)
    expect(store.getSnapshot().map((f) => f.id)).toEqual([2, 1])
    expect(JSON.parse(storage.data[FAVORITES_KEY] ?? '[]')).toHaveLength(2)
    store.toggle(a)
    expect(store.getSnapshot().map((f) => f.id)).toEqual([2])
  })

  it('저장된 값을 불러오고 형식이 잘못된 항목은 무시한다', () => {
    const storage = memoryStorage({ [FAVORITES_KEY]: JSON.stringify([a, { foo: 1 }, 'x']) })
    const store = createFavoritesStore(() => storage)
    expect(store.getSnapshot()).toEqual([a])
  })

  it('손상된 JSON 이어도 빈 목록으로 시작한다', () => {
    const store = createFavoritesStore(() => memoryStorage({ [FAVORITES_KEY]: '{broken' }))
    expect(store.getSnapshot()).toEqual([])
  })

  it('storage 를 쓸 수 없어도 메모리 상태로 동작한다', () => {
    const store = createFavoritesStore(() => null)
    store.toggle(a)
    expect(store.getSnapshot()).toEqual([a])
  })

  it('변경 시에만 snapshot 참조가 바뀌고 구독자에게 알린다', () => {
    const store = createFavoritesStore(() => memoryStorage())
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    const first = store.getSnapshot()
    expect(store.getSnapshot()).toBe(first)
    store.toggle(a)
    expect(store.getSnapshot()).not.toBe(first)
    expect(listener).toHaveBeenCalledTimes(1)
    unsubscribe()
    store.toggle(b)
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
