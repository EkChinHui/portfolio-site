'use client'

import { useCallback, useEffect, useState, type ComponentType } from 'react'
import { usePathname } from 'next/navigation'
import { REPLAY_EVENT } from './gate'

// Plays the lamp for someone's first visit to the home page. introGate has already decided
// whether to, so everyone else pays nothing: the intro's code is only fetched when it plays.
// The cord under the menu plays it again.
export function FirstVisit() {
  const pathname = usePathname()
  const [Lamp, setLamp] = useState<ComponentType<{ onDone: () => void }> | null>(null)
  const done = useCallback(() => setLamp(null), [])

  useEffect(() => {
    const html = document.documentElement
    let gone = false
    const play = () => {
      // The greeting is drawn on a canvas, so its font has to be there first
      const font = getComputedStyle(html).getPropertyValue('--font-geist-sans')
      Promise.all([import('./lamp-intro'), document.fonts.load(`800 100px ${font}`).catch(() => null)])
        .then(([{ LampIntro }]) => {
          // The page may have been shown already if this took too long
          if (!gone && html.dataset.intro === 'wait') setLamp(() => LampIntro)
        })
        .catch(() => {
          delete html.dataset.intro
        })
    }
    const replay = () => {
      if (html.dataset.intro) return
      html.dataset.intro = 'wait'
      play()
    }

    if (html.dataset.intro === 'wait') play()
    window.addEventListener(REPLAY_EVENT, replay)
    return () => {
      gone = true
      window.removeEventListener(REPLAY_EVENT, replay)
    }
  }, [])

  if (!Lamp || pathname !== '/') return null
  return <Lamp onDone={done} />
}
