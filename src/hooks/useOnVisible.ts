import { useEffect, useRef } from 'react'

/**
 * 센티널 요소가 화면(+rootMargin) 안에 보이면 onVisible 을 호출한다.
 * onVisible 이 바뀔 때마다 observer 를 새로 만든다. 새 observer 는 생성 직후 현재 교차 상태를
 * 한 번 통지하므로, "아직 센티널이 보이는데 데이터가 모자란" 경우(필터 결과가 적을 때)에도 이어서 로드된다.
 */
export function useOnVisible<T extends Element>(onVisible: () => void, enabled = true, rootMargin = '600px') {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!enabled || !node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) onVisible()
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [onVisible, enabled, rootMargin])

  return ref
}
