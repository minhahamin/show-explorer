import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSearchDraft } from './useSearchDraft'

describe('useSearchDraft', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('입력은 즉시 반영하고 URL 커밋은 디바운스한다', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useSearchDraft('', commit, 300))

    act(() => result.current[1]('b'))
    act(() => result.current[1]('br'))
    act(() => result.current[1]('bre'))
    expect(result.current[0]).toBe('bre')
    expect(commit).not.toHaveBeenCalled()

    act(() => void vi.advanceTimersByTime(299))
    expect(commit).not.toHaveBeenCalled()
    act(() => void vi.advanceTimersByTime(1))
    expect(commit).toHaveBeenCalledTimes(1)
    expect(commit).toHaveBeenCalledWith('bre')
  })

  it('URL 이 외부에서 바뀌면 입력창이 따라간다', () => {
    const commit = vi.fn()
    const { result, rerender } = renderHook(({ url }) => useSearchDraft(url, commit, 300), {
      initialProps: { url: 'dark' },
    })
    expect(result.current[0]).toBe('dark')
    rerender({ url: '' }) // 필터 초기화 / 뒤로가기
    expect(result.current[0]).toBe('')
    act(() => void vi.advanceTimersByTime(500))
    expect(commit).not.toHaveBeenCalled() // 외부 변경을 다시 URL 에 쓰지 않는다
  })

  it('앞뒤 공백은 제거해서 커밋한다', () => {
    const commit = vi.fn()
    const { result } = renderHook(() => useSearchDraft('', commit, 100))
    act(() => result.current[1]('  lost  '))
    act(() => void vi.advanceTimersByTime(100))
    expect(commit).toHaveBeenCalledWith('lost')
  })
})
