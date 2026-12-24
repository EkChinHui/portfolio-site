import { getTile, hexToRgb, type RGB } from '../dither/core'
import { cellFor, type Box } from '../lava/loan'

// The dark room of the first-visit intro, dithered on the same grid as the site's lava: a
// wall with the greeting on it, a table and a lava lamp. The lamp's glass is left clear, so
// the real lava shows through it from behind.

const ramp = (...steps: string[]) => steps.map(hexToRgb)
const WALL = ramp('#15100d', '#241812', '#3b2418', '#5c3620', '#86502a', '#b57038')
const INK = ramp('#1a1310', '#4a2e1e', '#96602f', '#d8a657', '#f2d9a0', '#fbf1c7')
const METAL = ramp('#1c1411', '#4d2a14', '#994106', '#cf6d2b', '#efb676', '#fbe9c0')
const WOOD = ramp('#120d0b', '#1f1410', '#382116', '#59341d', '#7f4a26', '#a86434')

const tile = getTile('bayer')
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Half the width of the glass, from its top (0) to its bottom (1)
function glassWidth(v: number): number {
  return v < 0.76
    ? 0.44 + 0.56 * Math.sin((v / 0.76) * Math.PI * 0.5) ** 1.25
    : 1 - 0.22 * ((v - 0.76) / 0.24) ** 2
}

// Half the width of the lamp's foot, from the glass (0) to the table (1)
function footWidth(u: number): number {
  if (u < 0.1) return 0.88
  if (u < 0.42) return lerp(0.82, 0.5, (u - 0.1) / 0.32)
  return lerp(0.5, 1.02, ((u - 0.42) / 0.58) ** 1.3)
}

export class LampRoom {
  // Where things are, in CSS pixels
  glass: Box = { x: 0, y: 0, w: 1, h: 1 }
  focus = { x: 0, y: 0 } // the widest part of the glass, where the dive goes
  zoom = 1 // how far in the dive goes for the glass to fill the screen
  cord = { x: 0, length: 0 }
  say = { x: 0, y: 0, width: 0 }

  private ctx: CanvasRenderingContext2D
  private image!: ImageData
  private word!: Uint8ClampedArray
  // The lamp, in dither cells
  private middle = 0
  private half = 0
  private glassTop = 0
  private glassHeight = 0
  private cap = 0
  private foot = 0
  private table = 0

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!
  }

  // `height` is what is visible; `fullHeight` also covers what a phone's address bar hides
  measure(width: number, height: number, fullHeight: number) {
    const phone = width <= 700
    const cell = cellFor(width)
    const gridW = Math.ceil(width / cell)
    const gridH = Math.ceil(fullHeight / cell)
    const lampHeight = Math.min(height * (phone ? 0.5 : 0.64), 760) / cell
    this.table = Math.round((height * (phone ? 0.88 : 0.87)) / cell)
    this.glassHeight = Math.round(lampHeight * 0.62)
    this.foot = Math.round(lampHeight * 0.26)
    this.cap = Math.round(lampHeight * 0.12)
    this.half = this.glassHeight * 0.27
    this.middle = Math.round((width * (phone ? 0.42 : 0.745)) / cell)
    this.glassTop = this.table - this.foot - this.glassHeight

    this.canvas.width = gridW
    this.canvas.height = gridH
    this.canvas.style.width = `${gridW * cell}px`
    this.canvas.style.height = `${gridH * cell}px`
    this.image = this.ctx.createImageData(gridW, gridH)

    const left = width * (phone ? 0.05 : 0.06)
    const wordY = height * (phone ? 0.13 : 0.41)
    const size = this.write('Welcome', left / cell, wordY / cell, (width * (phone ? 0.76 : 0.5)) / cell, (height * 0.4) / cell) * cell

    this.glass = {
      x: (this.middle - this.half) * cell,
      y: this.glassTop * cell,
      w: this.half * 2 * cell,
      h: this.glassHeight * cell,
    }
    this.focus = { x: (this.middle + 0.5) * cell, y: (this.glassTop + this.glassHeight * 0.6) * cell }
    // The lamp stands right of centre, so the left edge is the last to be covered
    this.zoom = Math.max(15, this.focus.x / (this.half * cell * 0.84))
    this.cord = { x: width * (phone ? 0.91 : 0.6), length: height * 0.5 }
    const sayX = left + size * 0.04
    this.say = { x: sayX, y: wordY + size * 0.62, width: this.cord.x - sayX - 24 }
  }

  // The greeting as a mask for the wall, as big as fits. Returns its font size in cells.
  private write(text: string, x: number, y: number, width: number, height: number): number {
    const c = document.createElement('canvas')
    c.width = this.canvas.width
    c.height = this.canvas.height
    const g = c.getContext('2d', { willReadFrequently: true })!
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-geist-sans').trim() || 'sans-serif'
    const setFont = (size: number) => {
      g.font = `800 ${size}px ${family}`
      if ('letterSpacing' in g) g.letterSpacing = `${-0.045 * size}px`
    }
    setFont(100)
    const size = Math.min(height, (100 * width) / g.measureText(text).width)
    setFont(size)
    g.fillText(text, x, y + size * 0.35)
    this.word = g.getImageData(0, 0, c.width, c.height).data
    return size
  }

  // Draws the room for a light level of 0 to 1. `clear` fades the shine on the glass, so
  // nothing hangs in front of the view on the way in.
  paint(light: number, clear = 0) {
    const { middle, half, glassTop, glassHeight, cap, foot, table, word } = this
    const { width, height, data } = this.image
    const reach = Math.max(width, height) * 0.62
    const glowY = glassTop + glassHeight * 0.55

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const o = (y * width + x) * 4
        const dx = x - middle
        const side = Math.abs(dx)
        const far = Math.hypot(dx, (y - glowY) * 1.05) / reach
        let colours: RGB[] = WALL
        let level = 0.35 + light * 3.9 * Math.max(0, 1 - far) ** 1.7
        let alpha = 255

        if (y >= table) {
          // The lamp's light pools on the table around its foot
          const down = y - table
          const pool = Math.max(0, 1 - Math.hypot(dx / (half * 5), (down / (height - table)) * 0.9))
          colours = WOOD
          level = 0.7 + light * (1 + 3 * pool)
          if (down === 0) level += 0.8 * (0.3 + light)
          if (down % 9 === 8) level -= 0.6
          if (Math.hypot(dx / (half * 1.3), (down - 2) / 5) < 1) level *= 0.45
        } else if (word[o + 3] > 127) {
          colours = INK
          level = 0.15 + light * (5.5 - far * 1.7)
        }

        const v = (y - glassTop) / glassHeight
        if (v >= 0 && v < 1) {
          const w = half * glassWidth(v)
          if (side <= w) {
            alpha = 0
            // Rim, and a streak of reflection down the left
            const streak = dx < -w * 0.62 && dx > -w * 0.76 && v > 0.12 && v < 0.7
            if (streak || side > w - 1) {
              colours = INK
              level = 1.2 + light * 3.6
              alpha = (streak ? 90 : 170) * (1 - clear)
            }
          }
        } else {
          let w = 0
          let tone = 0
          if (v < 0 && y >= glassTop - cap) {
            const u = (glassTop - y) / cap
            w = half * lerp(0.5, 0.32, u)
            tone = 0.8 - u * 0.5
          } else if (v >= 1 && y < table) {
            const u = (y - glassTop - glassHeight) / foot
            w = half * footWidth(u)
            tone = 0.9 - u * 0.5
          }
          if (w > 0 && side <= w) {
            const n = dx / w
            const shine = Math.exp(-(((n + 0.38) / 0.2) ** 2))
            colours = METAL
            level =
              0.35 + (1 - n * n) * 0.35 + shine * 0.5 +
              light * (1 + tone * 1.6 + shine * 1.3 - Math.max(0, n) * 1.1)
          }
        }

        // Ordered dither between the two nearest steps
        const top = colours.length - 1
        level = level < 0 ? 0 : level > top ? top : level
        const base = level | 0
        const [r, g, b] = colours[level - base > tile[((y & 7) << 3) | (x & 7)] ? base + 1 : base]
        data[o] = r
        data[o + 1] = g
        data[o + 2] = b
        data[o + 3] = alpha
      }
    }
    this.ctx.putImageData(this.image, 0, 0)
  }
}
