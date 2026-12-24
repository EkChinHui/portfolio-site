'use client'

import { useCallback, useEffect, useState, type ComponentType } from 'react'
import { usePathname } from 'next/navigation'

// Plays the lamp for someone's first visit to the home page. introGate has already decided
// whether to, so everyone else pays nothing: the intro's code is only fetched when it plays.
export function FirstVisit() {
  const pathname = usePathname()
  const [Lamp, setLamp] = useState<ComponentType<{ onDone: () => void }> | null>(null)
  const done = useCallback(() => setLamp(null), [])

  useEffect(() => {
    const html = document.documentElement
    if (html.dataset.intro !== 'wait') return
    let gone = false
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
    return () => {
      gone = true
    }
  }, [])

  if (!Lamp || pathname !== '/') return null
  return <Lamp onDone={done} />
}
