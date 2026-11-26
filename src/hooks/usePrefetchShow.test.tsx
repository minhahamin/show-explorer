import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { showKeys } from '../api/queries'
import { usePrefetchShow } from './usePrefetchShow'

describe('usePrefetchShow', () => {
  const fetchMock = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    fetchMock.mockReset()
    fetchMock.mockResolvedValue({ ok: true, status: 200, json: async () => ({ id: 7, name: 'Seven' }) })
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function setup() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    )
    return { client, ...renderHook(() => usePrefetchShow(7), { wrapper }) }
  }

  it('hover 가 의도 지연(120ms) 이상 유지되면 상세를 캐시에 채운다', async () => {
    const { client, result } = setup()
    act(() => result.current.start())
    await act(async () => void (await vi.advanceTimersByTimeAsync(130)))
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/shows/7')
    expect(client.getQueryData(showKeys.detail(7))).toMatchObject({ id: 7, name: 'Seven' })
  })

  it('지연 안에 마우스가 벗어나면 요청하지 않는다', async () => {
    const { result } = setup()
    act(() => result.current.start())
    act(() => result.current.cancel())
    await act(async () => void (await vi.advanceTimersByTimeAsync(300)))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('캐시가 fresh 하면 다시 hover 해도 중복 요청하지 않는다', async () => {
    const { result } = setup()
    for (let i = 0; i < 2; i++) {
      act(() => result.current.start())
      await act(async () => void (await vi.advanceTimersByTimeAsync(130)))
    }
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
