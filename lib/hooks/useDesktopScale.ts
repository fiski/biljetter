'use client'

import { useSyncExternalStore } from 'react'

/** Viewport width the desktop "info" layout is drawn for (Figma frame, ~881px panel of 1440). */
export const DESIGN_WIDTH = 1440

function subscribe(onChange: () => void) {
  window.addEventListener('resize', onChange)
  return () => window.removeEventListener('resize', onChange)
}

/** Share of the extra viewport width that turns into zoom, and the most it may zoom. */
const DAMPING = 0.5
const MAX_SCALE = 1.1

function getScale() {
  const ratio = window.innerWidth / DESIGN_WIDTH
  return Math.min(MAX_SCALE, Math.max(1, 1 + (ratio - 1) * DAMPING))
}

/**
 * How much to zoom the desktop event layout so it keeps the Figma proportions on
 * screens wider than the design: 1 up to 1440px, then grows at half the rate of the
 * viewport and stops at 1.1 (reached around 1730px). Full proportional
 * zoom read as oversized on 4K, so the extra width mostly becomes breathing room.
 * Apply as CSS `zoom` on the content.
 */
export function useDesktopScale(): number {
  return useSyncExternalStore(subscribe, getScale, () => 1)
}
