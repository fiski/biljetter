import type { EventWithRelations } from '@/types'

/**
 * Where "Lyssna med Spotify" should go for an event's headliner.
 *
 * The artist's own Spotify page when enrichment has supplied one; until then
 * (scraped events carry no Spotify data) a Spotify search for the name, which
 * lands far closer to the artist than Spotify's home page.
 */
export function spotifyLink(event: EventWithRelations): string {
  const artist = event.artists?.[0]

  if (artist?.socialLinks?.spotify) return artist.socialLinks.spotify
  if (artist?.spotifyId) return `https://open.spotify.com/artist/${artist.spotifyId}`

  const name = artist?.name ?? event.title
  return `https://open.spotify.com/search/${encodeURIComponent(name)}`
}
