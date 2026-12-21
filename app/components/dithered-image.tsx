'use client'

import Image, { type StaticImageData } from 'next/image'
import { useEffect, useRef } from 'react'
import {
  getPattern,
  getTile,
  onThemeChange,
  readVars,
  smoothstep,
  subscribePattern,
} from './dither/core'

interface DitheredImageProps {
  src: StaticImageData
  alt: string
  className?: string
  width?: number
  height?: number
}

const PALETTE_VARS = [
  '--gruvbox-bg0',
  '--gruvbox-bg1',
  '--gruvbox-bg2',
  '--gruvbox-fg0',
  '--portrait-shadow',
  '--portrait-warm',
  '--portrait-mid',
]

// Radius, in image pixels, of the clear patch that follows the cursor
const REVEAL_RADIUS = 48

export function DitheredImage({ src, alt, className = '', width = 200, height = 200 }: DitheredImageProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const img = imageRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    canvas.width = width
    canvas.height = height

    let source: ImageData | null = null
    let palette = readVars(PALETTE_VARS)
    let tile = getTile(getPattern())
    let mouseX = -1e4
    let mouseY = -1e4
    let raf = 0
    let disposed = false

    const draw = () => {
      raf = 0
      if (!source || palette.length < 2) return
      const out = ctx.createImageData(width, height)
      const s = source.data
      const o = out.data

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4
          const r = s[i]
          const g = s[i + 1]
          const b = s[i + 2]
          const threshold = tile[((y & 7) << 3) | (x & 7)]

          const dx = x - mouseX
          const dy = y - mouseY
          const reveal = 1 - smoothstep(Math.sqrt(dx * dx + dy * dy) / REVEAL_RADIUS)

          if (reveal > threshold) {
            // Inside the cursor patch: show the original photo
            o[i] = r
            o[i + 1] = g
            o[i + 2] = b
          } else {
            // Two nearest palette colours, mixed by the threshold tile
            let d1 = Infinity
            let d2 = Infinity
            let i1 = 0
            let i2 = 1
            for (let k = 0; k < palette.length; k++) {
              const pr = r - palette[k][0]
              const pg = g - palette[k][1]
              const pb = b - palette[k][2]
              const d = pr * pr + pg * pg + pb * pb
              if (d < d1) {
                d2 = d1
                i2 = i1
                d1 = d
                i1 = k
              } else if (d < d2) {
                d2 = d
                i2 = k
              }
            }
            const s1 = Math.sqrt(d1)
            const s2 = Math.sqrt(d2)
            const ratio = s1 + s2 > 0 ? s1 / (s1 + s2) : 0
            const c = ratio > threshold ? palette[i2] : palette[i1]
            o[i] = c[0]
            o[i + 1] = c[1]
            o[i + 2] = c[2]
          }
          o[i + 3] = s[i + 3]
        }
      }
      ctx.putImageData(out, 0, 0)
    }

    const schedule = () => {
      if (!raf && !disposed) raf = requestAnimationFrame(draw)
    }

    // Reuse the server-rendered photo, including on a warm cache.
    const paint = () => {
      if (disposed) return
      ctx.drawImage(img, 0, 0, width, height)
      source = ctx.getImageData(0, 0, width, height)
      schedule()
    }
    if (img.complete && img.naturalWidth) paint()
    else img.addEventListener('load', paint, { once: true })

    const offTheme = onThemeChange(() => {
      palette = readVars(PALETTE_VARS)
      schedule()
    })
    const offPattern = subscribePattern(() => {
      tile = getTile(getPattern())
      schedule()
    })

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      mouseX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * width
      mouseY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * height
      schedule()
    }
    const onLeave = () => {
      mouseX = -1e4
      mouseY = -1e4
      schedule()
    }
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerleave', onLeave)

    return () => {
      disposed = true
      img.removeEventListener('load', paint)
      if (raf) cancelAnimationFrame(raf)
      offTheme()
      offPattern()
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [src, width, height])

  return (
    <>
      {/* The WebP is already encoded at canvas resolution. Preload it directly. */}
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        preload
        unoptimized
        placeholder="blur"
      />
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className={className}
        aria-hidden="true"
      />
    </>
  )
}
