'use client'

import dynamic from 'next/dynamic'

/**
 * The calendar renders in the browser only. Everything it shows depends on
 * things the server can't know when it renders: the viewer's "today", their
 * saved filters (localStorage) and events fetched client-side. Server-rendering
 * it produced hydration mismatches and, because `/` is prerendered at build
 * time, a month header frozen at whatever month the build ran.
 */
export const CalendarApp = dynamic(
  () => import('./CalendarWrapper').then((m) => m.CalendarWrapper),
  { ssr: false, loading: () => <div className="min-h-[600px]" /> }
)
