import { useEffect, useRef, useState } from 'react'
import { useDebouncedValue } from './useDebouncedValue'

/**
 * 입력창(draft)은 즉시 반응하고, URL 반영은 디바운스한다.
 * URL 이 외부에서 바뀌면(뒤로가기, 필터 초기화 등) 입력창도 따라간다.
 * lastCommitted 로 "내가 방금 URL 에 쓴 값"과 "외부 변경"을 구분해 입력 중 되감김을 막는다.
 */
export function useSearchDraft(urlValue: string, commit: (value: string) => void, delay = 350) {
  const [draft, setDraft] = useState(urlValue)
  const debounced = useDebouncedValue(draft, delay)
  const lastCommitted = useRef(urlValue)

  useEffect(() => {
    const next = debounced.trim()
    if (next !== lastCommitted.current) {
      lastCommitted.current = next
      commit(next)
    }
  }, [debounced, commit])

  useEffect(() => {
    if (urlValue !== lastCommitted.current) {
      lastCommitted.current = urlValue
      setDraft(urlValue)
    }
  }, [urlValue])

  return [draft, setDraft] as const
}
