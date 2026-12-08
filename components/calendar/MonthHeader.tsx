const SWEDISH_MONTHS = [
  'JANUARI', 'FEBRUARI', 'MARS', 'APRIL', 'MAJ', 'JUNI',
  'JULI', 'AUGUSTI', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DECEMBER',
]

function ArrowLeft() {
  return (
    <svg width="38" height="22" viewBox="0 0 38 22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M37 11H1M1 11L11 1M1 11L11 21" />
    </svg>
  )
}

function ArrowRight() {
  return (
    <svg width="38" height="22" viewBox="0 0 38 22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 11H37M37 11L27 1M37 11L27 21" />
    </svg>
  )
}

interface MonthHeaderProps {
  currentMonth: Date
  onNavigate: (direction: 'prev' | 'next') => void
  onResetToToday: () => void
}

export function MonthHeader({ currentMonth, onNavigate, onResetToToday }: MonthHeaderProps) {
  const monthName = SWEDISH_MONTHS[currentMonth.getMonth()]
  const year = currentMonth.getFullYear()
  const now = new Date()
  const isCurrentMonth = year === now.getFullYear() && currentMonth.getMonth() === now.getMonth()

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 py-8">
      <button
        type="button"
        className="p-3 -m-3 text-foreground hover:text-accent hover:bg-foreground/8 active:bg-foreground/15 rounded transition-colors cursor-pointer"
        aria-label="Föregående månad"
        onClick={() => onNavigate('prev')}
      >
        <ArrowLeft />
      </button>

      <h1
        style={{
          fontFamily: 'var(--font-cinzel)',
          fontSize: 'clamp(1.75rem, 6vw, 3.125rem)',
          color: '#2A2A2A',
          fontWeight: 400,
          letterSpacing: '0.04em',
        }}
        className="uppercase text-center tabular-nums"
        aria-live="polite"
      >
        {monthName} <span className="text-foreground-secondary/45">{year}</span>
      </h1>

      <button
        type="button"
        className="p-3 -m-3 text-foreground hover:text-accent hover:bg-foreground/8 active:bg-foreground/15 rounded transition-colors cursor-pointer"
        aria-label="Nästa månad"
        onClick={() => onNavigate('next')}
      >
        <ArrowRight />
      </button>

      <button
        type="button"
        onClick={onResetToToday}
        disabled={isCurrentMonth}
        className="ml-4 px-3 py-1 text-[11px] tracking-widest uppercase border border-foreground/30 text-foreground/60 hover:border-foreground hover:text-foreground active:bg-foreground/8 transition-colors cursor-pointer disabled:opacity-0 disabled:pointer-events-none"
        style={{ fontFamily: 'var(--font-ibm-plex-mono)' }}
      >
        Idag
      </button>
    </div>
  )
}
