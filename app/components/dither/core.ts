import { useSyncExternalStore } from 'react'

export type DitherPattern = 'bayer' | 'halftone' | 'lines'

export const DITHER_PATTERNS: { id: DitherPattern; label: string }[] = [
  { id: 'bayer', label: 'bayer' },
  { id: 'halftone', label: 'halftone' },
  { id: 'lines', label: 'lines' },
]

// Bayer 8x8 ordered dithering matrix
const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]

// Build an 8x8 threshold tile by ranking cells with a key function, so every
// pattern spreads thresholds evenly from 0 to 1 and keeps the same tone range.
function rankTile(key: (x: number, y: number) => number): Float32Array {
  const cells: { i: number; k: number }[] = []
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      cells.push({ i: y * 8 + x, k: key(x, y) })
    }
  }
  cells.sort((a, b) => a.k - b.k)
  const tile = new Float32Array(64)
  cells.forEach((c, rank) => {
    tile[c.i] = (rank + 0.5) / 64
  })
  return tile
}

const TILES: Record<DitherPattern, Float32Array> = {
  // Classic ordered dither
  bayer: rankTile((x, y) => BAYER_8X8[y][x]),
  // Clustered dots that grow from the centre of each 4x4 cell
  halftone: rankTile((x, y) => {
    const dx = (x % 4) - 1.5
    const dy = (y % 4) - 1.5
    return (dx * dx + dy * dy) * 100 + BAYER_8X8[y][x]
  }),
  // Horizontal scan lines that thicken with tone
  lines: rankTile((x, y) => Math.abs((y % 4) - 1.5) * 100 + BAYER_8X8[y][x]),
}

export function getTile(pattern: DitherPattern): Float32Array {
  return TILES[pattern] ?? TILES.bayer
}

// --- Shared pattern choice, kept in localStorage so every dithered element agrees

const STORAGE_KEY = 'dither-pattern'
const CHANGE_EVENT = 'dither-pattern-change'

function isPattern(value: unknown): value is DitherPattern {
  return value === 'bayer' || value === 'halftone' || value === 'lines'
}

export function getPattern(): DitherPattern {
  if (typeof window === 'undefined') return 'bayer'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return isPattern(stored) ? stored : 'bayer'
  } catch {
    return 'bayer'
  }
}

export function setPattern(pattern: DitherPattern) {
  try {
    window.localStorage.setItem(STORAGE_KEY, pattern)
  } catch {
    // Storage can be unavailable (private mode); the event still updates this page
  }
  window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: pattern }))
}

export function subscribePattern(callback: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback)
    window.removeEventListener('storage', callback)
  }
}

export function usePattern(): DitherPattern {
  return useSyncExternalStore(subscribePattern, getPattern, () => 'bayer' as DitherPattern)
}

// --- Colours from the Gruvbox CSS variables

export type RGB = [number, number, number]

export function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim())
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0]
}

export function readVars(names: string[]): RGB[] {
  const style = getComputedStyle(document.documentElement)
  return names
    .map((name) => style.getPropertyValue(name))
    .filter((value) => value.trim())
    .map(hexToRgb)
}

// Calls back when the light/dark theme changes, by toggle or by system setting
export function onThemeChange(callback: () => void): () => void {
  const observer = new MutationObserver((mutations) => {
    if (mutations.some((m) => m.attributeName === 'data-theme' || m.attributeName === 'class')) {
      callback()
    }
  })
  observer.observe(document.documentElement, { attributes: true })
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  media.addEventListener('change', callback)
  return () => {
    observer.disconnect()
    media.removeEventListener('change', callback)
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function smoothstep(t: number): number {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}
