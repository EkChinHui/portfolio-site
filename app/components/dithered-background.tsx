'use client'

import { useEffect, useRef, useCallback } from 'react'

interface DitheredBackgroundProps {
  imageSrc: string
  className?: string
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

// Configuration
const INFLUENCE_RADIUS = 100 // Pixels around cursor where dithering changes
const RESOLUTION_SCALE = 0.5 // Lower resolution for better performance
const TARGET_FPS = 24 // Reduced FPS
const FRAME_INTERVAL = 1000 / TARGET_FPS
const TRAIL_LENGTH = 8 // Fewer trail points
const TRAIL_FADE = 0.9 // Faster fade

interface TrailPoint {
  x: number
  y: number
  age: number
}

// Parse hex color to RGB
function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim())
  return result
    ? [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)]
    : [0, 0, 0]
}

// Color distance in RGB space (simple Euclidean)
function colorDistance(
  r1: number, g1: number, b1: number,
  r2: number, g2: number, b2: number
): number {
  return Math.sqrt(
    (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2
  )
}

// Smoothstep for natural falloff
function smoothstep(t: number): number {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}

export function DitheredBackground({ imageSrc, className = '' }: DitheredBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sourceCanvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: -1000, y: -1000 })
  const lastMouseRef = useRef({ x: -1000, y: -1000 })
  const trailRef = useRef<TrailPoint[]>([])
  const paletteRef = useRef<[number, number, number][]>([])
  const imageLoadedRef = useRef(false)
  const lastFrameTimeRef = useRef(0)
  const rafIdRef = useRef<number>(undefined)
  const isMobileRef = useRef(false)
  const ambientTimeRef = useRef(0)
  const needsRenderRef = useRef(true) // Dirty flag - only render when needed
  const sourceDataRef = useRef<ImageData | null>(null) // Cache source data

  // Get Gruvbox palette from CSS variables
  const updatePalette = useCallback(() => {
    if (typeof window === 'undefined') return

    const style = getComputedStyle(document.documentElement)
    // Expanded palette with full color range for better dithering
    // Includes darks, mids, and brights to represent full tonal range
    const colors = [
      // Backgrounds (darks)
      style.getPropertyValue('--gruvbox-bg0'),
      style.getPropertyValue('--gruvbox-bg3'),
      // Midtones
      style.getPropertyValue('--gruvbox-grey0'),
      style.getPropertyValue('--gruvbox-grey1'),
      style.getPropertyValue('--gruvbox-grey2'),
      // Foregrounds (lights)
      style.getPropertyValue('--gruvbox-fg0'),
      style.getPropertyValue('--gruvbox-fg1'),
      // Accent colors for color variety
      style.getPropertyValue('--gruvbox-orange'),
      style.getPropertyValue('--gruvbox-yellow'),
      style.getPropertyValue('--gruvbox-green'),
      style.getPropertyValue('--gruvbox-aqua'),
      style.getPropertyValue('--gruvbox-blue'),
    ].filter(c => c.trim())

    paletteRef.current = colors.map(hexToRgb)
  }, [])

  // Find nearest palette color
  const quantizeColor = useCallback((r: number, g: number, b: number): [number, number, number] => {
    const palette = paletteRef.current
    if (palette.length === 0) return [r, g, b]

    let nearestIdx = 0
    let minDist = Infinity

    for (let i = 0; i < palette.length; i++) {
      const dist = colorDistance(r, g, b, palette[i][0], palette[i][1], palette[i][2])
      if (dist < minDist) {
        minDist = dist
        nearestIdx = i
      }
    }

    return palette[nearestIdx]
  }, [])

  // Pre-computed color lookup table for performance
  const colorLUTRef = useRef<Map<number, [[number, number, number], [number, number, number], number]>>(new Map())

  // Build color LUT when palette changes (quantize to 32 levels per channel)
  const buildColorLUT = useCallback(() => {
    const palette = paletteRef.current
    if (palette.length < 2) return

    colorLUTRef.current.clear()
    const step = 8 // 256/32 = 8, so we sample every 8th value

    for (let r = 0; r < 256; r += step) {
      for (let g = 0; g < 256; g += step) {
        for (let b = 0; b < 256; b += step) {
          // Find two nearest colors without allocation
          let minDist1 = Infinity, minDist2 = Infinity
          let idx1 = 0, idx2 = 1

          for (let i = 0; i < palette.length; i++) {
            const dr = r - palette[i][0]
            const dg = g - palette[i][1]
            const db = b - palette[i][2]
            const dist = dr * dr + dg * dg + db * db // Skip sqrt for comparison

            if (dist < minDist1) {
              minDist2 = minDist1
              idx2 = idx1
              minDist1 = dist
              idx1 = i
            } else if (dist < minDist2) {
              minDist2 = dist
              idx2 = i
            }
          }

          const totalDist = Math.sqrt(minDist1) + Math.sqrt(minDist2)
          const ratio = totalDist > 0 ? Math.sqrt(minDist1) / totalDist : 0

          // Pack RGB into single key
          const key = (r << 16) | (g << 8) | b
          colorLUTRef.current.set(key, [palette[idx1], palette[idx2], ratio])
        }
      }
    }
  }, [])

  // Fast LUT lookup with quantization
  const findTwoNearestColors = useCallback((r: number, g: number, b: number): [[number, number, number], [number, number, number], number] => {
    // Quantize to LUT resolution
    const qr = (r >> 3) << 3
    const qg = (g >> 3) << 3
    const qb = (b >> 3) << 3
    const key = (qr << 16) | (qg << 8) | qb

    const cached = colorLUTRef.current.get(key)
    if (cached) return cached

    // Fallback (shouldn't happen if LUT is built)
    const palette = paletteRef.current
    if (palette.length < 2) return [[r, g, b], [r, g, b], 0]
    return [palette[0], palette[1], 0.5]
  }, [])

  // Main render function
  const render = useCallback((timestamp: number) => {
    // Frame rate limiting
    if (timestamp - lastFrameTimeRef.current < FRAME_INTERVAL) {
      rafIdRef.current = requestAnimationFrame(render)
      return
    }
    lastFrameTimeRef.current = timestamp

    const canvas = canvasRef.current
    const sourceCanvas = sourceCanvasRef.current
    if (!canvas || !sourceCanvas || !imageLoadedRef.current) {
      rafIdRef.current = requestAnimationFrame(render)
      return
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const sourceCtx = sourceCanvas.getContext('2d', { willReadFrequently: true })
    if (!ctx || !sourceCtx) {
      rafIdRef.current = requestAnimationFrame(render)
      return
    }

    const width = canvas.width
    const height = canvas.height

    // Mobile ambient animation
    if (isMobileRef.current) {
      ambientTimeRef.current += 0.01
      const t = ambientTimeRef.current
      // Figure-8 pattern
      mouseRef.current = {
        x: (width / RESOLUTION_SCALE) / 2 + Math.sin(t) * (width / RESOLUTION_SCALE) * 0.3,
        y: (height / RESOLUTION_SCALE) / 2 + Math.sin(t * 2) * (height / RESOLUTION_SCALE) * 0.15
      }
      needsRenderRef.current = true
    }

    // Check if mouse moved
    const currentMouse = mouseRef.current
    const mouseMoved = Math.abs(currentMouse.x - lastMouseRef.current.x) > 2 ||
                       Math.abs(currentMouse.y - lastMouseRef.current.y) > 2
    if (mouseMoved) {
      needsRenderRef.current = true
      lastMouseRef.current = { ...currentMouse }
    }

    // Update trail - add current mouse position
    if (currentMouse.x > -500 && currentMouse.y > -500) {
      // Only add point if mouse moved significantly
      const lastPoint = trailRef.current[0]
      if (!lastPoint ||
          Math.abs(lastPoint.x - currentMouse.x) > 5 ||
          Math.abs(lastPoint.y - currentMouse.y) > 5) {
        trailRef.current.unshift({ x: currentMouse.x, y: currentMouse.y, age: 1 })
        needsRenderRef.current = true
      }
    }

    // Age and prune trail points
    const hadTrail = trailRef.current.length > 0
    trailRef.current = trailRef.current
      .map(p => ({ ...p, age: p.age * TRAIL_FADE }))
      .filter(p => p.age > 0.05)
      .slice(0, TRAIL_LENGTH)

    // Need to render if trail is fading
    if (hadTrail && trailRef.current.length > 0) {
      needsRenderRef.current = true
    }

    // Skip rendering if nothing changed (after initial render)
    if (!needsRenderRef.current) {
      rafIdRef.current = requestAnimationFrame(render)
      return
    }
    needsRenderRef.current = false

    // Cache source image data (only read once)
    if (!sourceDataRef.current) {
      sourceDataRef.current = sourceCtx.getImageData(0, 0, width, height)
    }
    const sourceData = sourceDataRef.current
    const outputData = ctx.createImageData(width, height)

    const scaledRadius = INFLUENCE_RADIUS * RESOLUTION_SCALE
    const trail = trailRef.current

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4

        const r = sourceData.data[idx]
        const g = sourceData.data[idx + 1]
        const b = sourceData.data[idx + 2]

        // Calculate minimum density from all trail points (including current mouse)
        let minDensity = 1 // Start fully dithered

        // Check current mouse position
        const mouseX = currentMouse.x * RESOLUTION_SCALE
        const mouseY = currentMouse.y * RESOLUTION_SCALE
        const mouseDx = x - mouseX
        const mouseDy = y - mouseY
        const mouseDist = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy)
        minDensity = Math.min(minDensity, smoothstep(mouseDist / scaledRadius))

        // Check trail points
        for (const point of trail) {
          const px = point.x * RESOLUTION_SCALE
          const py = point.y * RESOLUTION_SCALE
          const dx = x - px
          const dy = y - py
          const dist = Math.sqrt(dx * dx + dy * dy)
          // Trail points have smaller radius based on age
          const trailRadius = scaledRadius * point.age
          const density = smoothstep(dist / trailRadius)
          // Use the age to blend - older points have less effect
          const agedDensity = density + (1 - density) * (1 - point.age)
          minDensity = Math.min(minDensity, agedDensity)
        }

        // Get Bayer threshold
        const bayerThreshold = BAYER_8X8[y % 8][x % 8]

        // Find two nearest palette colors
        const [color1, color2, ratio] = findTwoNearestColors(r, g, b)

        // Dithering decision using minimum density from cursor + trail
        const effectiveThreshold = bayerThreshold * minDensity
        const useSecondColor = ratio > effectiveThreshold

        const finalColor = useSecondColor ? color2 : color1

        outputData.data[idx] = finalColor[0]
        outputData.data[idx + 1] = finalColor[1]
        outputData.data[idx + 2] = finalColor[2]
        outputData.data[idx + 3] = 255
      }
    }

    ctx.putImageData(outputData, 0, 0)
    rafIdRef.current = requestAnimationFrame(render)
  }, [findTwoNearestColors])

  // Load image and setup canvases
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const sourceCanvas = sourceCanvasRef.current
    if (!container || !canvas || !sourceCanvas) return

    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      const rect = container.getBoundingClientRect()
      const width = Math.floor(rect.width * RESOLUTION_SCALE)
      const height = Math.floor(rect.height * RESOLUTION_SCALE)

      // Setup canvases
      canvas.width = width
      canvas.height = height
      sourceCanvas.width = width
      sourceCanvas.height = height

      // Draw source image
      const sourceCtx = sourceCanvas.getContext('2d')
      if (sourceCtx) {
        sourceCtx.drawImage(img, 0, 0, width, height)
        imageLoadedRef.current = true
        sourceDataRef.current = null // Clear cache to force fresh read
        needsRenderRef.current = true
      }

      // Start render loop
      rafIdRef.current = requestAnimationFrame(render)
    }

    img.onerror = () => {
      console.error('Failed to load hero image:', imageSrc)
    }

    img.src = imageSrc

    return () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
      }
    }
  }, [imageSrc, render])

  // Setup palette and build LUT
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Initial palette and LUT
    updatePalette()
    // Build LUT after palette is set (use setTimeout to ensure palette is ready)
    setTimeout(() => buildColorLUT(), 0)

    // Watch for theme changes
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme' || mutation.attributeName === 'class') {
          updatePalette()
          setTimeout(() => buildColorLUT(), 0)
        }
      })
    })

    observer.observe(document.documentElement, { attributes: true })

    // System preference changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      updatePalette()
      setTimeout(() => buildColorLUT(), 0)
    }
    mediaQuery.addEventListener('change', handleChange)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', handleChange)
    }
  }, [updatePalette, buildColorLUT])

  // Mouse tracking - use window-level events since canvas is behind content
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Check mobile after mount
    const isMobile =
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches

    isMobileRef.current = isMobile
    if (isMobile) return

    const handleMouseMove = (e: MouseEvent) => {
      const container = containerRef.current
      if (!container) return

      const rect = container.getBoundingClientRect()

      // Check if mouse is within the hero area
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        mouseRef.current = { x, y }
      } else {
        mouseRef.current = { x: -1000, y: -1000 }
      }
    }

    // Use window-level listener to capture mouse even when over content
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  // Handle resize
  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    const sourceCanvas = sourceCanvasRef.current
    if (!container || !canvas || !sourceCanvas) return

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        const scaledWidth = Math.floor(width * RESOLUTION_SCALE)
        const scaledHeight = Math.floor(height * RESOLUTION_SCALE)

        if (canvas.width !== scaledWidth || canvas.height !== scaledHeight) {
          // Reload image at new size
          const img = new Image()
          img.crossOrigin = 'anonymous'
          img.onload = () => {
            canvas.width = scaledWidth
            canvas.height = scaledHeight
            sourceCanvas.width = scaledWidth
            sourceCanvas.height = scaledHeight

            const sourceCtx = sourceCanvas.getContext('2d')
            if (sourceCtx) {
              sourceCtx.drawImage(img, 0, 0, scaledWidth, scaledHeight)
              // Clear cached source data to force re-read
              sourceDataRef.current = null
              needsRenderRef.current = true
            }
          }
          img.src = imageSrc
        }
      }
    })

    resizeObserver.observe(container)

    return () => resizeObserver.disconnect()
  }, [imageSrc])

  return (
    <div ref={containerRef} className={`${className} overflow-hidden`}>
      {/* Hidden source canvas */}
      <canvas
        ref={sourceCanvasRef}
        style={{ display: 'none' }}
      />
      {/* Visible output canvas */}
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          imageRendering: 'pixelated',
        }}
      />
    </div>
  )
}
