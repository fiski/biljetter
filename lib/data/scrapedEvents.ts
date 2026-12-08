import type { EventWithRelations } from '@/types'
// Imported rather than read from disk: on Cloudflare Workers there is no
// filesystem, so the data has to be bundled into the server build.
import scrapedData from './events.json'

let cached: EventWithRelations[] | null | undefined

/**
 * PLACEHOLDER: the scraper doesn't enrich with Spotify yet, so fake a monthly
 * listener count to fill the "Lyssnare per månad" slot. Derived from the slug
 * so it is stable across requests. Remove once real Spotify data lands.
 */
function fakeListeners(seed: string): number {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  // 5 000 – ~1 000 000, skewed toward the low end like real artists
  const r = (h >>> 0) / 0xffffffff
  return Math.round(5000 + r * r * 995000)
}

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
    spotifyListeners:
      (e.spotifyListeners as number | undefined) ?? fakeListeners(e.slug as string),
  })) as EventWithRelations[]

  return cached
}
