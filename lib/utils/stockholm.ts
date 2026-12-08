/**
 * Every venue we list is in Göteborg, so "which month is this event in" and
 * "what time does it start" are questions about Stockholm time — not about the
 * timezone of whatever server happens to render the page (UTC on most hosts).
 */
export const TIME_ZONE = 'Europe/Stockholm'

const partsFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  hourCycle: 'h23',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

/** How far Stockholm wall-clock time is ahead of UTC at `instant`, in ms. */
function offsetAt(instant: number): number {
  const parts = partsFormatter.formatToParts(new Date(instant))
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((p) => p.type === type)!.value)
  const wallClockAsUtc = Date.UTC(
    get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')
  )
  return wallClockAsUtc - Math.floor(instant / 1000) * 1000
}

/** The instant Stockholm midnight begins on the 1st of `month` (1–12). */
function monthStart(year: number, month: number): Date {
  const guess = Date.UTC(year, month - 1, 1)
  // Second pass corrects the offset should the guess land across a DST switch.
  return new Date(guess - offsetAt(guess - offsetAt(guess)))
}

/**
 * The half-open range [start, end) of instants that fall in `month`
 * (`YYYY-MM`) in Stockholm time.
 */
export function stockholmMonthRange(month: string): { start: Date; end: Date } {
  const [year, monthNum] = month.split('-').map(Number)
  return { start: monthStart(year, monthNum), end: monthStart(year, monthNum + 1) }
}
