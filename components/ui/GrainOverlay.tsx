'use client'

import { useFilterStore } from '@/lib/stores/filterStore'

/**
 * Animated static-noise grain laid over imagery. A tiled 400×400 GIF (~640 KB)
 * instead of a video: far lighter, and many cards can share one decoded image.
 * When animations are paused (or the OS asks for reduced motion — see
 * globals.css) a still frame of the same noise is shown instead.
 */
export function GrainOverlay() {
  const grainPaused = useFilterStore((s) => s.grainPaused)

  return (
    <div
      className="grain-overlay"
      data-paused={grainPaused ? 'true' : undefined}
      aria-hidden="true"
    />
  )
}
