import { describe, expect, it } from 'vitest'
import { stockholmMonthRange } from './stockholm'

describe('stockholmMonthRange', () => {
  it('starts and ends at Stockholm midnight in winter time (UTC+1)', () => {
    const { start, end } = stockholmMonthRange('2026-11')
    expect(start.toISOString()).toBe('2026-10-31T23:00:00.000Z')
    expect(end.toISOString()).toBe('2026-11-30T23:00:00.000Z')
  })

  it('starts at Stockholm midnight in summer time (UTC+2)', () => {
    expect(stockholmMonthRange('2026-07').start.toISOString()).toBe('2026-06-30T22:00:00.000Z')
  })

  it('handles a range that spans a DST change', () => {
    const { start, end } = stockholmMonthRange('2026-03')
    expect(start.toISOString()).toBe('2026-02-28T23:00:00.000Z')
    expect(end.toISOString()).toBe('2026-03-31T22:00:00.000Z')
  })

  it('rolls December over into the next year', () => {
    expect(stockholmMonthRange('2026-12').end.toISOString()).toBe('2026-12-31T23:00:00.000Z')
  })

  it('puts a show at 00:30 on the 1st in the new month, not the old one', () => {
    const showStart = new Date('2026-11-30T23:30:00.000Z') // 00:30 on 1 December, Stockholm
    const nov = stockholmMonthRange('2026-11')
    const dec = stockholmMonthRange('2026-12')
    expect(showStart < nov.end).toBe(false)
    expect(showStart >= dec.start && showStart < dec.end).toBe(true)
  })
})
