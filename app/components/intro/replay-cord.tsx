'use client'

import { useRef, type PointerEvent } from 'react'
import { REPLAY_EVENT } from './gate'

const MAX_PULL = 60 // CSS pixels the cord can stretch
const TUG = 12 // less than this is a click, which the browser reports by itself

// The intro's cord, hanging from the menu on the home page. Pulling or clicking it plays the
// intro again. It works while the lava lamp is paused too, since the visitor asked for it.
export function ReplayCord() {
  const cordRef = useRef<HTMLButtonElement>(null)
  const grabbedAt = useRef<number | null>(null)

  const replay = () => window.dispatchEvent(new Event(REPLAY_EVENT))

  const stretch = (pull: number) => cordRef.current?.style.setProperty('--pull', `${pull}px`)
  const pullAt = (e: PointerEvent) =>
    grabbedAt.current === null ? 0 : Math.max(0, Math.min(MAX_PULL, e.clientY - grabbedAt.current))

  const letGo = () => {
    grabbedAt.current = null
    stretch(0)
  }

  return (
    <button
      ref={cordRef}
      type="button"
      className="replay-cord"
      onClick={replay}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        grabbedAt.current = e.clientY
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => stretch(pullAt(e))}
      onPointerUp={(e) => {
        const pulled = pullAt(e) > TUG
        letGo()
        if (pulled) replay()
      }}
      onPointerCancel={letGo}
    >
      <span>Replay the intro</span>
    </button>
  )
}
