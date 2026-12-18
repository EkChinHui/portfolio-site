'use client'

import { useEffect, useRef } from 'react'
import {
  getPattern,
  getTile,
  subscribePattern,
  readVars,
  onThemeChange,
  prefersReducedMotion,
  smoothstep,
  type RGB,
} from './dither/core'

interface DitheredBackgroundProps {
  className?: string
}

// A dithered lava lamp, drawn from code: no image to download, so it shows at once on phones.
// Wax blobs are metaballs; their field is shaded like a 3D surface, then ordered-dithered
// into the site's palette with the pattern chosen in the switcher.

const PIXEL = 3 // CSS pixels per dither pixel
const MAX_CANVAS_WIDTH = 480 // Wide screens get bigger dither pixels instead of more work
const DESKTOP_FPS = 24
const MOBILE_FPS = 24
const DESKTOP_BLOBS = 7
const MOBILE_BLOBS = 6
const CURSOR_RADIUS = 70 // CSS pixels: the cursor is a blob of its own that the wax merges with
const RIPPLE_DURATION = 1400 // ms
const RIPPLE_MAX_RADIUS = 900 // CSS pixels a ripple travels
const RIPPLE_WIDTH = 50 // CSS pixels
const MAX_RIPPLES = 4
const KICK_RADIUS = 320 // CSS pixels around a click that pushes wax away
const KICK_STRENGTH = 260

// Light from the upper left, viewer straight on
const LIGHT = normalize3(-0.45, -0.65, 0.62)
const HALF = normalize3(LIGHT[0], LIGHT[1], LIGHT[2] + 1)

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const len = Math.hypot(x, y, z) || 1
  return [x / len, y / len, z / len]
}

function luminance([r, g, b]: RGB): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// Deterministic pseudo-random so every visit starts with the same calm layout
function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return s - Math.floor(s)
}

interface Blob {
  bx: number // base x, fraction of width
  sway: number // horizontal sway, fraction of width
  rise: number // vertical travel speed (radians per second)
  swaySpeed: number
  phase: number
  phase2: number
  size: number // fraction of the blob scale (see blobScale)
  // Offset from a click push, springing back to zero
  ox: number
  oy: number
  vx: number
  vy: number
}

interface Ripple {
  x: number
  y: number
  start: number
}

export function DitheredBackground({ className = '' }: DitheredBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const isMobile =
      window.matchMedia('(hover: none)').matches ||
      window.matchMedia('(pointer: coarse)').matches
    const reducedMotion = prefersReducedMotion()
    const frameInterval = 1000 / (isMobile ? MOBILE_FPS : DESKTOP_FPS)

    const blobCount = isMobile ? MOBILE_BLOBS : DESKTOP_BLOBS
    const blobs: Blob[] = Array.from({ length: blobCount }, (_, i) => ({
      bx: 0.12 + (0.76 * (i + 0.5)) / blobCount + (seeded(i, 1) - 0.5) * 0.08,
      sway: 0.03 + seeded(i, 2) * 0.05,
      rise: 0.18 + seeded(i, 3) * 0.22,
      swaySpeed: 0.1 + seeded(i, 4) * 0.2,
      phase: seeded(i, 5) * Math.PI * 2,
      phase2: seeded(i, 6) * Math.PI * 2,
      size: 0.065 + seeded(i, 7) * 0.045,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
    }))

    // Container size in CSS pixels, and the canvas grid laid over it
    let cssW = 1
    let cssH = 1
    let gridW = 1
    let gridH = 1
    let scale = PIXEL // CSS pixels per grid cell
    let output: ImageData | null = null

    const resize = () => {
      const rect = container.getBoundingClientRect()
      cssW = Math.max(1, rect.width)
      cssH = Math.max(1, rect.height)
      scale = Math.max(PIXEL, cssW / MAX_CANVAS_WIDTH)
      gridW = Math.max(1, Math.ceil(cssW / scale))
      gridH = Math.max(1, Math.ceil(cssH / scale))
      canvas.width = gridW
      canvas.height = gridH
      const image = ctx.createImageData(gridW, gridH)
      const out = image.data
      for (let i = 3; i < out.length; i += 4) out[i] = 255
      output = image
    }

    // ---- Colours: a ramp for the wax and one for the liquid around it ----
    let waxRamp = new Uint8Array(0)
    let waxSteps = 0
    let bgRamp = new Uint8Array(0)
    let bgSteps = 0

    const buildPalette = () => {
      const [bg0, bg1, bg3, red, orange, yellow, fg1] = readVars([
        '--gruvbox-bg0',
        '--gruvbox-bg1',
        '--gruvbox-bg3',
        '--gruvbox-red',
        '--gruvbox-orange',
        '--gruvbox-yellow',
        '--gruvbox-fg1',
      ])
      if (!bg0 || !fg1) return
      // The highlight is whichever of the page colours is lighter, so it works in both themes
      const highlight = luminance(bg0) > luminance(fg1) ? bg0 : fg1
      const wax = [red, orange, yellow, highlight].filter(Boolean) as RGB[]
      const bg = [bg0, bg1, bg3].filter(Boolean) as RGB[]
      waxRamp = new Uint8Array(wax.flat())
      waxSteps = wax.length - 1
      bgRamp = new Uint8Array(bg.flat())
      bgSteps = bg.length - 1
    }

    // ---- State ----
    let tile = getTile(getPattern())
    let mouse = { x: -1000, y: -1000, inside: false }
    let cursor = { x: -1000, y: -1000, strength: 0 }
    let ripples: Ripple[] = []
    let rafId: number | undefined
    let visible = true
    let lastFrame = 0
    let lastStep = 0
    let time = 7 // seconds of wax motion; starts mid-flow rather than all at rest
    let needsRender = true

    // Positions and radii this frame, in grid cells
    const px = new Float32Array(blobCount + 1)
    const py = new Float32Array(blobCount + 1)
    const pr2 = new Float32Array(blobCount + 1)

    const step = (dt: number) => {
      if (!reducedMotion) time += dt
      // Click pushes spring back
      for (const b of blobs) {
        b.vx += (-b.ox * 2.2 - b.vx * 1.6) * dt
        b.vy += (-b.oy * 2.2 - b.vy * 1.6) * dt
        b.ox += b.vx * dt
        b.oy += b.vy * dt
      }
      // The cursor blob eases after the pointer and swells in or out
      const targetStrength = mouse.inside ? 1 : 0
      cursor.strength += (targetStrength - cursor.strength) * Math.min(1, dt * 4)
      if (mouse.inside) {
        if (cursor.x < -500) cursor = { ...cursor, x: mouse.x, y: mouse.y }
        const ease = Math.min(1, dt * 6)
        cursor.x += (mouse.x - cursor.x) * ease
        cursor.y += (mouse.y - cursor.y) * ease
      }
    }

    // Blob size follows the screen, without going tiny on a tall phone
    const blobScale = () => Math.max(Math.min(cssW, cssH), Math.max(cssW, cssH) * 0.6)

    const layout = () => {
      const short = blobScale()
      for (let i = 0; i < blobCount; i++) {
        const b = blobs[i]
        // Wax rises and sinks; it swells a little near the warm bottom
        const v = Math.sin(time * b.rise + b.phase)
        const x = cssW * (b.bx + b.sway * Math.sin(time * b.swaySpeed + b.phase2)) + b.ox
        const y = cssH * (0.5 + 0.4 * v) + b.oy
        const r = short * b.size * (0.85 + 0.2 * v)
        px[i] = x / scale
        py[i] = y / scale
        pr2[i] = (r / scale) * (r / scale)
      }
      const cr = (CURSOR_RADIUS * cursor.strength) / scale
      px[blobCount] = cursor.x / scale
      py[blobCount] = cursor.y / scale
      pr2[blobCount] = cr * cr
    }

    const draw = (now: number) => {
      if (!output || waxSteps < 1 || bgSteps < 1) return
      layout()
      const out = output.data
      const n = blobCount + 1

      ripples = ripples.filter((rp) => now - rp.start < RIPPLE_DURATION)
      const rings = ripples.map((rp) => {
        const e = (now - rp.start) / RIPPLE_DURATION
        return {
          x: rp.x / scale,
          y: rp.y / scale,
          radius: (e * RIPPLE_MAX_RADIUS) / scale,
          width: RIPPLE_WIDTH / scale,
          fade: 1 - e,
        }
      })

      for (let y = 0; y < gridH; y++) {
        const tileRow = (y & 7) << 3
        const warm = (y / gridH) * (y / gridH) * 0.6 // the lamp glows from the bottom
        for (let x = 0; x < gridW; x++) {
          // Metaball field and its gradient
          let f = 0
          let gx = 0
          let gy = 0
          for (let i = 0; i < n; i++) {
            const r2 = pr2[i]
            if (r2 === 0) continue
            const dx = x - px[i]
            const dy = y - py[i]
            const d2 = dx * dx + dy * dy + 0.5
            const v = r2 / d2
            f += v
            const g = (-2 * v) / d2
            gx += g * dx
            gy += g * dy
          }

          let ring = 0
          for (let i = 0; i < rings.length; i++) {
            const rg = rings[i]
            const dx = x - rg.x
            const dy = y - rg.y
            const dist = Math.abs(Math.sqrt(dx * dx + dy * dy) - rg.radius)
            if (dist < rg.width) ring = Math.max(ring, (1 - smoothstep(dist / rg.width)) * rg.fade)
          }

          const threshold = tile[tileRow | (x & 7)]
          let ramp: Uint8Array
          let level: number

          if (f >= 1) {
            // Inside the wax: shade it like a sphere. For one blob 1/f is (distance / radius)²,
            // so the surface tilts outward by sqrt(1/f) and faces the viewer by sqrt(1 - 1/f)
            const edge = 1 / f
            const glen = Math.sqrt(gx * gx + gy * gy) || 1
            const tilt = Math.sqrt(edge)
            const ux = (-gx / glen) * tilt
            const uy = (-gy / glen) * tilt
            const uz = Math.sqrt(1 - edge)
            const diffuse = Math.max(0, ux * LIGHT[0] + uy * LIGHT[1] + uz * LIGHT[2])
            const nh = Math.max(0, ux * HALF[0] + uy * HALF[1] + uz * HALF[2])
            const spec = Math.pow(nh, 28)
            level = 0.1 + diffuse * 1.6 + spec * 1.4 + ring * 0.8
            ramp = waxRamp
            if (level > waxSteps) level = waxSteps
          } else {
            // Liquid: a soft halo around the wax, warmer near the bottom
            const halo = smoothstep((f - 0.3) / 0.7)
            level = halo * 1.5 + warm + ring * 1.4
            ramp = bgRamp
            if (level > bgSteps) level = bgSteps
          }

          // Ordered dither between the two nearest steps of the ramp
          const base = Math.floor(level)
          const frac = level - base
          const idx = (frac > threshold ? base + 1 : base) * 3
          const ci = Math.min(idx, ramp.length - 3)
          const o = (y * gridW + x) * 4
          out[o] = ramp[ci]
          out[o + 1] = ramp[ci + 1]
          out[o + 2] = ramp[ci + 2]
        }
      }
      ctx.putImageData(output, 0, 0)
    }

    // ---- Loop: runs while on screen; with reduced motion, only on interaction ----
    function frame(now: number) {
      rafId = undefined
      if (!visible) return
      if (now - lastFrame < frameInterval) {
        rafId = requestAnimationFrame(frame)
        return
      }
      const dt = lastStep ? Math.min(0.1, (now - lastStep) / 1000) : 0
      lastFrame = now
      lastStep = now
      step(dt)

      const settling =
        ripples.length > 0 ||
        Math.abs(cursor.strength - (mouse.inside ? 1 : 0)) > 0.01 ||
        blobs.some((b) => Math.abs(b.ox) + Math.abs(b.oy) + Math.abs(b.vx) + Math.abs(b.vy) > 0.5)
      if (!reducedMotion || needsRender || settling) {
        needsRender = false
        draw(now)
      }
      if (!reducedMotion || settling) {
        rafId = requestAnimationFrame(frame)
      } else {
        lastStep = 0
      }
    }

    function start() {
      needsRender = true
      if (rafId === undefined && visible) rafId = requestAnimationFrame(frame)
    }

    // First frame straight away, before any animation
    resize()
    buildPalette()
    draw(performance.now())
    start()

    // ---- Theme and pattern ----
    const stopTheme = onThemeChange(() => {
      buildPalette()
      start()
    })
    const stopPattern = subscribePattern(() => {
      tile = getTile(getPattern())
      start()
    })

    // ---- Pause while off screen ----
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        lastStep = 0
        start()
      }
    })
    visibility.observe(container)

    // ---- Resize ----
    const resizeObserver = new ResizeObserver(() => {
      const rect = container.getBoundingClientRect()
      if (Math.abs(rect.width - cssW) < 1 && Math.abs(rect.height - cssH) < 1) return
      resize()
      start()
    })
    resizeObserver.observe(container)

    // ---- Click or tap: a ripple, and the wax gets pushed away ----
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (target?.closest('a, button, input, select, textarea')) return
      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      if (x < 0 || x > rect.width || y < 0 || y > rect.height) return
      ripples = [...ripples.slice(-(MAX_RIPPLES - 1)), { x, y, start: performance.now() }]

      const short = blobScale()
      for (const b of blobs) {
        const v = Math.sin(time * b.rise + b.phase)
        const bx = cssW * (b.bx + b.sway * Math.sin(time * b.swaySpeed + b.phase2)) + b.ox
        const by = cssH * (0.5 + 0.4 * v) + b.oy
        const dx = bx - x
        const dy = by - y
        const d = Math.hypot(dx, dy) || 1
        if (d > KICK_RADIUS + short * b.size) continue
        const push = KICK_STRENGTH * (1 - Math.min(1, d / (KICK_RADIUS + short * b.size)))
        b.vx += (dx / d) * push
        b.vy += (dy / d) * push
      }
      start()
    }
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })

    // ---- Cursor (desktop): wax gathers around it ----
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const inside = x >= 0 && x <= rect.width && y >= 0 && y <= rect.height
      mouse = { x, y, inside }
      start()
    }
    if (!isMobile) window.addEventListener('mousemove', handleMouseMove, { passive: true })

    return () => {
      if (rafId !== undefined) cancelAnimationFrame(rafId)
      stopTheme()
      stopPattern()
      visibility.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className={`${className} overflow-hidden`}
      style={{ backgroundColor: 'var(--gruvbox-bg0)' }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ width: '100%', height: '100%', imageRendering: 'pixelated', display: 'block' }}
      />
    </div>
  )
}
