import { describe, expect, it } from 'vitest'
import { DEFAULT_FILTERS, applyFilters, hasActiveFilters, parseFilters, serializeFilters, sortShows } from './filters'
import type { Show } from './types'

function make(partial: Partial<Show> & { id: number; name: string }): Show {
  return {
    genres: [],
    rating: null,
    year: null,
    status: null,
    language: null,
    network: null,
    runtime: null,
    officialSite: null,
    summary: '',
    imageMedium: null,
    imageOriginal: null,
    ...partial,
  }
}

const shows = [
  make({ id: 1, name: 'Bravo', genres: ['Drama', 'Crime'], rating: 8.5, year: 2010 }),
  make({ id: 2, name: 'Alpha', genres: ['Drama'], rating: 7.1, year: 2020 }),
  make({ id: 3, name: 'Charlie', genres: ['Comedy'], rating: null, year: 2015 }),
  make({ id: 4, name: 'Delta', genres: ['Drama', 'Comedy'], rating: 9.0, year: null }),
]

describe('parseFilters / serializeFilters', () => {
  it('쿼리를 필터로 파싱한다', () => {
    const f = parseFilters(new URLSearchParams('q=%20dark%20&genre=Drama,Crime,Drama&rating=7&sort=rating'))
    expect(f).toEqual({ q: 'dark', genres: ['Drama', 'Crime'], minRating: 7, sort: 'rating' })
  })

  it('잘못된 값은 기본값으로 대체한다', () => {
    const f = parseFilters(new URLSearchParams('rating=abc&sort=hack&genre='))
    expect(f).toEqual(DEFAULT_FILTERS)
    expect(parseFilters(new URLSearchParams('rating=-3')).minRating).toBe(0)
    expect(parseFilters(new URLSearchParams('rating=99')).minRating).toBe(0)
  })

  it('기본값은 쿼리에서 생략한다', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('')
  })

  it('직렬화 -> 파싱 왕복 시 동일하다', () => {
    const original = { q: 'the office', genres: ['Comedy', 'Drama'], minRating: 8, sort: 'newest' as const }
    expect(parseFilters(serializeFilters(original))).toEqual(original)
  })
})

describe('hasActiveFilters', () => {
  it('기본값이면 false, 하나라도 다르면 true', () => {
    expect(hasActiveFilters(DEFAULT_FILTERS)).toBe(false)
    expect(hasActiveFilters({ ...DEFAULT_FILTERS, sort: 'name' })).toBe(true)
  })
})

describe('applyFilters', () => {
  it('최소 평점 필터는 평점 없는 작품을 제외한다', () => {
    const r = applyFilters(shows, { genres: [], minRating: 7, sort: 'default' })
    expect(r.map((s) => s.id)).toEqual([1, 2, 4])
  })

  it('여러 장르는 AND 로 적용한다', () => {
    const r = applyFilters(shows, { genres: ['Drama', 'Comedy'], minRating: 0, sort: 'default' })
    expect(r.map((s) => s.id)).toEqual([4])
  })

  it('원본 배열을 변경하지 않는다', () => {
    const before = shows.map((s) => s.id)
    applyFilters(shows, { genres: [], minRating: 0, sort: 'rating' })
    expect(shows.map((s) => s.id)).toEqual(before)
  })
})

describe('sortShows', () => {
  it('평점순: 평점 없는 작품은 항상 마지막', () => {
    expect(sortShows(shows, 'rating').map((s) => s.id)).toEqual([4, 1, 2, 3])
  })
  it('최신순: 연도 없는 작품은 마지막', () => {
    expect(sortShows(shows, 'newest').map((s) => s.id)).toEqual([2, 3, 1, 4])
  })
  it('이름순', () => {
    expect(sortShows(shows, 'name').map((s) => s.name)).toEqual(['Alpha', 'Bravo', 'Charlie', 'Delta'])
  })
  it('기본 정렬은 API 순서를 유지', () => {
    expect(sortShows(shows, 'default')).toBe(shows)
  })
})
