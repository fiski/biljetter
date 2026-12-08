import { describe, it, expect } from 'vitest'
import { spotifyLink } from './spotifyLink'
import type { Artist, EventWithRelations } from '@/types'

function ev(artists: Partial<Artist>[] = [], title = 'Atomic Swing + Popsicle'): EventWithRelations {
  return { title, artists } as EventWithRelations
}

describe('spotifyLink', () => {
  it('uses the artist profile URL when known', () => {
    const e = ev([{ name: 'X', spotifyId: 'abc', socialLinks: { spotify: 'https://open.spotify.com/artist/zzz' } }])
    expect(spotifyLink(e)).toBe('https://open.spotify.com/artist/zzz')
  })

  it('builds the profile URL from the Spotify ID', () => {
    expect(spotifyLink(ev([{ name: 'X', spotifyId: 'abc' }]))).toBe('https://open.spotify.com/artist/abc')
  })

  it('falls back to searching for the headliner', () => {
    expect(spotifyLink(ev([{ name: 'Atomic Swing' }, { name: 'Popsicle' }]))).toBe(
      'https://open.spotify.com/search/Atomic%20Swing'
    )
  })

  it('searches for the event title when there is no artist', () => {
    expect(spotifyLink(ev([], 'KRS One (US)'))).toBe('https://open.spotify.com/search/KRS%20One%20(US)')
  })
})
