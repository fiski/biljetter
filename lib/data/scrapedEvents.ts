import type { EventWithRelations } from '@/types'
// Imported rather than read from disk: on Cloudflare Workers there is no
// filesystem, so the data has to be bundled into the server build.
import scrapedData from './events.json'

let cached: EventWithRelations[] | null | undefined

/**
 * Real Göteborg events produced by the biljetter-scraper repo.
 *
 * Returns null when the file holds no events, which is the signal for the
 * repository layer to fall back to mock data. To run on mock data, leave
 * `{ "events": [] }` in events.json — the file itself must exist, since it is
 * part of the bundle.
 */
export function loadScrapedEvents(): EventWithRelations[] | null {
  if (cached !== undefined) return cached

  const raw = (scrapedData as { events?: Array<Record<string, unknown>> }).events ?? []
  if (raw.length === 0) return (cached = null)

  cached = raw.map((e) => ({
    ...e,
    startTime: new Date(e.startTime as string),
    endTime: new Date(e.endTime as string),
    createdAt: new Date(e.createdAt as string),
    updatedAt: new Date(e.updatedAt as string),
  })) as EventWithRelations[]

  return cached
}
