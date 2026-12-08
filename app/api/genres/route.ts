import { NextResponse } from 'next/server'
import { getAllGenres } from '@/lib/data/repository'
import { API_CACHE_CONTROL } from '@/lib/data/cacheControl'

export async function GET() {
  return NextResponse.json(await getAllGenres(), {
    headers: { 'Cache-Control': API_CACHE_CONTROL },
  })
}
