'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
import {
  getPattern,
  getTile,
  onThemeChange,
  prefersReducedMotion,
  readVars,
  subscribePattern,
} from './core'

type Variant = 'card' | 'divider' | 'timeline'

interface DitherBandProps {
  variant?: Variant
  // Gruvbox colour name, for example 'orange' for --gruvbox-orange
  accent?: string
  seed?: number
  // CSS pixels per dither pixel
  pixel?: number
  className?: string
  style?: CSSProperties
}

const FPS = 20
const BLOB_RADIUS = 14 // in dither pixels

// A generated, cursor-reactive dithered pattern. Pixels are either the accent
// colour or transparent, so it sits on any background in light or dark mode.
export function DitherBand({
  variant = 'card',
  accent = 'orange',
  seed = 0,
  pixel = 3,
  className = '',
  style,
}: DitherBandProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const root = (canvas.closest('[data-dither-root]') as HTMLElement | null) ?? canvas
    const reduced = prefersReducedMotion()

    let width = 0
    let height = 0
    let image: ImageData | null = null
    let color = readVars([`--gruvbox-${accent}`])[0] ?? [200, 120, 60]
    let tile = getTile(getPattern())
    let mouseX = -1e4
    let mouseY = -1e4
    let hover = 0
    let hoverTarget = 0
    let time = seed * 7
    let visible = false
    let raf = 0
    let last = 0

    const field = (x: number, y: number): number => {
      const u = width > 1 ? x / (width - 1) : 0
      const v = height > 1 ? y / (height - 1) : 0
      const n =
        0.5 +
        0.25 * Math.sin(x * 0.09 + time * 0.8 + seed) * Math.cos(y * 0.21 - time * 0.6 + seed * 1.7) +
        0.25 * Math.sin((x + y) * 0.05 - time * 0.5 + seed * 0.5)
      const dx = x - mouseX
      const dy = y - mouseY
      const blob = 0.6 * Math.exp(-(dx * dx + dy * dy) / (BLOB_RADIUS * BLOB_RADIUS))

      switch (variant) {
        case 'divider':
          return Math.sin(Math.PI * u) * (0.12 + 0.4 * n) + blob
        case 'timeline':
          return (1 - v) * 0.7 + 0.25 * n - 0.1 + blob
        case 'card':
        default:
          return 0.08 + 0.45 * n * (1 - v * 0.7) + hover * 0.25 + blob
      }
    }

    const draw = () => {
      if (!image) return
      const data = image.data
      const [r, g, b] = color
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4
          const on = field(x, y) > tile[((y & 7) << 3) | (x & 7)]
          data[i] = r
          data[i + 1] = g
          data[i + 2] = b
          data[i + 3] = on ? 255 : 0
        }
      }
      ctx.putImageData(image, 0, 0)
    }

    const loop = (ts: number) => {
      raf = 0
      if (!visible) return
      if (ts - last >= 1000 / FPS) {
        const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0.05
        last = ts
        time += dt
        hover += (hoverTarget - hover) * 0.2
        draw()
      }
      raf = requestAnimationFrame(loop)
    }

    const start = () => {
      if (reduced) {
        draw()
      } else if (!raf && visible) {
        raf = requestAnimationFrame(loop)
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = Math.max(1, Math.round(rect.width / pixel))
      height = Math.max(1, Math.round(rect.height / pixel))
      canvas.width = width
      canvas.height = height
      image = ctx.createImageData(width, height)
      draw()
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) return
      const rect = canvas.getBoundingClientRect()
      mouseX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * width
      mouseY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * height
      const rootRect = root.getBoundingClientRect()
      hoverTarget =
        e.clientX >= rootRect.left &&
        e.clientX <= rootRect.right &&
        e.clientY >= rootRect.top &&
        e.clientY <= rootRect.bottom
          ? 1
          : 0
      if (reduced) {
        hover = hoverTarget
        draw()
      }
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) start()
    })
    intersection.observe(canvas)

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    resize()

    const offTheme = onThemeChange(() => {
      color = readVars([`--gruvbox-${accent}`])[0] ?? color
      draw()
    })
    const offPattern = subscribePattern(() => {
      tile = getTile(getPattern())
      draw()
    })
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      if (raf) cancelAnimationFrame(raf)
      intersection.disconnect()
      resizeObserver.disconnect()
      offTheme()
      offPattern()
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [variant, accent, seed, pixel])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ imageRendering: 'pixelated', ...style }}
    />
  )
}
