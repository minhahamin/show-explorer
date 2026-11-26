import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef } from 'react'
import { detailOptions } from '../api/queries'

const INTENT_DELAY = 120

/**
 * hover/focus 시 상세 데이터를 미리 가져온다.
 * - 120ms 의도 지연: 마우스가 카드 위를 스쳐 지나갈 때 불필요한 요청이 나가지 않도록 한다.
 * - prefetchQuery 는 캐시가 fresh 하면 요청하지 않으므로 같은 카드에 반복 hover 해도 중복 호출이 없다.
 */
export function usePrefetchShow(id: number) {
  const client = useQueryClient()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  const start = useCallback(() => {
    cancel()
    timer.current = setTimeout(() => {
      void client.prefetchQuery(detailOptions(id))
    }, INTENT_DELAY)
  }, [client, id, cancel])

  useEffect(() => cancel, [cancel])

  return { start, cancel }
}
