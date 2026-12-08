import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { EventWithRelations } from '@/types'
import dayjs from 'dayjs'

interface UseEventsOptions {
  monthMs: number
  genres: string[]
  venues: string[]
}

export function useEvents({ monthMs, genres, venues }: UseEventsOptions) {
  const month = dayjs(monthMs).format('YYYY-MM')

  return useQuery({
    queryKey: ['events', month, genres, venues],
    queryFn: async () => {
      const params = new URLSearchParams({ month })
      if (genres.length) params.set('genres', genres.join(','))
      if (venues.length) params.set('venues', venues.join(','))

      const res = await fetch(`/api/events?${params}`)
      if (!res.ok) throw new Error('Failed to fetch events')
      return res.json() as Promise<EventWithRelations[]>
    },
    // Keep showing the previous month/filter result while the next one loads,
    // instead of flashing an empty calendar.
    placeholderData: keepPreviousData,
  })
}

/**
 * All events, unfiltered and without descriptions — used by global search,
 * which only matches on names. Fetch the full event with `fetchEvent` before
 * showing it.
 */
export function useAllEvents() {
  return useQuery({
    queryKey: ['events', 'all', 'summary'],
    queryFn: async () => {
      const res = await fetch('/api/events?fields=summary')
      if (!res.ok) throw new Error('Failed to fetch events')
      return res.json() as Promise<EventWithRelations[]>
    },
    staleTime: 5 * 60 * 1000,
  })
}

/** One event with its full description. Use with `queryClient.fetchQuery`. */
export function eventQuery(slug: string) {
  return {
    queryKey: ['event', slug],
    queryFn: async () => {
      const res = await fetch(`/api/events/${encodeURIComponent(slug)}`)
      if (!res.ok) throw new Error('Failed to fetch event')
      return res.json() as Promise<EventWithRelations>
    },
  }
}
