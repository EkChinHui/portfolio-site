'use client'

import { setLavaPaused, useLavaPaused } from './lava-pause'

function PauseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" />
      <rect x="14" y="5" width="4" height="14" rx="1" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z" />
    </svg>
  )
}

// Pauses or plays the lava lamp behind the site
export function LavaToggle() {
  const paused = useLavaPaused()
  const label = paused ? 'Play the lava lamp' : 'Pause the lava lamp'
  return (
    <button
      type="button"
      onClick={() => setLavaPaused(!paused)}
      className="icon-btn p-1"
      style={{ color: 'var(--gruvbox-grey2)' }}
      title={label}
      aria-label={label}
      aria-pressed={paused}
    >
      <span key={String(paused)} className="icon-pop block">
        {paused ? <PlayIcon /> : <PauseIcon />}
      </span>
    </button>
  )
}
