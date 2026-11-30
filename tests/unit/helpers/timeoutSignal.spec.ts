import { afterEach, describe, expect, it, vi } from 'vitest'
import { timeoutSignal } from '../../../src/helpers/timeoutSignal'

describe('timeoutSignal', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('aborts with a TimeoutError when AbortSignal.timeout is missing', () => {
    vi.useFakeTimers()
    vi.stubGlobal('AbortSignal', { timeout: undefined })
    const signal = timeoutSignal(1000)
    expect(signal.aborted).toBe(false)
    vi.advanceTimersByTime(1000)
    expect(signal.aborted).toBe(true)
    expect(signal.reason.name).toBe('TimeoutError')
  })
})
