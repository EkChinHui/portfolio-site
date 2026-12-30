'use client'

import { useEffect, useRef } from 'react'
import { smoothstep } from '../dither/core'
import type { Ramps } from '../lava/engine'
import { borrowLava } from '../lava/loan'
import { SEEN_KEY } from './gate'
import { LampRoom } from './lamp-room'

// A dark room, a lava lamp and a cord. Pulling it lights the greeting on the wall, then the
// view dives into the glass, and the wax in there turns out to be the site's own background.

// Seconds. All but AUTO count from the pull.
const AUTO = 5 // the cord pulls itself if nobody does
const LIT = 0.35 // the light catches
const DIVE = 3.6 // the greeting has been read, in we go
const DIVE_FOR = 1.7
const ARRIVE = DIVE + DIVE_FOR * 0.6 // the page starts to come in, as the glass fills the screen
const END = DIVE + DIVE_FOR + 1
const PULL = 55 // CSS pixels of drag, or of trying to scroll, that count as a pull

// Dark mode's own liquid is too dark to light a room, so there the lamp starts out amber
const AMBER: Ramps = {
  wax: new Uint8Array([193, 74, 74, 224, 112, 47, 235, 160, 60, 255, 240, 192]),
  liquid: new Uint8Array([107, 47, 23, 163, 77, 29, 217, 127, 51, 246, 189, 98]),
}
const NIGHT = [23, 17, 14]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function easeInOut(t: number): number {
  t = Math.max(0, Math.min(1, t))
  return t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2
}

// `t` is how far each of red, green and blue has got
function mix(a: Ramps, b: Ramps, t: number[]): Ramps {
  const blend = (p: Uint8Array, q: Uint8Array) => p.map((v, i) => v + (q[i] - v) * t[i % 3])
  return { wax: blend(a.wax, b.wax), liquid: blend(a.liquid, b.liquid) }
}

// The wax while the lamp is off: just enough to make out
function unlit({ wax }: Ramps): Ramps {
  return {
    wax: wax.map((v, i) => v * 0.2 + NIGHT[i % 3] * 1.3),
    liquid: AMBER.liquid.map((v, i) => v * 0.1 + NIGHT[i % 3] * 0.95),
  }
}

// Two flickers, then the light settles
function lightAt(t: number): number {
  if (t < 0) return 0
  if (t < 0.07) return 0.55
  if (t < 0.15) return 0.08
  if (t < 0.22) return 0.7
  if (t < 0.28) return 0.25
  return lerp(1, 0.35, Math.max(0, 1 - (t - 0.28) / 0.7) ** 3)
}

export function LampIntro({ onDone }: { onDone: () => void }) {
  const introRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sayRef = useRef<HTMLParagraphElement>(null)
  const cordRef = useRef<HTMLButtonElement>(null)
  const hintRef = useRef<HTMLParagraphElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const html = document.documentElement
    const intro = introRef.current!
    const scene = sceneRef.current!
    const say = sayRef.current!
    const cord = cordRef.current!
    const hint = hintRef.current!
    const skip = skipRef.current!
    const lava = borrowLava()
    if (!lava) {
      delete html.dataset.intro
      onDone()
      return
    }

    html.dataset.intro = 'room'
    window.scrollTo({ top: 0, behavior: 'instant' })

    const room = new LampRoom(canvasRef.current!)
    let time = 0
    let last = 0
    let raf = 0
    let pulledAt = Infinity
    let painted = -1
    let landed = false

    let site: Ramps | null = null
    let lit = AMBER
    let off = AMBER
    // The theme can still settle, or change, while the room is up
    const readColours = () => {
      if (lava.siteRamps() === site) return
      site = lava.siteRamps()
      lit = site.liquid[0] > 128 ? site : AMBER
      off = unlit(lit)
    }

    const measure = () => {
      if (landed) {
        lava.place(null)
        return
      }
      room.measure(html.clientWidth, window.innerHeight, intro.clientHeight)
      scene.style.transformOrigin = `${room.focus.x}px ${room.focus.y}px`
      Object.assign(say.style, {
        left: `${room.say.x}px`,
        top: `${room.say.y}px`,
        maxWidth: `${room.say.width}px`,
      })
      cord.style.left = `${room.cord.x}px`
      hint.style.left = `${Math.min(room.cord.x, html.clientWidth - 78)}px`
      painted = -1
      lava.place(room.glass)
    }

    const pull = () => {
      pulledAt = Math.min(pulledAt, time)
    }
    // Skipping never cuts: it jumps to the dive
    const skipAhead = () => {
      pulledAt = Math.min(pulledAt, time - DIVE)
    }

    // The hand on the cord. A drag anywhere in the room moves it.
    let grabbedAt: number | null = null
    let drag = 0
    let scrolled = 0
    const onDown = (e: PointerEvent) => {
      grabbedAt = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      if (grabbedAt === null || pulledAt < Infinity) return
      drag = Math.max(0, Math.min(90, e.clientY - grabbedAt))
      if (Math.abs(e.clientY - grabbedAt) > PULL) pull()
    }
    const onUp = () => {
      grabbedAt = null
      if (pulledAt === Infinity) drag = 0
    }
    // Trying to scroll means someone wants to get going, so that pulls the cord too
    const onWheel = (e: WheelEvent) => {
      scrolled += Math.abs(e.deltaY)
      if (scrolled > PULL) pull()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') skipAhead()
      else if (e.target === document.body && ['Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) pull()
    }

    const dive = (z: number) => {
      const s = Math.exp(z * Math.log(room.zoom))
      const { glass, focus } = room
      scene.style.transform = `scale(${s})`
      if (z < 0.6) room.paint(1, smoothstep(z / 0.45))
      // The glass outgrows the screen, and its lava stops at the edges the site's own has
      const x = Math.max(0, focus.x + (glass.x - focus.x) * s)
      const y = Math.max(0, focus.y + (glass.y - focus.y) * s)
      const right = Math.min(html.clientWidth, focus.x + (glass.x + glass.w - focus.x) * s)
      const bottom = Math.min(intro.clientHeight, focus.y + (glass.y + glass.h - focus.y) * s)
      if (z < 1) {
        lava.place({ x, y, w: right - x, h: bottom - y })
      } else if (!landed) {
        landed = true
        scene.hidden = true
        lava.place(null)
      }
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (!last) {
        try {
          window.localStorage.setItem(SEEN_KEY, 'true')
        } catch {
          // Storage can be full or switched off
        }
      }
      // In a hidden tab time stands still, so the intro waits to be seen
      const dt = Math.min((now - (last || now)) / 1000, 0.1)
      last = now
      time += dt
      if (time > AUTO) pull()
      const t = pulledAt < Infinity ? time - pulledAt : -1

      // The cord sways, twitches to be noticed, follows the hand and springs back
      let reach = drag
      if (t < 0 && time > 1.4) reach += Math.max(0, Math.sin((time - 1.4) * 2.6)) ** 8 * 12
      if (t >= 0) reach = t < 0.18 ? lerp(drag, 74, smoothstep(t / 0.18)) : 74 * Math.exp((0.18 - t) * 5) * Math.cos((t - 0.18) * 16)
      cord.style.height = `${room.cord.length + reach}px`
      cord.style.transform = `rotate(${Math.sin(time * 1.1) * 1.3}deg)`
      hint.style.transform = `translateY(${room.cord.length + reach + 14}px)`
      hint.dataset.on = String(t < 0 && time > 0.6)
      say.dataset.on = String(t > LIT + 0.75 && t < DIVE + 0.05)

      readColours()
      const light = lightAt(t - LIT)
      const z = easeInOut((t - DIVE) / DIVE_FOR)
      if (z === 0 && light !== painted) {
        painted = light
        room.paint(light)
      }
      if (z > 0) dive(z)
      if (t > ARRIVE && html.dataset.intro === 'room') {
        html.dataset.intro = 'arrive'
        // Keyboard users carry on from the top of the page
        if (intro.contains(document.activeElement)) {
          document.getElementById('main-content')?.focus({ preventScroll: true })
        }
        skip.hidden = true
      }
      lava.veil(smoothstep(t - DIVE - DIVE_FOR * 0.65))
      // A bulb warms up red first, then turns into the site's colours on the way in
      const turned = smoothstep(z * 1.3 - 0.2)
      lava.draw(dt, now, z > 0
        ? mix(lit, site!, [turned, turned, turned])
        : mix(off, lit, [light ** 0.7, light, light ** 1.8]))
      if (t > END) onDone()
    }

    measure()
    raf = requestAnimationFrame(frame)
    scene.addEventListener('click', pull)
    skip.addEventListener('click', skipAhead)
    intro.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', measure)
      scene.removeEventListener('click', pull)
      skip.removeEventListener('click', skipAhead)
      intro.removeEventListener('pointerdown', onDown)
      delete html.dataset.intro
      lava.giveBack()
    }
  }, [onDone])

  return (
    <div ref={introRef} className="intro" role="region" aria-label="Welcome">
      <div ref={sceneRef} className="intro-scene">
        <canvas ref={canvasRef} aria-hidden="true" />
        <p className="sr-only">Welcome</p>
        <p ref={sayRef} className="intro-say">
          <span>I&apos;m Chin Hui.</span> <span>Feel free to look around.</span>
        </p>
        <button ref={cordRef} type="button" className="intro-cord" aria-label="Pull the cord to switch on the lamp" />
        <p ref={hintRef} className="intro-hint" aria-hidden="true">Pull the cord</p>
      </div>
      <button ref={skipRef} type="button" className="intro-skip">Skip</button>
    </div>
  )
}
