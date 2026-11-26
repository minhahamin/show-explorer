import { useSyncExternalStore } from 'react'
import { favoritesStore } from '../lib/favorites'

export function useFavorites() {
  const favorites = useSyncExternalStore(favoritesStore.subscribe, favoritesStore.getSnapshot, favoritesStore.getSnapshot)
  return { favorites, toggle: favoritesStore.toggle }
}

export function useIsFavorite(id: number) {
  return useSyncExternalStore(
    favoritesStore.subscribe,
    () => favoritesStore.getSnapshot().some((f) => f.id === id),
    () => false,
  )
}
