'use client'

import { useEffect, useRef, useCallback } from 'react'

interface DitheredImageProps {
  src: string
  alt: string
  className?: string
  width?: number
  height?: number
}

// Bayer 8x8 ordered dithering matrix (normalized to 0-1)
const BAYER_8X8 = [
  [0/64, 32/64, 8/64, 40/64, 2/64, 34/64, 10/64, 42/64],
  [48/64, 16/64, 56/64, 24/64, 50/64, 18/64, 58/64, 26/64],
  [12/64, 44/64, 4/64, 36/64, 14/64, 46/64, 6/64, 38/64],
  [60/64, 28/64, 52/64, 20/64, 62/64, 30/64, 54/64, 22/64],
  [3/64, 35/64, 11/64, 43/64, 1/64, 33/64, 9/64, 41/64],
  [51/64, 19/64, 59/64, 27/64, 49/64, 17/64, 57/64, 25/64],
  [15/64, 47/64, 7/64, 39/64, 13/64, 45/64, 5/64, 37/64],
  [63/64, 31/64, 55/64, 23/64, 61/64, 29/64, 53/64, 21/64],
]

// Parse hex color to RGB
function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim())
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0]
}

// Color distance in RGB space
function colorDistance(
  r1: number, g1: number, b1: number,
  r2: number, g2: number, b2: number
): number {
  return Math.sqrt(
    (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2
  )
}

export function DitheredImage({ src, alt, className = '', width = 200, height = 200 }: DitheredImageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const paletteRef = useRef<[number, number, number][]>([])

  const updatePalette = useCallback(() => {
    if (typeof window === 'undefined') return

    const style = getComputedStyle(document.documentElement)
    const colors = [
      style.getPropertyValue('--gruvbox-bg0'),
      style.getPropertyValue('--gruvbox-bg1'),
      style.getPropertyValue('--gruvbox-bg2'),
      style.getPropertyValue('--gruvbox-fg0'),
      style.getPropertyValue('--gruvbox-orange'),
      style.getPropertyValue('--gruvbox-grey1'),
    ].filter(c => c.trim())

    paletteRef.current = colors.map(hexToRgb)
  }, [])

  const findTwoNearestColors = useCallback((r: number, g: number, b: number): [[number, number, number], [number, number, number], number] => {
    const palette = paletteRef.current
    if (palette.length < 2) return [[r, g, b], [r, g, b], 0]

    const distances = palette.map((color, idx) => ({
      idx,
      dist: colorDistance(r, g, b, color[0], color[1], color[2])
    }))
    distances.sort((a, b) => a.dist - b.dist)

    const color1 = palette[distances[0].idx]
    const color2 = palette[distances[1].idx]
    const totalDist = distances[0].dist + distances[1].dist
    const ratio = totalDist > 0 ? distances[0].dist / totalDist : 0

    return [color1, color2, ratio]
  }, [])

  const renderDithered = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || paletteRef.current.length === 0) return

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      // Set canvas size
      canvas.width = width
      canvas.height = height

      // Draw original image
      ctx.drawImage(img, 0, 0, width, height)

      // Get image data
      const imageData = ctx.getImageData(0, 0, width, height)
      const data = imageData.data

      // Apply dithering
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4

          const r = data[idx]
          const g = data[idx + 1]
          const b = data[idx + 2]

          const bayerThreshold = BAYER_8X8[y % 8][x % 8]
          const [color1, color2, ratio] = findTwoNearestColors(r, g, b)
          const useSecondColor = ratio > bayerThreshold

          const finalColor = useSecondColor ? color2 : color1

          data[idx] = finalColor[0]
          data[idx + 1] = finalColor[1]
          data[idx + 2] = finalColor[2]
        }
      }

      ctx.putImageData(imageData, 0, 0)
    }

    img.src = src
  }, [src, width, height, findTwoNearestColors])

  useEffect(() => {
    updatePalette()
    renderDithered()

    // Watch for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme' || mutation.attributeName === 'class') {
          updatePalette()
          renderDithered()
        }
      })
    })

    observer.observe(document.documentElement, { attributes: true })

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      updatePalette()
      renderDithered()
    }
    mediaQuery.addEventListener('change', handleChange)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [updatePalette, renderDithered])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{
        width,
        height,
        imageRendering: 'pixelated',
      }}
      aria-label={alt}
      role="img"
    />
  )
}
