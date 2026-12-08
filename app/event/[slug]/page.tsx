import { cache } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getEventBySlug } from '@/lib/data/repository'
import { SpotifyEmbed } from '@/components/ui/SpotifyEmbed'
import { TIME_ZONE } from '@/lib/utils/stockholm'

interface EventPageProps {
  params: Promise<{ slug: string }>
}

// Metadata and the page both need the event; cache() makes that one lookup.
const loadEvent = cache(getEventBySlug)

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const event = await loadEvent((await params).slug)
  if (!event) return {}

  const date = new Date(event.startTime).toLocaleDateString('sv-SE', {
    day: 'numeric',
    month: 'long',
    timeZone: TIME_ZONE,
  })
  const summary = `${date} på ${event.venue.name}, ${event.venue.city}`
  const description = event.description
    ? `${summary}. ${event.description.replace(/\s+/g, ' ').slice(0, 160).trim()}…`
    : summary

  return {
    title: `${event.title} – ${summary} | biljetter`,
    description,
    openGraph: {
      title: event.title,
      description: summary,
      images: event.imageUrl ? [event.imageUrl] : undefined,
    },
  }
}

export default async function EventPage({ params }: EventPageProps) {
  const { slug } = await params
  const event = await loadEvent(slug)

  if (!event) {
    notFound()
  }

  const start = new Date(event.startTime)
  const end = new Date(event.endTime)
  const date = start.toLocaleDateString('sv-SE', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: TIME_ZONE,
  })
  const startTime = start.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE })
  const endTime = end.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE })

  return (
    <main className="min-h-screen px-6 py-12 max-w-3xl mx-auto">
      <Link href="/" className="text-accent hover:underline text-sm mb-8 inline-block">
        &larr; Tillbaka
      </Link>

      <h1 className="font-serif text-4xl md:text-6xl font-semibold tracking-tight mb-4">
        {event.title}
      </h1>

      <div className="space-y-2 text-muted mb-8">
        <p className="capitalize">{date}</p>
        <p>{startTime} – {endTime}</p>
        <p>{event.venue.name} — {event.venue.address}, {event.venue.city}</p>
      </div>

      <div className="mb-8">
        <SpotifyEmbed artist={event.artists[0]} />
      </div>

      {event.spotifyListeners != null && (
        <p className="text-sm text-muted mb-6">
          {event.spotifyListeners.toLocaleString('sv-SE')} lyssnare per månad
        </p>
      )}

      <div className="flex flex-wrap gap-2 mb-8">
        {event.genres.map((genre) => (
          <span
            key={genre.id}
            className="px-3 py-1 rounded-full text-xs font-medium border border-border"
            style={{ color: genre.color }}
          >
            {genre.name}
          </span>
        ))}
      </div>

      {event.description && (
        <p className="text-foreground leading-relaxed mb-8">{event.description}</p>
      )}

      {(event.price || event.ticketUrl) && (
        <div className="border-t border-border pt-6">
          {event.price && <p className="text-lg font-semibold mb-2">{event.price}</p>}
          {event.ticketUrl ? (
            <a
              href={event.ticketUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-accent text-white px-6 py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              Biljetter
            </a>
          ) : (
            <p className="text-sm text-muted">Biljettlänk saknas</p>
          )}
        </div>
      )}

      <div className="mt-10 border-t border-border pt-6">
        <h2 className="font-semibold mb-2">Artister</h2>
        <ul className="space-y-1">
          {event.artists.map((artist) => (
            <li key={artist.id} className="text-muted">
              {artist.name}
              {artist.spotifyListeners != null && (
                <span className="text-xs ml-2">
                  ({artist.spotifyListeners.toLocaleString('sv-SE')} Spotify-lyssnare)
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
