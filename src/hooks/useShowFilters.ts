import { useCallback, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseFilters, serializeFilters } from '../lib/filters'
import type { Filters } from '../lib/types'

/**
 * 필터 상태의 단일 출처(single source of truth)는 URL 쿼리다.
 * 별도 state 를 두지 않으므로 새로고침, 뒤로가기, 링크 공유 시 항상 같은 화면이 복원된다.
 */
export function useShowFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])

  // react-router 의 setSearchParams 함수형 업데이트는 setState 와 달리 "큐잉"되지 않고 렌더 시점의 params 를 기준으로 계산된다.
  // 같은 틱에 두 번 호출하면 앞선 변경이 사라지므로, 마지막으로 쓴 값을 ref 로 들고 있다가 그 위에 누적한다.
  const latest = useRef(params)
  latest.current = params

  const apply = useCallback(
    (change: (current: Filters) => Filters) => {
      const next = serializeFilters(change(parseFilters(latest.current)))
      latest.current = next
      // replace: 필터를 만질 때마다 히스토리가 쌓여 뒤로가기가 무력해지는 것을 막는다.
      setParams(next, { replace: true })
    },
    [setParams],
  )

  const update = useCallback((patch: Partial<Filters>) => apply((cur) => ({ ...cur, ...patch })), [apply])

  const toggleGenre = useCallback(
    (genre: string) =>
      apply((cur) => ({
        ...cur,
        genres: cur.genres.includes(genre) ? cur.genres.filter((g) => g !== genre) : [...cur.genres, genre],
      })),
    [apply],
  )

  const reset = useCallback(() => {
    latest.current = new URLSearchParams()
    setParams(latest.current, { replace: true })
  }, [setParams])

  return { filters, update, toggleGenre, reset }
}
