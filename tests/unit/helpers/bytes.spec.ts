import { describe, it, expect } from 'vitest'

import { prettyPrintByteString } from '../../../src/helpers/bytes'

describe.concurrent('helpers/prettyPrintByteString', () => {
  it('uses binary units', () => {
    expect(prettyPrintByteString(33285996544)).toBe('31 GiB')
    expect(prettyPrintByteString(86148700)).toBe('82.2 MiB')
    expect(prettyPrintByteString(1024)).toBe('1 KiB')
  })

  it('appends B to strings', () => {
    expect(prettyPrintByteString('12')).toBe('12 B')
  })
})
