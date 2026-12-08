'use client'

import { useEffect, useRef } from 'react'
import { EventWithRelations } from '@/types'
import { GrainOverlay } from '@/components/ui/GrainOverlay'
import { SWEDISH_MONTHS } from '@/lib/utils/formatDate'
import { eventImage } from '@/lib/utils/eventImage'

function formatTime(date: Date): string {
  return date.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })
}

function groupByDate(events: EventWithRelations[]): { date: Date; events: EventWithRelations[] }[] {
  const map = new Map<string, { date: Date; events: EventWithRelations[] }>()
  for (const event of events) {
    const date = new Date(event.startTime)
    const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
    if (!map.has(key)) map.set(key, { date, events: [] })
    map.get(key)!.events.push(event)
  }
  return Array.from(map.values()).sort((a, b) => a.date.getTime() - b.date.getTime())
}

interface DayListPanelProps {
  events: EventWithRelations[]
  selectedEventId?: string
  onSelectEvent: (event: EventWithRelations) => void
}

/**
 * Day-by-day list of event cards, shown beside the event panel on desktop
 * (Figma "info" frame). Cards flow into as many columns as fit, and the
 * selected event is marked and kept scrolled into view.
 */
export function DayListPanel({ events, selectedEventId, onSelectEvent }: DayListPanelProps) {
  const days = groupByDate(events)
  const selectedRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [selectedEventId])

  return (
    <div className="flex flex-col gap-10">
      {days.map(({ date, events: dayEvents }, dayIdx) => {
        const day = String(date.getDate()).padStart(2, '0')
        const month = SWEDISH_MONTHS[date.getMonth()]
        const label = dayIdx === 0 ? `${day} ${month}` : day

        return (
          <div key={`${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`}>
            <p
              className="text-[24px] text-[#363447] leading-tight pb-4"
              style={{ fontFamily: 'var(--font-spectral)', fontWeight: 700 }}
            >
              {label}
            </p>
            <div className="h-px bg-[#363447] mb-4" />

            {dayEvents.length > 0 && (
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,260px))] gap-x-6 gap-y-6">
                {dayEvents.map((event) => {
                  const artist = event.artists[0]
                  const image = eventImage(event)
                  const start = new Date(event.startTime)
                  const end = new Date(event.endTime)
                  const isSelected = event.id === selectedEventId

                  return (
                    <button
                      key={event.id}
                      ref={isSelected ? selectedRef : undefined}
                      aria-current={isSelected ? 'true' : undefined}
                      className="group flex flex-col gap-3 text-left w-full cursor-pointer scroll-my-6"
                      onClick={() => onSelectEvent(event)}
                    >
                      <div
                        className={`relative w-full aspect-[16/9] overflow-hidden outline-2 outline-offset-4 transition-[outline-color] ${
                          isSelected ? 'outline outline-[#0f0f0f]' : 'outline outline-transparent group-hover:outline-[#363447]/25'
                        }`}
                      >
                        {image ? (
                          <img
                            src={image.src}
                            alt={image.alt}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-[#363447]/10" />
                        )}
                        <GrainOverlay />
                      </div>
                      <div className="flex flex-col gap-1">
                        <p
                          className={`text-[22px] font-bold text-accent leading-tight underline-offset-4 ${
                            isSelected ? 'underline' : ''
                          }`}
                          style={{ fontFamily: 'var(--font-cormorant)' }}
                        >
                          {artist?.name ?? event.title}
                        </p>
                        <div
                          className="flex flex-col gap-0.5 text-[13px] font-medium text-[#363447]"
                          style={{ fontFamily: 'var(--font-montserrat)' }}
                        >
                          <span>{event.venue.name}</span>
                          <span className="tabular-nums">{formatTime(start)} – {formatTime(end)}</span>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
