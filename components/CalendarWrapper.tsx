'use client'

import { useState, useEffect, useCallback } from 'react'
import { EventWithRelations } from '@/types'
import { CalendarGrid } from './calendar/CalendarGrid'
import { ListView } from './calendar/ListView'
import { MasonryView } from './calendar/MasonryView'
import { DayListPanel } from './calendar/DayListPanel'
import { EventDrawer } from './calendar/EventDrawer'
import { EventSheet } from './calendar/EventSheet'
import { FilterBar } from './filters/FilterBar'
import { ViewToggle } from './layout/ViewToggle'
import { MonthHeader } from './calendar/MonthHeader'
import { SearchControl } from './search/SearchControl'
import { useFilterStore } from '@/lib/stores/filterStore'
import { useQueryClient } from '@tanstack/react-query'
import { useEvents, useAllEvents, eventQuery } from '@/lib/hooks/useEvents'
import { useGenres, useVenues } from '@/lib/hooks/useFilters'
import { useDesktopScale } from '@/lib/hooks/useDesktopScale'

export type ViewMode = 'list' | 'calendar' | 'grid'

/**
 * Desktop event panel width — 62% of the screen as in the Figma "info" frame
 * (881 of 1440). Above 1440px the panel's content and the day list are zoomed
 * by useDesktopScale, so the whole layout keeps the Figma proportions.
 */
const PANEL_WIDTH = '62vw'

export function CalendarWrapper() {
  const [viewMode, setViewMode] = useState<ViewMode>('calendar')
  const [selectedEvent, setSelectedEvent] = useState<EventWithRelations | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    if (selectedEvent) {
      const id = requestAnimationFrame(() => setIsDrawerOpen(true))
      return () => cancelAnimationFrame(id)
    }
  }, [selectedEvent])

  const handleClose = useCallback(() => setIsDrawerOpen(false), [])
  const desktopScale = useDesktopScale()

  const {
    currentMonthMs,
    selectedGenres,
    selectedVenues,
    navigateMonth,
    goToMonthOf,
    resetToToday,
    setGenres,
    setVenues,
    resetFilters,
  } = useFilterStore()
  // Event detail layout, switched with the toggle next to the view buttons:
  // 'panel' — Figma "info": side panel + day list on desktop, bottom sheet on mobile.
  // 'sheet' — the original bottom sheet everywhere (day list beside it from 1440px).
  const detailLayout = useFilterStore((s) => s.detailLayout)

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (selectedEvent) return
      // Arrow keys in a text field move the caret, not the month.
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (e.key === 'ArrowLeft') navigateMonth('prev')
      if (e.key === 'ArrowRight') navigateMonth('next')
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [selectedEvent, navigateMonth])

  const currentMonth = new Date(currentMonthMs)

  const {
    data: events = [],
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useEvents({
    monthMs: currentMonthMs,
    genres: selectedGenres,
    venues: selectedVenues,
  })

  const { data: allEvents = [] } = useAllEvents()
  const queryClient = useQueryClient()

  // A search hit can be in any month, and the search feed has no descriptions.
  // Move the calendar to the hit's month (so the day list and ‹ › line up with
  // it) and open the full event once it's loaded — the summary if that fails.
  const handleSearchSelect = useCallback(
    async (hit: EventWithRelations) => {
      goToMonthOf(new Date(hit.startTime))
      const full = await queryClient.fetchQuery(eventQuery(hit.slug)).catch(() => hit)
      setSelectedEvent(full)
    },
    [goToMonthOf, queryClient]
  )
  const { data: genres = [], isSuccess: genresLoaded } = useGenres()
  const { data: venues = [], isSuccess: venuesLoaded } = useVenues()

  // Saved filters outlive the data: a genre or venue picked weeks ago may have
  // no events left. Drop such slugs so the calendar isn't silently filtered by
  // something the dropdown can no longer show.
  useEffect(() => {
    if (!genresLoaded) return
    const known = new Set(genres.map((g) => g.slug))
    const kept = selectedGenres.filter((s) => known.has(s))
    if (kept.length !== selectedGenres.length) setGenres(kept)
  }, [genresLoaded, genres, selectedGenres, setGenres])

  useEffect(() => {
    if (!venuesLoaded) return
    const known = new Set(venues.map((v) => v.slug))
    const kept = selectedVenues.filter((s) => known.has(s))
    if (kept.length !== selectedVenues.length) setVenues(kept)
  }, [venuesLoaded, venues, selectedVenues, setVenues])

  const todayStart = new Date(new Date().setHours(0, 0, 0, 0))
  const byStartTime = (a: EventWithRelations, b: EventWithRelations) =>
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()

  const fromTodayOnward = (list: EventWithRelations[]) =>
    list.filter((e) => new Date(e.startTime) >= todayStart).sort(byStartTime)

  const isViewingCurrentMonth =
    currentMonth.getFullYear() === todayStart.getFullYear() &&
    currentMonth.getMonth() === todayStart.getMonth()

  // Day-by-day list opens on today rather than the 1st. Only the current month is
  // trimmed — past months stay fully browsable, future months start at day 1 anyway.
  const listEvents = isViewingCurrentMonth
    ? fromTodayOnward(events)
    : [...events].sort(byStartTime)

  // Beside the open panel (desktop) the whole month is listed, so an event picked
  // from a past day is still in the list. ‹ › in the panel step through the same list.
  const dayListEvents = [...events].sort(byStartTime)
  // The original sheet's day list always looks forward from today.
  const upcomingEvents = fromTodayOnward(events)

  const selectedIndex = selectedEvent ? dayListEvents.findIndex((e) => e.id === selectedEvent.id) : -1

  return (
    <>
      {/* Global search — overlays everything, opens the event drawer on select */}
      <SearchControl events={allEvents} onSelectEvent={handleSearchSelect} />

      {/* Calendar — always rendered so it's visible under the drawer */}
      <MonthHeader currentMonth={currentMonth} onNavigate={navigateMonth} onResetToToday={resetToToday} />

      <div className="flex flex-wrap items-end justify-between gap-6 mb-6">
        <FilterBar
          genres={genres}
          venues={venues}
          selectedGenres={selectedGenres}
          selectedVenues={selectedVenues}
          onGenresChange={setGenres}
          onVenuesChange={setVenues}
        />
        <ViewToggle viewMode={viewMode} onViewChange={setViewMode} />
      </div>

      {isError ? (
        <StatusMessage>
          <p>Kunde inte hämta konserter.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-accent hover:underline cursor-pointer"
          >
            Försök igen
          </button>
        </StatusMessage>
      ) : isPending ? (
        <StatusMessage>
          <p>Laddar konserter…</p>
        </StatusMessage>
      ) : (
        <div
          className={`transition-opacity duration-200 ${isPlaceholderData ? 'opacity-50' : 'opacity-100'}`}
          aria-busy={isPlaceholderData}
        >
          {viewMode !== 'calendar' && (viewMode === 'list' ? listEvents : events).length === 0 ? (
            <EmptyState
              hasFilters={selectedGenres.length > 0 || selectedVenues.length > 0}
              onResetFilters={resetFilters}
              onNextMonth={() => navigateMonth('next')}
            />
          ) : viewMode === 'list' ? (
            <ListView events={listEvents} onSelectEvent={setSelectedEvent} />
          ) : viewMode === 'grid' ? (
            <MasonryView events={events} onSelectEvent={setSelectedEvent} />
          ) : (
            <CalendarGrid events={events} currentMonth={currentMonth} onSelectEvent={setSelectedEvent} />
          )}
        </div>
      )}

      {detailLayout === 'sheet' ? (
        <>
      {/* Bottom sheet drawer — slides up over the calendar */}
      {selectedEvent && (
        <div
          className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ease-out ${
            isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
          onClick={handleClose}
        />
      )}
      {selectedEvent && (
        <div
          className={`fixed bottom-0 left-0 right-0 z-50 flex justify-center items-end gap-3 pointer-events-none transition-transform duration-300 ease-out motion-reduce:transition-none ${
            isDrawerOpen ? 'translate-y-0' : 'translate-y-full'
          }`}
          onTransitionEnd={() => {
            if (!isDrawerOpen) setSelectedEvent(null)
          }}
        >
          {/* Day list panel — wide screens only */}
          <div
            className="hidden min-[1440px]:flex flex-col w-[408px] h-[90vh] overflow-hidden rounded-t-2xl shrink-0 pointer-events-auto"
            style={{ background: '#f9f7f1', boxShadow: '0 -8px 32px rgba(0,0,0,0.10), 0 -2px 8px rgba(0,0,0,0.06)' }}
          >
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-[#363447]/20" />
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-10 pt-10 pb-10">
              <DayListPanel
                events={upcomingEvents}
                selectedEventId={selectedEvent.id}
                onSelectEvent={setSelectedEvent}
              />
            </div>
          </div>

          {/* Event info panel */}
          <div
            className="w-full max-w-[920px] h-[90vh] overflow-hidden rounded-t-2xl pointer-events-auto"
            style={{ boxShadow: '0 -8px 32px rgba(0,0,0,0.10), 0 -2px 8px rgba(0,0,0,0.06)' }}
          >
            <EventSheet event={selectedEvent} onClose={handleClose} />
          </div>
        </div>
      )}
        </>
      ) : (
        <>
      {/* Event detail.
          Below lg: bottom sheet over a dark scrim.
          lg and up (Figma "info" frame): the panel slides in from the right and
          the rest of the screen turns into a day list for browsing the month. */}
      {selectedEvent && (
        <div className={`fixed inset-0 z-40 ${isDrawerOpen ? '' : 'pointer-events-none'}`}>
          <div
            className={`absolute inset-0 bg-black/50 lg:hidden transition-opacity duration-300 ease-out motion-reduce:transition-none ${
              isDrawerOpen ? 'opacity-100' : 'opacity-0'
            }`}
            onClick={handleClose}
          />
          {/* Day list slides in from the left as the panel slides in from the right */}
          <div
            className={`hidden lg:block absolute inset-y-0 left-0 overflow-y-auto pl-[112px] pr-12 pt-[68px] pb-16
              transition-transform duration-300 ease-out motion-reduce:transition-none ${
                isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
            style={{ right: PANEL_WIDTH, background: '#f9f7f1' }}
          >
            <div style={{ zoom: desktopScale }}>
              <DayListPanel
                events={dayListEvents}
                selectedEventId={selectedEvent.id}
                onSelectEvent={setSelectedEvent}
              />
            </div>
          </div>
        </div>
      )}
      {selectedEvent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedEvent.artists[0]?.name ?? selectedEvent.title}
          className={`fixed z-50 inset-x-0 bottom-0 h-[90vh] overflow-hidden rounded-t-2xl
            lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[var(--panel-w)] lg:rounded-none
            transition-transform duration-300 ease-out motion-reduce:transition-none ${
              isDrawerOpen ? 'translate-y-0 lg:translate-x-0' : 'translate-y-full lg:translate-y-0 lg:translate-x-full'
            }`}
          style={{
            '--panel-w': PANEL_WIDTH,
            boxShadow: '-12px 0 40px rgba(20,18,30,0.14), 0 -8px 32px rgba(0,0,0,0.10)',
          } as React.CSSProperties}
          onTransitionEnd={(e) => {
            if (e.target === e.currentTarget && !isDrawerOpen) setSelectedEvent(null)
          }}
        >
          <EventDrawer
            key={selectedEvent.id}
            event={selectedEvent}
            onClose={handleClose}
            onPrev={selectedIndex > 0 ? () => setSelectedEvent(dayListEvents[selectedIndex - 1]) : undefined}
            onNext={
              selectedIndex >= 0 && selectedIndex < dayListEvents.length - 1
                ? () => setSelectedEvent(dayListEvents[selectedIndex + 1])
                : undefined
            }
          />
        </div>
      )}
        </>
      )}
    </>
  )
}

function EmptyState({
  hasFilters,
  onResetFilters,
  onNextMonth,
}: {
  hasFilters: boolean
  onResetFilters: () => void
  onNextMonth: () => void
}) {
  return (
    <StatusMessage>
      <p
        className="text-foreground text-[28px] font-bold"
        style={{ fontFamily: 'var(--font-cormorant)' }}
      >
        Inga konserter
      </p>
      <p>{hasFilters ? 'Inget matchar dina filter den här månaden.' : 'Inget inplanerat den här månaden ännu.'}</p>
      <div className="flex gap-6 mt-2" style={{ fontFamily: 'var(--font-crimson-text)', fontWeight: 600 }}>
        {hasFilters && (
          <button type="button" onClick={onResetFilters} className="text-accent hover:underline cursor-pointer">
            Rensa filter
          </button>
        )}
        <button type="button" onClick={onNextMonth} className="text-accent hover:underline cursor-pointer">
          Nästa månad →
        </button>
      </div>
    </StatusMessage>
  )
}

function StatusMessage({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center gap-3 h-[400px] text-muted text-[16px]"
      style={{ fontFamily: 'var(--font-ibm-plex-mono)' }}
    >
      {children}
    </div>
  )
}
