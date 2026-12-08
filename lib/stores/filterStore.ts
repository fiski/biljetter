import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const startOfCurrentMonth = () =>
  new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime()

export type DetailLayout = 'panel' | 'sheet'

interface FilterStore {
  currentMonthMs: number
  selectedGenre: string
  selectedVenue: string
  searchQuery: string
  grainPaused: boolean
  /** Event detail layout: Figma side panel ('panel') or the original bottom sheet ('sheet'). */
  detailLayout: DetailLayout

  navigateMonth: (direction: 'prev' | 'next') => void
  setGenre: (slug: string) => void
  setVenue: (slug: string) => void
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
      selectedGenre: '',
      selectedVenue: '',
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

      resetToToday: () => set({ currentMonthMs: startOfCurrentMonth() }),
      setGenre: (slug) => set({ selectedGenre: slug }),
      setVenue: (slug) => set({ selectedVenue: slug }),
      setSearchQuery: (query) => set({ searchQuery: query }),
      resetFilters: () => set({ selectedGenre: '', selectedVenue: '' }),
      toggleGrain: () => set((state) => ({ grainPaused: !state.grainPaused })),
      setDetailLayout: (layout) => set({ detailLayout: layout }),
    }),
    {
      name: 'biljetter-filters',
      // Only preferences survive a reload. The month always opens on the current
      // one (a calendar reopened weeks later shouldn't land on an old month), and
      // searchQuery is transient.
      partialize: (state) => ({
        selectedGenre: state.selectedGenre,
        selectedVenue: state.selectedVenue,
        grainPaused: state.grainPaused,
        detailLayout: state.detailLayout,
      }),
      // v0 also persisted currentMonthMs; drop it from existing browsers' storage.
      version: 1,
      migrate: (persisted) => {
        const { selectedGenre = '', selectedVenue = '', grainPaused = false, detailLayout = 'panel' } =
          (persisted ?? {}) as Partial<FilterStore>
        return { selectedGenre, selectedVenue, grainPaused, detailLayout }
      },
    }
  )
)
