import type { EventWithRelations } from '@/types'
import { stockholmMonthRange } from '@/lib/utils/stockholm'
import type { EventFilters } from './repository'

/**
 * In-memory month/genre/venue filtering. Shared by the repository's file
 * fallback (server) and the static GitHub Pages build (browser), so both apply
 * the same Stockholm-time month boundaries. Dates may arrive as ISO strings
 * when the events came over JSON.
 */
export function filterEvents<T extends EventWithRelations>(
  events: T[],
  { month, genres, venues }: EventFilters = {}
): T[] {
  let result = events

  if (month) {
    const { start, end } = stockholmMonthRange(month)
    result = result.filter((e) => {
      const t = new Date(e.startTime)
      return t >= start && t < end
    })
  }
  if (genres?.length) {
    result = result.filter((e) => e.genres.some((g) => genres.includes(g.slug)))
  }
  if (venues?.length) {
    result = result.filter((e) => venues.includes(e.venue.slug))
  }
  return result
}
