import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { useShowFilters } from './useShowFilters'

function setup(initial: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[initial]}>{children}</MemoryRouter>
  )
  return renderHook(
    () => {
      const api = useShowFilters()
      const location = useLocation()
      return { ...api, search: location.search }
    },
    { wrapper },
  )
}

describe('useShowFilters', () => {
  it('초기 URL 쿼리에서 상태를 복원한다', () => {
    const { result } = setup('/?q=dark&genre=Drama,Crime&rating=8&sort=rating')
    expect(result.current.filters).toEqual({ q: 'dark', genres: ['Drama', 'Crime'], minRating: 8, sort: 'rating' })
  })

  it('필터 변경이 URL 쿼리에 반영된다', () => {
    const { result } = setup('/')
    act(() => result.current.update({ minRating: 7, sort: 'newest' }))
    expect(new URLSearchParams(result.current.search).get('rating')).toBe('7')
    expect(new URLSearchParams(result.current.search).get('sort')).toBe('newest')
  })

  it('장르 토글은 연속 호출에도 이전 선택을 유지한다', () => {
    const { result } = setup('/')
    act(() => {
      result.current.toggleGenre('Drama')
      result.current.toggleGenre('Comedy')
    })
    expect(result.current.filters.genres).toEqual(['Drama', 'Comedy'])
    act(() => result.current.toggleGenre('Drama'))
    expect(result.current.filters.genres).toEqual(['Comedy'])
  })

  it('기본값으로 되돌리면 쿼리가 비워진다', () => {
    const { result } = setup('/?q=x&sort=name')
    act(() => result.current.reset())
    expect(result.current.search).toBe('')
    expect(result.current.filters.q).toBe('')
  })
})
