'use client'

import { List, CalendarDays, LayoutGrid } from 'lucide-react'
import type { ViewMode } from '../CalendarWrapper'
import { useFilterStore, type DetailLayout } from '@/lib/stores/filterStore'

interface ViewToggleProps {
  viewMode: ViewMode
  onViewChange: (mode: ViewMode) => void
}

const BUTTONS: { mode: ViewMode; Icon: typeof List; label: string }[] = [
  { mode: 'list', Icon: List, label: 'Listvy' },
  { mode: 'calendar', Icon: CalendarDays, label: 'Kalendervy' },
  { mode: 'grid', Icon: LayoutGrid, label: 'Rutnätsvy' },
]

const DETAIL_LAYOUTS: { layout: DetailLayout; label: string }[] = [
  { layout: 'panel', label: 'Side drawer' },
  { layout: 'sheet', label: 'Sheet' },
]

export function ViewToggle({ viewMode, onViewChange }: ViewToggleProps) {
  const { grainPaused, toggleGrain, detailLayout, setDetailLayout } = useFilterStore()

  return (
    <div className="flex flex-wrap items-start gap-2">
      <button
        type="button"
        onClick={toggleGrain}
        className="border border-foreground h-10 flex items-center justify-center px-4 text-[11px] font-montserrat font-semibold uppercase tracking-widest transition-colors hover:text-accent cursor-pointer"
        style={{ fontFamily: 'var(--font-montserrat)' }}
      >
        {grainPaused ? 'Spela animationer' : 'Pausa animationer'}
      </button>

      {/* Compare event-detail layouts. Desktop only — below lg both are a bottom sheet. */}
      <div
        role="radiogroup"
        aria-label="Side drawer or sheets"
        className="hidden lg:flex items-center h-10 border border-foreground text-[11px] font-semibold uppercase tracking-widest"
        style={{ fontFamily: 'var(--font-montserrat)' }}
      >
        <span className="px-3 text-foreground-secondary/70">Side drawer or sheets</span>
        {DETAIL_LAYOUTS.map(({ layout, label }) => {
          const isActive = detailLayout === layout
          return (
            <button
              key={layout}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setDetailLayout(layout)}
              className={`h-full px-3 border-l transition-colors cursor-pointer ${
                isActive
                  ? 'bg-accent-bg text-accent border-accent'
                  : 'border-foreground text-foreground hover:bg-foreground/8 hover:text-accent'
              }`}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="flex items-start">
        {BUTTONS.map(({ mode, Icon, label }, i) => {
          const isActive = viewMode === mode
          return (
            <button
              key={mode}
              type="button"
              onClick={() => onViewChange(mode)}
              aria-label={label}
              aria-pressed={isActive}
              className={[
                'border h-10 flex items-center justify-center px-4 sm:px-8 py-2.5 transition-colors cursor-pointer',
                i < BUTTONS.length - 1 ? '-mr-px' : '',
                isActive
                  // relative z-10 keeps the accent border on top of the neighbouring
                  // button's ink border, which the -mr-px overlap would otherwise paint over
                  ? 'relative z-10 bg-accent-bg border-accent text-accent'
                  : 'border-foreground text-foreground hover:bg-foreground/8 hover:text-accent',
              ].join(' ')}
            >
              <Icon size={24} strokeWidth={1.5} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
