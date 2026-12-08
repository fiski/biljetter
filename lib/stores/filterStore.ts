import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const startOfCurrentMonth = () =>
  new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()

export type DetailLayout = 'panel' | 'sheet'

interface FilterStore {
  currentMonthMs: number
  selectedGenres: string[]
  selectedVenues: string[]
  searchQuery: string
  grainPaused: boolean
  /** Event detail layout: Figma side panel ('panel') or the original bottom sheet ('sheet'). */
  detailLayout: DetailLayout

  navigateMonth: (direction: 'prev' | 'next') => void
  /** Jump to the month containing `date` (viewer's local time). */
  goToMonthOf: (date: Date) => void
  setGenres: (slugs: string[]) => void
  setVenues: (slugs: string[]) => void
  setSearchQuery: (query: string) => void
  resetToToday: () => void
  resetFilters: () => void
  toggleGrain: () => void
  setDetailLayout: (layout: DetailLayout) => void
}

export const useFilterStore = create<FilterStore>()(
  persist(
    (set) => ({
      currentMonthMs: startOfCurrentMonth(),
      selectedGenres: [],
      selectedVenues: [],
      searchQuery: '',
      grainPaused: false,
      detailLayout: 'panel',

      navigateMonth: (direction) =>
        set((state) => {
          const d = new Date(state.currentMonthMs)
          const next =
            direction === 'next'
              ? new Date(d.getFullYear(), d.getMonth() + 1, 1)
              : new Date(d.getFullYear(), d.getMonth() - 1, 1)
          return { currentMonthMs: next.getTime() }
        }),

      goToMonthOf: (date) =>
        set({ currentMonthMs: new Date(date.getFullYear(), date.getMonth(), 1).getTime() }),

      resetToToday: () => set({ currentMonthMs: startOfCurrentMonth() }),
      setGenres: (slugs) => set({ selectedGenres: slugs }),
      setVenues: (slugs) => set({ selectedVenues: slugs }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      resetFilters: () => set({ selectedGenres: [], selectedVenues: [] }),
      toggleGrain: () => set((state) => ({ grainPaused: !state.grainPaused })),
      setDetailLayout: (layout) => set({ detailLayout: layout }),
    }),
    {
      name: 'biljetter-filters',
      // Only preferences survive a reload. The month always opens on the current
      // one (a calendar reopened weeks later shouldn't land on an old month), and
      // searchQuery is transient.
      partialize: (state) => ({
        selectedGenres: state.selectedGenres,
        selectedVenues: state.selectedVenues,
        grainPaused: state.grainPaused,
        detailLayout: state.detailLayout,
      }),
      // v0 also persisted currentMonthMs; drop it from existing browsers' storage.
      // v1 stored a single genre/venue slug ('' = all); v2 stores lists of slugs.
      version: 2,
      migrate: (persisted, version) => {
        const p = (persisted ?? {}) as Record<string, unknown>
        const toList = (v: unknown) =>
          Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : typeof v === 'string' && v ? [v] : []
        return {
          selectedGenres: toList(version < 2 ? p.selectedGenre : p.selectedGenres),
          selectedVenues: toList(version < 2 ? p.selectedVenue : p.selectedVenues),
          grainPaused: typeof p.grainPaused === 'boolean' ? p.grainPaused : false,
          detailLayout: (p.detailLayout === 'sheet' ? 'sheet' : 'panel') as DetailLayout,
        }
      },
    }
  )
)
