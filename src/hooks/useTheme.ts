import { useCallback, useEffect, useState } from 'react'

const KEY = 'show-explorer:theme'

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
  }, [dark])

  const toggle = useCallback(() => {
    setDark((prev) => {
      try {
        localStorage.setItem(KEY, prev ? 'light' : 'dark')
      } catch {
        // 저장 불가 환경에서도 토글은 동작한다.
      }
      return !prev
    })
  }, [])

  return { dark, toggle }
}
