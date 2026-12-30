'use client'

import { useEffect, useRef } from 'react'
import { getPattern, getTile, prefersReducedMotion } from './dither/core'

type RGB = [number, number, number]
type Tone = { base: RGB; shade: RGB; light: RGB }

// The flat colours of the drawings, each with the tone it falls to in shadow and in light
const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB
const tone = (base: string, shade: string, light: string): Tone => ({ base: rgb(base), shade: rgb(shade), light: rgb(light) })
const TONES = [
  tone('#fff2c8', '#e3bd82', '#fff2c8'), // paper
  tone('#392f2a', '#392f2a', '#5b4538'), // ink
  tone('#b09f89', '#b09f89', '#cdbb9b'), // pencil: faint lines, and the soft edge where ink meets paper
  tone('#f28b4b', '#c14a4a', '#f4bf56'), // orange
  tone('#90b69b', '#5f8a74', '#c3d9bf'), // mint
  tone('#f4bf56', '#db8238', '#fbe3a0'), // gold
]
const PEACH = tone('#efbc8d', '#e08a55', '#fbdcae')
const GREEN = tone('#abcbba', '#7faa97', '#d3e6d2')
const YELLOW = tone('#efd08b', '#dda14e', '#fbe9b4')
const GROUNDS: Record<string, Tone> = { assistant: PEACH, pose: PEACH, study: GREEN, school: GREEN, vinyl: YELLOW, census: YELLOW }

const FPS = 15
const SHAPES = 'path, rect, circle'

// Redraws the SVG next to it in the same dither as the lava lamp and the portrait. The SVG stays
// the source, moving parts included: each frame reads where its shapes are, draws them small,
// snaps every pixel to one of the flat colours and shades it with the dither pattern.
// Without scripts the plain SVG is what shows.
export function DitheredDrawing({ visual }: { visual: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const box = canvas?.parentElement
    const svg = box?.querySelector('svg')
    const card = box?.closest('.project-card')
    const ctx = canvas?.getContext('2d', { willReadFrequently: true })
    if (!canvas || !box || !svg || !card || !ctx) return

    const tile = getTile(getPattern())
    const ground = GROUNDS[visual]
    const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>(SHAPES)).map((el) => {
      const n = (name: string) => Number(el.getAttribute(name) ?? 0)
      const path = el.tagName === 'path' ? new Path2D(el.getAttribute('d')!) : new Path2D()
      if (el.tagName === 'rect') path.roundRect(n('x'), n('y'), n('width'), n('height'), n('rx'))
      if (el.tagName === 'circle') path.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2)
      const style = getComputedStyle(el)
      // pathLength restates a line's length, and canvas has no such thing
      const unit = el.hasAttribute('pathLength') ? el.getTotalLength() / n('pathLength') : 1
      return {
        el,
        path,
        style,
        unit,
        fill: style.fill,
        stroke: style.stroke,
        width: parseFloat(style.strokeWidth),
        alpha: Number(style.opacity),
        dash: style.strokeDasharray === 'none' ? [] : style.strokeDasharray.split(/[ ,]+/).map((d) => parseFloat(d) * unit),
      }
    })

    let cols = 0
    let rows = 0
    let cell = 2

    const draw = () => {
      const home = svg.getScreenCTM()?.inverse()
      if (!cols || !home) return
      // From the SVG's own units to cells of the canvas
      const place = svg.getBoundingClientRect()
      const frame = box.getBoundingClientRect()
      const scale = place.width / 240 / cell
      const left = (place.left - frame.left) / cell
      const top = (place.top - frame.top + (place.height - (place.width * 110) / 240) / 2) / cell

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, cols, rows)
      ctx.lineJoin = 'round'
      for (const s of shapes) {
        const m = home.multiply(s.el.getScreenCTM()!)
        ctx.setTransform(scale, 0, 0, scale, left, top)
        ctx.transform(m.a, m.b, m.c, m.d, m.e, m.f)
        ctx.globalAlpha = s.alpha
        if (s.fill !== 'none') {
          ctx.fillStyle = s.fill
          ctx.fill(s.path)
        }
        if (s.stroke !== 'none' && s.width) {
          ctx.strokeStyle = s.stroke
          ctx.lineWidth = s.width
          ctx.setLineDash(s.dash)
          ctx.lineDashOffset = parseFloat(s.style.strokeDashoffset) * s.unit || 0
          ctx.stroke(s.path)
        }
      }

      const image = ctx.getImageData(0, 0, cols, rows)
      const px = image.data
      for (let y = 0; y < rows; y++) {
        const v = y / rows
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4
          const u = x / cols
          const threshold = tile[((y & 7) << 3) | (x & 7)]
          let t = ground
          // Lit from the middle, sinking into shadow at the edges and the floor
          let level = 0.75 - Math.hypot((u - 0.5) * 1.5, (v - 0.42) * 1.25) * 1.5
          if (px[i + 3] > 110) {
            let best = Infinity
            for (const candidate of TONES) {
              const [r, g, b] = candidate.base
              const d = (px[i] - r) ** 2 + (px[i + 1] - g) ** 2 + (px[i + 2] - b) ** 2
              if (d < best) {
                best = d
                t = candidate
              }
            }
            // Solid things catch the light from the upper left
            level = 0.55 - ((x - left) / (240 * scale)) * 0.55 - ((y - top) / (110 * scale)) * 0.65
          }
          const c = level > threshold ? t.light : -level > threshold ? t.shade : t.base
          px[i] = c[0]
          px[i + 1] = c[1]
          px[i + 2] = c[2]
          px[i + 3] = 255
        }
      }
      ctx.putImageData(image, 0, 0)
      box.dataset.drawn = 'true'
    }

    const resize = () => {
      const { clientWidth, clientHeight } = box
      if (!clientWidth || !clientHeight) return
      cell = clientWidth > 500 ? 3 : 2
      cols = canvas.width = Math.ceil(clientWidth / cell)
      rows = canvas.height = Math.ceil(clientHeight / cell)
      canvas.style.width = `${cols * cell}px`
      canvas.style.height = `${rows * cell}px`
      draw()
    }

    // Only runs while something in the drawing is moving
    let raf = 0
    let last = 0
    const loop = (now: number) => {
      const moving = svg.getAnimations({ subtree: true }).some((a) => a.playState === 'running')
      raf = moving ? requestAnimationFrame(loop) : 0
      if (moving && now - last < 1000 / FPS) return
      last = now
      draw()
    }
    const play = () => {
      if (!raf && !prefersReducedMotion()) raf = requestAnimationFrame(loop)
    }

    const size = new ResizeObserver(resize)
    size.observe(box)
    const inView = new MutationObserver(play)
    inView.observe(card, { attributeFilter: ['data-play'] })
    card.addEventListener('pointerenter', play)
    card.addEventListener('focusin', play)
    return () => {
      cancelAnimationFrame(raf)
      size.disconnect()
      inView.disconnect()
      card.removeEventListener('pointerenter', play)
      card.removeEventListener('focusin', play)
    }
  }, [visual])

  return <canvas ref={canvasRef} />
}
