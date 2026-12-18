'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import {
  getPattern,
  getTile,
  onThemeChange,
  readVars,
  smoothstep,
  subscribePattern,
  type RGB,
} from '../dither/core'
import { LavaLamp as Engine, type Ramps } from './engine'
import { getLavaPaused, subscribeLavaPaused } from '../motion/lava-pause'

// The dither grid is capped so a big screen costs about the same as a laptop
const MIN_CELL = 3 // CSS pixels per dither cell
const MAX_GRID_WIDTH = 420
const FPS_BRIGHT = 24
const FPS_DIM = 15
const DESKTOP_BLOBS = 8
const MOBILE_BLOBS = 6
// Behind text the lava fades so the words stay easy to read
const DIM_OPACITY = 0.35
const WARM_UP_SECONDS = 25

const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="button"]'

function mix(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ]
}

function luminance([r, g, b]: RGB): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function readRamps(): Ramps | null {
  const colors = readVars([
    '--gruvbox-bg0',
    '--gruvbox-bg1',
    '--gruvbox-red',
    '--gruvbox-orange',
    '--gruvbox-yellow',
    '--gruvbox-fg1',
  ])
  if (colors.length < 6) return null
  const [bg0, bg1, red, orange, yellow, fg1] = colors
  // The wax's brightest step is whichever of page and text colour is lighter
  const highlight = luminance(bg0) > luminance(fg1) ? bg0 : fg1
  return {
    wax: new Uint8Array([...red, ...orange, ...yellow, ...highlight]),
    liquid: new Uint8Array([...bg0, ...bg1, ...mix(bg1, orange, 0.2), ...mix(bg1, red, 0.38)]),
  }
}

// A dithered lava lamp behind the whole site. Wax heats at the bottom, rises, cools at the
// top and sinks. Moving the mouse stirs it; a click warms the wax nearby and sends a ripple.
export function LavaLamp() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pathname = usePathname()
  const isHome = pathname === '/'
  const homeRef = useRef(isHome)

  // Brightness follows the page: full in the home page's opening screen, dim behind text
  useEffect(() => {
    homeRef.current = isHome
    const canvas = canvasRef.current
    if (!canvas) return
    const update = () => {
      const fade = isHome ? smoothstep(window.scrollY / (window.innerHeight * 0.8)) : 1
      canvas.style.opacity = String(1 - (1 - DIM_OPACITY) * fade)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [isHome])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let paused = getLavaPaused()
    const mobile = window.matchMedia('(max-width: 700px)').matches
    const lamp = new Engine(mobile ? MOBILE_BLOBS : DESKTOP_BLOBS)
    let ramps = readRamps()
    let tile = getTile(getPattern())
    let image: ImageData | null = null
    let started = false
    let frame = 0
    let last = 0
    let lastDraw = 0

    const draw = (now: number) => {
      if (!image || !ramps) return
      lamp.render(image.data, tile, ramps, now)
      ctx.putImageData(image, 0, 0)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      const cell = Math.max(MIN_CELL, rect.width / MAX_GRID_WIDTH)
      lamp.resize(rect.width, rect.height, cell, !started)
      if (!started) {
        lamp.warmUp(WARM_UP_SECONDS)
        started = true
      }
      if (canvas.width !== lamp.gridW || canvas.height !== lamp.gridH || !image) {
        canvas.width = lamp.gridW
        canvas.height = lamp.gridH
        const fresh = ctx.createImageData(lamp.gridW, lamp.gridH)
        for (let i = 3; i < fresh.data.length; i += 4) fresh.data[i] = 255
        image = fresh
      }
      draw(performance.now())
    }

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      const dim = Number(canvas.style.opacity || 1) < 0.6
      const interval = 1000 / (dim ? FPS_DIM : FPS_BRIGHT)
      if (now - lastDraw < interval) return
      // After a pause (hidden tab) carry on from where the wax was, without a jump
      const dt = Math.min((now - (last || now)) / 1000, 0.1)
      last = now
      lastDraw = now
      lamp.step(dt)
      draw(now)
    }

    // While paused, draw again only when something changes
    const redraw = () => {
      if (paused) draw(performance.now())
    }

    const start = () => {
      cancelAnimationFrame(frame)
      last = 0
      lastDraw = 0
      frame = requestAnimationFrame(loop)
    }

    const stopPause = subscribeLavaPaused(() => {
      const next = getLavaPaused()
      if (next === paused) return
      paused = next
      if (paused) {
        cancelAnimationFrame(frame)
        draw(performance.now())
      } else {
        start()
      }
    })

    const onPointerMove = (e: PointerEvent) => {
      if (paused || e.pointerType !== 'mouse') return
      if (e.movementX === 0 && e.movementY === 0) return
      lamp.stir(e.clientX, e.clientY, e.movementX, e.movementY)
    }

    const onClick = (e: MouseEvent) => {
      if (paused) return
      const target = e.target as Element | null
      if (target?.closest?.(INTERACTIVE)) return
      // A click that ends a text selection should not disturb the wax
      if (window.getSelection()?.toString()) return
      lamp.poke(e.clientX, e.clientY, performance.now())
    }

    const onTheme = () => {
      // Wait a frame so the new theme's colours have been applied
      requestAnimationFrame(() => {
        ramps = readRamps()
        draw(performance.now())
      })
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    const stopTheme = onThemeChange(onTheme)
    const stopPattern = subscribePattern(() => {
      tile = getTile(getPattern())
      redraw()
    })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('click', onClick)
    if (!paused) start()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      stopTheme()
      stopPattern()
      stopPause()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('click', onClick)
    }
  }, [])

  return <canvas ref={canvasRef} className="lava-lamp" aria-hidden="true" />
}
