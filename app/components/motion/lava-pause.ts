import { useSyncExternalStore } from 'react'
import { prefersReducedMotion } from '../dither/core'

// Whether the lava lamp is paused. A visitor's own choice is remembered; without one,
// the lamp starts paused for people who have asked their device for less motion.

const STORAGE_KEY = 'lava-paused'
const CHANGE_EVENT = 'lava-pause-change'

export function getLavaPaused(): boolean {
  if (typeof window === 'undefined') return false
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'true') return true
    if (stored === 'false') return false
  } catch {
    // Storage can be unavailable (private mode)
  }
  return prefersReducedMotion()
}

export function setLavaPaused(paused: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(paused))
  } catch {
    // The event still updates this page
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function subscribeLavaPaused(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function useLavaPaused(): boolean {
  return useSyncExternalStore(subscribeLavaPaused, getLavaPaused, () => false)
}
