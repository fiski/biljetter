import { NextResponse } from 'next/server'
import { getEventBySlug } from '@/lib/data/repository'
import { API_CACHE_CONTROL } from '@/lib/data/cacheControl'

/** GET /api/events/:slug — one event with its full description. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEventBySlug(slug)

  if (!event) {
    return NextResponse.json({ error: 'Event not found' }, { status: 404 })
  }
  return NextResponse.json(event, { headers: { 'Cache-Control': API_CACHE_CONTROL } })
}
