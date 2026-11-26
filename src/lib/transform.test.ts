import { describe, expect, it } from 'vitest'
import { parseYear, stripHtml, toHttps, toShow, toShowDetail } from './transform'
import type { RawShow } from './types'

const raw: RawShow = {
  id: 1,
  name: 'Under the Dome',
  genres: ['Drama', 'Thriller'],
  status: 'Ended',
  premiered: '2013-06-24',
  runtime: 60,
  rating: { average: 6.6 },
  network: { name: 'CBS' },
  image: { medium: 'http://static.tvmaze.com/m.jpg', original: 'http://static.tvmaze.com/o.jpg' },
  summary: '<p>A <b>dome</b> appears &amp; traps a town.</p><p>Second&nbsp;paragraph.</p>',
}

describe('stripHtml', () => {
  it('태그를 제거하고 엔티티를 복원한다', () => {
    expect(stripHtml(raw.summary)).toBe('A dome appears & traps a town. Second paragraph.')
  })
  it('null/undefined 는 빈 문자열', () => {
    expect(stripHtml(null)).toBe('')
    expect(stripHtml(undefined)).toBe('')
  })
})

describe('toHttps / parseYear', () => {
  it('http 를 https 로 올린다', () => {
    expect(toHttps('http://a.com/x.jpg')).toBe('https://a.com/x.jpg')
    expect(toHttps(null)).toBeNull()
  })
  it('연도를 파싱하고 잘못된 값은 null', () => {
    expect(parseYear('2013-06-24')).toBe(2013)
    expect(parseYear('')).toBeNull()
    expect(parseYear('abcd')).toBeNull()
  })
})

describe('toShow', () => {
  it('원본 응답을 앱 모델로 변환한다', () => {
    expect(toShow(raw)).toMatchObject({
      id: 1,
      name: 'Under the Dome',
      rating: 6.6,
      year: 2013,
      network: 'CBS',
      runtime: 60,
      imageMedium: 'https://static.tvmaze.com/m.jpg',
      imageOriginal: 'https://static.tvmaze.com/o.jpg',
    })
  })

  it('누락된 필드를 안전한 기본값으로 채운다', () => {
    const show = toShow({ id: 2, name: 'Bare', rating: { average: null }, image: null })
    expect(show).toMatchObject({
      genres: [],
      rating: null,
      year: null,
      network: null,
      imageMedium: null,
      imageOriginal: null,
      summary: '',
    })
  })

  it('network 가 없으면 webChannel 을 사용하고 original 이 없으면 medium 으로 대체한다', () => {
    const show = toShow({ id: 3, name: 'Web', webChannel: { name: 'Netflix' }, image: { medium: 'https://x/m.jpg' } })
    expect(show.network).toBe('Netflix')
    expect(show.imageOriginal).toBe('https://x/m.jpg')
  })
})

describe('toShowDetail', () => {
  it('출연진을 person 기준으로 중복 제거하고 시즌 수를 센다', () => {
    const detail = toShowDetail({
      ...raw,
      _embedded: {
        cast: [
          { person: { id: 10, name: 'A', image: { medium: 'http://p/a.jpg' } }, character: { name: 'X' } },
          { person: { id: 10, name: 'A' }, character: { name: 'Y' } },
          { person: { id: 11, name: 'B' }, character: { name: 'Z' } },
        ],
        seasons: [{}, {}, {}],
      },
    })
    expect(detail.cast.map((c) => c.personId)).toEqual([10, 11])
    expect(detail.cast[0]?.image).toBe('https://p/a.jpg')
    expect(detail.seasonCount).toBe(3)
  })
})
