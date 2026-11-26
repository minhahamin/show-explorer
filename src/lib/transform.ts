import type { CastMember, RawCastMember, RawShow, Show, ShowDetail } from './types'

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&#x27;': "'",
  '&nbsp;': ' ',
}

/** TVmaze summary 는 HTML 문자열이다. dangerouslySetInnerHTML 을 피하기 위해 평문으로 변환한다. */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return ''
  return html
    .replace(/<\s*br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(?:amp|lt|gt|quot|nbsp|#39|#x27);/g, (m) => ENTITIES[m] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
}

/** 이미지 URL 이 http 로 내려오는 경우가 있어 https 로 올려 mixed content 를 막는다. */
export function toHttps(url: string | null | undefined): string | null {
  if (!url) return null
  return url.replace(/^http:\/\//i, 'https://')
}

export function parseYear(date: string | null | undefined): number | null {
  if (!date) return null
  const year = Number.parseInt(date.slice(0, 4), 10)
  return Number.isFinite(year) ? year : null
}

export function toShow(raw: RawShow): Show {
  const rating = raw.rating?.average
  return {
    id: raw.id,
    name: raw.name,
    genres: raw.genres ?? [],
    rating: typeof rating === 'number' ? rating : null,
    year: parseYear(raw.premiered),
    status: raw.status ?? null,
    language: raw.language ?? null,
    network: raw.network?.name ?? raw.webChannel?.name ?? null,
    runtime: raw.runtime ?? raw.averageRuntime ?? null,
    officialSite: raw.officialSite ?? null,
    summary: stripHtml(raw.summary),
    imageMedium: toHttps(raw.image?.medium),
    imageOriginal: toHttps(raw.image?.original) ?? toHttps(raw.image?.medium),
  }
}

export function toCastMember(raw: RawCastMember): CastMember {
  return {
    personId: raw.person.id,
    name: raw.person.name,
    character: raw.character.name,
    image: toHttps(raw.person.image?.medium),
  }
}

export function toShowDetail(raw: RawShow): ShowDetail {
  // 같은 배우가 여러 배역으로 중복 등장하므로 person 기준으로 한 번만 남긴다.
  const seen = new Set<number>()
  const cast: CastMember[] = []
  for (const c of (raw._embedded?.cast ?? []).map(toCastMember)) {
    if (seen.has(c.personId)) continue
    seen.add(c.personId)
    cast.push(c)
  }
  return {
    ...toShow(raw),
    cast,
    seasonCount: raw._embedded?.seasons?.length ?? 0,
  }
}
