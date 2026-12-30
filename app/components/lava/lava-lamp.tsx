'use client'

import { useEffect, useRef, type CSSProperties } from 'react'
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
import { cellFor, offerLava, type Box } from './loan'
import { getLavaPaused, subscribeLavaPaused } from '../motion/lava-pause'

const FPS_BRIGHT = 24
const FPS_DIM = 15
const DESKTOP_BLOBS = 8
const MOBILE_BLOBS = 6
// Behind text the lava fades so the words stay easy to read
const DIM_OPACITY = 0.10
// Other pages open with some of the glow behind their title, and keep it beside the text
const TITLE_OPACITY = 0.35
const MARGIN_OPACITY = 0.6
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

  // Brightness follows the page: full in the home page's opening screen, dim behind text,
  // brighter in the empty margins, and lit again from below as the footer arrives. The canvas
  // takes the brightest of them; the mask in global.css then holds each part down to its own.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const update = () => {
      const fade = smoothstep(window.scrollY / (window.innerHeight * (isHome ? 0.65 : 0.4)))
      const top = isHome ? 1 : TITLE_OPACITY
      const body = top - (top - DIM_OPACITY) * fade
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY
      const end = 1 - smoothstep(left / (window.innerHeight * 0.5))
      // The footer is wider than an article, so the margins go dark before it arrives
      const clear = smoothstep((left / window.innerHeight - 0.35) / 0.35)
      const margin = MARGIN_OPACITY * clear * (isHome ? fade : 1)
      const opacity = Math.max(body, end, margin)
      canvas.style.opacity = String(opacity)
      canvas.style.setProperty('--body', String(body / opacity))
      canvas.style.setProperty('--end', String(end / opacity))
      canvas.style.setProperty('--margin', String(margin / opacity))
    }
    update()
    // The page's height changes as pages, images and fonts arrive
    const observer = new ResizeObserver(update)
    observer.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [isHome])

  // Half the width of what the margins have to stay clear of: an article is narrower
  const column = pathname.startsWith('/blog/') ? '19rem' : '34rem'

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
    let lent = false
    let frame = 0
    let last = 0
    let lastDraw = 0

    const draw = (now: number, colours = ramps) => {
      if (!image || !colours) return
      lamp.render(image.data, tile, colours, now)
      ctx.putImageData(image, 0, 0)
    }

    const fit = (width: number, height: number, cell: number) => {
      lamp.resize(width, height, cell, !started)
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
    }

    const resize = () => {
      if (lent) return
      const rect = canvas.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return
      fit(rect.width, rect.height, cellFor(rect.width))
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
      if (paused && !lent) draw(performance.now())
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
      if (lent) return
      if (paused) {
        cancelAnimationFrame(frame)
        draw(performance.now())
      } else {
        start()
      }
    })

    const onPointerMove = (e: PointerEvent) => {
      if (paused || lent || e.pointerType !== 'mouse') return
      if (e.movementX === 0 && e.movementY === 0) return
      lamp.stir(e.clientX, e.clientY, e.movementX, e.movementY)
    }

    const onClick = (e: MouseEvent) => {
      if (paused || lent) return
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
        if (!lent) draw(performance.now())
      })
    }

    const stopOffer = offerLava(() => {
      if (!ramps) return null
      lent = true
      cancelAnimationFrame(frame)
      const place = (box: Box | null) => {
        Object.assign(canvas.style, { transform: '', width: '', height: '' })
        const cell = cellFor(document.documentElement.clientWidth)
        if (!box) {
          const rect = canvas.getBoundingClientRect()
          fit(rect.width, rect.height, cell)
          return
        }
        fit(box.w, box.h, cell)
        // Moved with a transform, so browsers don't count it as the page shifting about
        Object.assign(canvas.style, {
          transform: `translate(${box.x}px, ${box.y}px)`,
          width: `${lamp.gridW * cell}px`,
          height: `${lamp.gridH * cell}px`,
        })
      }
      return {
        siteRamps: () => ramps!,
        place,
        veil: (amount) => canvas.style.setProperty('--veil', String(amount)),
        draw(dt, now, colours) {
          lamp.step(dt)
          draw(now, colours)
        },
        giveBack() {
          if (!lent) return
          lent = false
          canvas.style.removeProperty('--veil')
          place(null)
          draw(performance.now())
          if (!paused) start()
        },
      }
    })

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
      stopOffer()
      observer.disconnect()
      stopTheme()
      stopPattern()
      stopPause()
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('click', onClick)
    }
  }, [])

  return <canvas ref={canvasRef} className="lava-lamp" style={{ '--column': column } as CSSProperties} aria-hidden="true" />
}
