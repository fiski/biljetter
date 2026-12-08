'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Genre, Venue } from '@/types'

const mono = { fontFamily: 'var(--font-ibm-plex-mono)' }

interface FilterBarProps {
  genres: Genre[]
  venues: Venue[]
  selectedGenres: string[]
  selectedVenues: string[]
  onGenresChange: (slugs: string[]) => void
  onVenuesChange: (slugs: string[]) => void
}

export function FilterBar({
  genres,
  venues,
  selectedGenres,
  selectedVenues,
  onGenresChange,
  onVenuesChange,
}: FilterBarProps) {
  const hasFilters = selectedGenres.length > 0 || selectedVenues.length > 0

  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
      <FilterDropdown
        label="Genre"
        allLabel="All musik"
        heading="Genres"
        searchPlaceholder="Sök genre"
        options={genres}
        selected={selectedGenres}
        onChange={onGenresChange}
      />
      <FilterDropdown
        label="Plats"
        allLabel="Alla platser"
        heading="Plats"
        searchPlaceholder="Sök plats"
        options={venues}
        selected={selectedVenues}
        onChange={onVenuesChange}
      />
      {hasFilters && (
        <button
          type="button"
          onClick={() => {
            onGenresChange([])
            onVenuesChange([])
          }}
          style={{ fontFamily: 'var(--font-crimson-text)', fontWeight: 600 }}
          className="py-2 text-[16px] leading-6 text-accent hover:underline cursor-pointer"
        >
          Återställ
        </button>
      )}
    </div>
  )
}

interface FilterOption {
  id: string
  slug: string
  name: string
}

interface FilterDropdownProps {
  label: string
  allLabel: string
  heading: string
  searchPlaceholder: string
  options: FilterOption[]
  selected: string[]
  onChange: (slugs: string[]) => void
}

/**
 * Figma "Sök" frames 291/292: a bordered trigger showing the current choice, and a
 * popover with a search field, a wrap of pill chips (multi-select, green when on)
 * and "Rensa filter".
 */
function FilterDropdown({
  label,
  allLabel,
  heading,
  searchPlaceholder,
  options,
  selected,
  onChange,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [query, setQuery] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const labelId = useId()
  const panelId = useId()

  const close = useCallback(() => {
    setVisible(false)
    // Fallback for prefers-reduced-motion, where onTransitionEnd never fires.
    clearTimeout(closeTimerRef.current)
    closeTimerRef.current = setTimeout(() => {
      setOpen(false)
      setQuery('')
    }, 250)
  }, [])

  useEffect(() => () => clearTimeout(closeTimerRef.current), [])

  useEffect(() => {
    if (!open) return
    const id = requestAnimationFrame(() => {
      setVisible(true)
      inputRef.current?.focus()
    })
    return () => cancelAnimationFrame(id)
  }, [open])

  // Esc and click-outside close the panel.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    const onPointer = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointer)
    }
  }, [open, close])

  const trimmed = query.trim().toLowerCase()
  const visibleOptions = useMemo(
    () => (trimmed ? options.filter((o) => o.name.toLowerCase().includes(trimmed)) : options),
    [options, trimmed]
  )

  const selectedNames = options.filter((o) => selected.includes(o.slug)).map((o) => o.name)
  const triggerText = selectedNames.length ? selectedNames.join(', ') : allLabel

  const toggle = (slug: string) =>
    onChange(selected.includes(slug) ? selected.filter((s) => s !== slug) : [...selected, slug])

  return (
    <div ref={wrapperRef} className="relative flex flex-col gap-2 w-[402px] max-w-full">
      <span id={labelId} style={mono} className="text-[16px] text-foreground">
        {label}
      </span>
      <button
        type="button"
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? close() : setOpen(true))}
        style={mono}
        className="flex w-full items-center justify-between gap-4 border border-foreground bg-background px-4 py-2 text-left text-[16px] tracking-[-0.08px] text-foreground cursor-pointer"
      >
        <span className="truncate">{triggerText}</span>
        <ChevronDown
          size={24}
          strokeWidth={1.5}
          aria-hidden
          className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-labelledby={labelId}
          className={`absolute left-0 top-full z-40 mt-6 w-full origin-top transition-all duration-200 ease-out motion-reduce:transition-none ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
          }`}
          onTransitionEnd={() => {
            if (!visible) {
              setOpen(false)
              setQuery('')
            }
          }}
        >
          <div
            className="flex flex-col gap-8 border border-foreground bg-background px-10 py-12"
            style={{
              boxShadow:
                '0px 33px 32.5px rgba(0,0,0,0.08), 0px 23px 13px rgba(0,0,0,0.06), 0px 15px 7px rgba(0,0,0,0.04), 0px 9px 4px rgba(0,0,0,0.03), 0px 4px 2px rgba(0,0,0,0.02)',
            }}
          >
            <div className="flex flex-col gap-4">
              {/* Search row */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-4">
                  <input
                    ref={inputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    style={{ ...mono, caretColor: '#0f0f0f' }}
                    className="flex-1 min-w-0 bg-transparent text-[16px] text-foreground outline-none placeholder:text-[rgba(15,15,15,0.47)]"
                  />
                  <span
                    aria-hidden
                    style={{ ...mono, fontWeight: 500 }}
                    className={`shrink-0 text-[16px] text-foreground ${trimmed ? 'opacity-100' : 'opacity-40'}`}
                  >
                    Sök
                  </span>
                </div>
                <div className="h-px w-full bg-foreground" />
              </div>

              <p style={{ ...mono, fontWeight: 500 }} className="text-[16px] text-foreground">
                {heading}
              </p>

              {visibleOptions.length > 0 ? (
                <div className="max-h-[320px] overflow-y-auto search-scroll pr-4">
                  <div className="flex flex-wrap gap-4">
                    {visibleOptions.map((option) => {
                      const isOn = selected.includes(option.slug)
                      return (
                        <button
                          key={option.id}
                          type="button"
                          aria-pressed={isOn}
                          onClick={() => toggle(option.slug)}
                          style={mono}
                          className={`rounded-[22px] border px-4 py-2 text-[16px] transition-colors cursor-pointer ${
                            isOn
                              ? 'border-selected bg-selected text-background hover:opacity-90'
                              : 'border-foreground text-foreground hover:bg-foreground/8'
                          }`}
                        >
                          {option.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ) : (
                <div style={mono} className="w-full text-center">
                  <p className="text-[14px] leading-[1.3] text-[#796f76]">Inget resultat</p>
                  <p className="text-[14px] leading-[1.3] text-accent">:-(</p>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onChange([])
                  setQuery('')
                }}
                disabled={selected.length === 0}
                style={{ fontFamily: 'var(--font-crimson-text)', fontWeight: 600 }}
                className="py-2 text-[16px] leading-5 tracking-[0.1px] text-accent hover:underline cursor-pointer disabled:cursor-default disabled:opacity-40 disabled:no-underline"
              >
                Rensa filter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
