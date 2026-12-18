// Lava lamp simulation and dithered renderer, with no DOM so it can be tested anywhere.
//
// Wax blobs carry a temperature. The lamp's bulb heats wax that rests at the bottom; warm wax
// gets lighter and rises, cools near the top, and sinks again. Everything moves through a thick
// liquid, so speeds stay low, changes are gradual and touching blobs drag each other along.
// Blobs stretch along their motion like real wax, with a longer tail than nose, and a wavy
// pool of wax lines the bottom, so rising blobs pinch off from it and sinking ones melt back in.

export interface Ring {
  x: number
  y: number
  start: number
}

interface Blob {
  x: number
  y: number
  vx: number
  vy: number
  temp: number // 0 cold .. 1 hot
  size: number // base radius in CSS pixels
  heatRate: number
  release: number // temperature at which it lets go of the bottom
  wanderFreq: number
  phase: number
}

// Motion, in units of the lamp height (H) per second
const BUOYANCY = 0.4 // H/s² of lift per unit of temperature above neutral
const DRAG = 1.9 // 1/s: how thick the liquid is; terminal speed is BUOYANCY * dT / DRAG
const NEUTRAL_TEMP = 0.5
const COOL_RATE = 0.08
const AMBIENT_TEMP = 0.12
// Wax clings to the bottom until it is well heated and to the top until it has cooled,
// so each blob makes the whole trip instead of hovering where it turns neutral
const STICK = 0.16 // H/s²
const WANDER = 0.006 // H/s² of gentle sideways drift
const COUPLING = 0.8 // 1/s: touching blobs match each other's velocity at this rate
const REPEL = 1.2 // 1/s²: soft push apart so merged wax keeps its bulk
const WALL = 6 // 1/s²: spring keeping wax inside the glass

// Shape
const STRETCH_SPEED = 0.05 // H/s at which a blob is noticeably stretched
const MAX_STRETCH = 0.7
const POOL_HEIGHT = 0.06 // fraction of H the bottom pool reaches at rest
const FIELD_CUTOFF = 0.1 // ignore a blob where its field is weaker than this

// Light: a bulb below and a soft room light from the upper left
const BULB = norm3(0, 0.75, 0.66)
const ROOM = norm3(-0.35, -0.55, 0.76)
const ROOM_HALF = norm3(ROOM[0], ROOM[1], ROOM[2] + 1)

// Interaction
const STIR_RADIUS = 160 // CSS pixels
const STIR_STRENGTH = 0.35
const POKE_RADIUS = 220
const POKE_HEAT = 0.55
const RING_DURATION = 1600 // ms
const RING_SPEED = 0.55 // CSS pixels per ms
const RING_WIDTH = 46 // CSS pixels
const MAX_RINGS = 4

function norm3(x: number, y: number, z: number): [number, number, number] {
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}

function smoothstep(t: number): number {
  t = t < 0 ? 0 : t > 1 ? 1 : t
  return t * t * (3 - 2 * t)
}

// Deterministic pseudo-random, so the lamp starts the same way on every visit
function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return s - Math.floor(s)
}

export interface Ramps {
  wax: Uint8Array // RGB triples, cool to hot
  liquid: Uint8Array // RGB triples, dark to glowing
}

export class LavaLamp {
  width = 1 // CSS pixels
  height = 1
  scale = 3 // CSS pixels per dither cell
  gridW = 1
  gridH = 1
  time = 0
  private blobs: Blob[] = []
  private rings: Ring[] = []

  // Per-frame blob shapes, in grid cells
  private bx = new Float32Array(0)
  private by = new Float32Array(0)
  private br2 = new Float32Array(0)
  private bex = new Float32Array(0) // unit vector along motion
  private bey = new Float32Array(0)
  private bfront = new Float32Array(0) // 1 / stretch² ahead of the blob
  private bback = new Float32Array(0) // 1 / stretch² behind it
  private bside = new Float32Array(0) // squeeze across the motion
  private breach2 = new Float32Array(0)
  private active = new Int32Array(0)
  private poolCol = new Float32Array(0)

  constructor(count: number) {
    for (let i = 0; i < count; i++) {
      this.blobs.push({
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        temp: seeded(i, 3),
        size: 0.055 + seeded(i, 7) * 0.04,
        heatRate: 0.12 + seeded(i, 4) * 0.12,
        release: 0.68 + seeded(i, 8) * 0.14,
        wanderFreq: 0.05 + seeded(i, 5) * 0.08,
        phase: seeded(i, 6) * Math.PI * 2,
      })
    }
    this.bx = new Float32Array(count)
    this.by = new Float32Array(count)
    this.br2 = new Float32Array(count)
    this.bex = new Float32Array(count)
    this.bey = new Float32Array(count)
    this.bfront = new Float32Array(count)
    this.bback = new Float32Array(count)
    this.bside = new Float32Array(count)
    this.breach2 = new Float32Array(count)
    this.active = new Int32Array(count)
  }

  // Blob size follows the screen, without going tiny on a tall phone
  private unit(): number {
    return Math.max(Math.min(this.width, this.height), Math.max(this.width, this.height) * 0.6)
  }

  resize(width: number, height: number, scale: number, firstTime = false) {
    const oldW = this.width
    const oldH = this.height
    this.width = Math.max(1, width)
    this.height = Math.max(1, height)
    this.scale = scale
    this.gridW = Math.max(1, Math.ceil(this.width / scale))
    this.gridH = Math.max(1, Math.ceil(this.height / scale))
    const n = this.blobs.length
    if (firstTime) {
      // Spread the wax out: some resting in the pool, some mid-flight
      this.blobs.forEach((b, i) => {
        b.x = this.width * (0.1 + (0.8 * (i + 0.5)) / n + (seeded(i, 1) - 0.5) * 0.06)
        b.y = this.height * (0.15 + 0.85 * seeded(i, 2))
      })
    } else {
      for (const b of this.blobs) {
        b.x *= this.width / oldW
        b.y *= this.height / oldH
      }
    }
  }

  // Let the lamp run for a while so the first frame already looks mid-flow
  warmUp(seconds: number) {
    const dt = 1 / 15
    for (let t = 0; t < seconds; t += dt) this.step(dt)
  }

  step(dt: number) {
    // Small steps keep the springs stable when a frame comes late
    const steps = Math.max(1, Math.ceil(dt / (1 / 30)))
    const h = dt / steps
    for (let s = 0; s < steps; s++) this.substep(h)
  }

  private substep(dt: number) {
    this.time += dt
    const H = this.height
    const W = this.width
    const unit = this.unit()
    const blobs = this.blobs
    const n = blobs.length

    for (let i = 0; i < n; i++) {
      const b = blobs[i]
      const r = this.radius(b, unit)
      const yn = b.y / H

      // The bulb heats wax near the bottom; it cools as it rises, fastest near the top
      const atBottom = smoothstep((yn - 0.82) / 0.14)
      const atTop = smoothstep((0.3 - yn) / 0.25)
      b.temp += (b.heatRate * atBottom - COOL_RATE * (b.temp - AMBIENT_TEMP) * (0.08 + 1.9 * atTop)) * dt
      b.temp = b.temp < 0 ? 0 : b.temp > 1 ? 1 : b.temp

      let ax = WANDER * H * Math.sin(this.time * b.wanderFreq * Math.PI * 2 + b.phase)
      let ay = -BUOYANCY * H * (b.temp - NEUTRAL_TEMP)
      const onFloor = smoothstep((b.y - (H - r * 1.1)) / (r * 0.5))
      const onCeiling = smoothstep((r * 1.3 - b.y) / (r * 0.5))
      ay += STICK * H * onFloor * (1 - smoothstep((b.temp - b.release + 0.08) / 0.16))
      ay -= STICK * H * onCeiling * (1 - smoothstep((0.42 - b.temp) / 0.16))

      // Glass walls and the pool floor
      if (b.x < r * 0.8) ax += WALL * (r * 0.8 - b.x)
      if (b.x > W - r * 0.8) ax -= WALL * (b.x - (W - r * 0.8))
      if (b.y < r * 0.7) ay += WALL * (r * 0.7 - b.y)
      const floor = H - r * 0.35
      if (b.y > floor) ay -= WALL * (b.y - floor)

      // Neighbours: soft push apart when deep inside each other, shared motion when touching
      for (let j = 0; j < n; j++) {
        if (j === i) continue
        const o = blobs[j]
        const ro = this.radius(o, unit)
        const dx = b.x - o.x
        const dy = b.y - o.y
        const d = Math.hypot(dx, dy) || 0.001
        const reach = r + ro
        if (d < reach * 1.25) {
          const share = 1 - d / (reach * 1.25)
          ax += (o.vx - b.vx) * COUPLING * share
          ay += (o.vy - b.vy) * COUPLING * share
          // Touching wax also evens out its temperature, so merged blobs move as one
          b.temp += (o.temp - b.temp) * 0.04 * share * dt
        }
        if (d < reach * 0.75) {
          const push = REPEL * (reach * 0.75 - d)
          ax += (dx / d) * push
          ay += (dy / d) * push
        }
      }

      b.vx += (ax - DRAG * b.vx) * dt
      b.vy += (ay - DRAG * b.vy) * dt
    }

    for (const b of blobs) {
      b.x += b.vx * dt
      b.y += b.vy * dt
    }
  }

  private radius(b: Blob, unit: number): number {
    // Warm wax swells a little
    return unit * b.size * (0.92 + 0.16 * b.temp)
  }

  // Cursor or finger moving across the page drags nearby wax along with it
  stir(x: number, y: number, dx: number, dy: number) {
    for (const b of this.blobs) {
      const d = Math.hypot(b.x - x, b.y - y)
      if (d > STIR_RADIUS) continue
      const w = 1 - d / STIR_RADIUS
      b.vx += dx * STIR_STRENGTH * w * w
      b.vy += dy * STIR_STRENGTH * w * w
    }
  }

  // A click warms the wax nearby, so it starts to rise, and sends a ripple through the liquid
  poke(x: number, y: number, now: number) {
    this.rings = [...this.rings.slice(-(MAX_RINGS - 1)), { x, y, start: now }]
    for (const b of this.blobs) {
      const dx = b.x - x
      const dy = b.y - y
      const d = Math.hypot(dx, dy) || 1
      if (d > POKE_RADIUS) continue
      const w = 1 - d / POKE_RADIUS
      b.temp = Math.min(1, b.temp + POKE_HEAT * w)
      b.vx += (dx / d) * 40 * w
      b.vy += (dy / d) * 40 * w
    }
  }

  hasRings(now: number): boolean {
    return this.rings.some((r) => now - r.start < RING_DURATION)
  }

  render(out: Uint8ClampedArray, tile: Float32Array, ramps: Ramps, now: number) {
    const { gridW, gridH, scale } = this
    const H = this.height
    const unit = this.unit()
    const blobs = this.blobs
    const n = blobs.length
    const wax = ramps.wax
    const liquid = ramps.liquid
    const waxTop = wax.length / 3 - 1
    const liquidTop = liquid.length / 3 - 1
    if (waxTop < 1 || liquidTop < 1) return

    // Blob shapes for this frame
    for (let i = 0; i < n; i++) {
      const b = blobs[i]
      const r = this.radius(b, unit) / scale
      const speed = Math.hypot(b.vx, b.vy)
      const st = 1 + MAX_STRETCH * Math.min(1, speed / (STRETCH_SPEED * H))
      this.bx[i] = b.x / scale
      this.by[i] = b.y / scale
      this.br2[i] = r * r
      if (speed > 0.001) {
        this.bex[i] = b.vx / speed
        this.bey[i] = b.vy / speed
      } else {
        this.bex[i] = 0
        this.bey[i] = -1
      }
      // Nose a little rounder, tail drawn out
      const front = 1 + (st - 1) * 0.6
      const back = 1 + (st - 1) * 1.5
      this.bfront[i] = 1 / (front * front)
      this.bback[i] = 1 / (back * back)
      this.bside[i] = st
      const far = r * back
      this.breach2[i] = (far * far) / FIELD_CUTOFF
    }

    // Wavy pool along the bottom, its surface rolling slowly
    const poolBase = (POOL_HEIGHT * H) / scale
    const t = this.time
    const k1 = (Math.PI * 2) / (gridW * 0.55)
    const k2 = (Math.PI * 2) / (gridW * 0.23)
    if (this.poolCol.length !== gridW) this.poolCol = new Float32Array(gridW)
    for (let x = 0; x < gridW; x++) {
      this.poolCol[x] =
        poolBase * (1 + 0.16 * Math.sin(x * k1 + t * 0.21) + 0.08 * Math.sin(x * k2 - t * 0.13))
    }
    // Below this row the pool adds a field worth drawing
    const poolStart = gridH - poolBase * 1.24 * 3.5
    const active = this.active

    this.rings = this.rings.filter((rg) => now - rg.start < RING_DURATION)
    const rings = this.rings.map((rg) => {
      const age = now - rg.start
      return {
        x: rg.x / scale,
        y: rg.y / scale,
        radius: (age * RING_SPEED) / scale,
        width: RING_WIDTH / scale,
        fade: 1 - age / RING_DURATION,
      }
    })

    for (let y = 0; y < gridH; y++) {
      const tileRow = (y & 7) << 3
      const yn = y / gridH
      const bulbGlow = Math.pow(yn, 2.4) * 1.3
      // Only blobs whose reach covers this row
      let count = 0
      for (let i = 0; i < n; i++) {
        const dy = y - this.by[i]
        if (dy * dy <= this.breach2[i]) active[count++] = i
      }
      const nearPool = y >= poolStart
      for (let x = 0; x < gridW; x++) {
        let f = 0
        let gx = 0
        let gy = 0

        for (let a = 0; a < count; a++) {
          const i = active[a]
          const dx = x - this.bx[i]
          const dy = y - this.by[i]
          const dd = dx * dx + dy * dy
          if (dd > this.breach2[i]) continue
          const ex = this.bex[i]
          const ey = this.bey[i]
          const u = dx * ex + dy * ey // along the motion
          const w = dy * ex - dx * ey // across it
          const along = u > 0 ? this.bfront[i] : this.bback[i]
          const side = this.bside[i]
          const d2 = u * u * along + w * w * side + 0.35
          const v = this.br2[i] / d2
          f += v
          // Gradient of the field through the stretched distance
          const g = -v / d2
          const du = 2 * u * along
          const dw = 2 * w * side
          gx += g * (du * ex - dw * ey)
          gy += g * (du * ey + dw * ex)
        }

        // Pool: field rises toward the floor
        if (nearPool) {
          const pool = this.poolCol[x]
          const depth = gridH - y + 1
          const pv = (pool / depth) * (pool / depth)
          f += pv
          gy += (2 * pv) / depth
        }

        let ring = 0
        for (let i = 0; i < rings.length; i++) {
          const rg = rings[i]
          const dx = x - rg.x
          const dy = y - rg.y
          const dist = Math.abs(Math.sqrt(dx * dx + dy * dy) - rg.radius)
          if (dist < rg.width) {
            const v = (1 - smoothstep(dist / rg.width)) * rg.fade
            if (v > ring) ring = v
          }
        }

        const threshold = tile[tileRow | (x & 7)]
        let ramp: Uint8Array
        let level: number
        let top: number

        if (f >= 1) {
          // Wax. For a single blob 1/f is (distance / radius)², so the surface tilts
          // outward by sqrt(1/f) and faces the viewer by sqrt(1 - 1/f)
          const edge = 1 / f
          const glen = Math.sqrt(gx * gx + gy * gy) || 1
          const tilt = Math.sqrt(edge)
          const nx = (-gx / glen) * tilt
          const ny = (-gy / glen) * tilt
          const nz = Math.sqrt(1 - edge)
          const fromBulb = Math.max(0, nx * BULB[0] + ny * BULB[1] + nz * BULB[2])
          const fromRoom = Math.max(0, nx * ROOM[0] + ny * ROOM[1] + nz * ROOM[2])
          const sheen = Math.max(0, nx * ROOM_HALF[0] + ny * ROOM_HALF[1] + nz * ROOM_HALF[2])
          const spec = Math.pow(sheen, 36)
          // Wax glows warmer where it is thick and where the bulb lights it from below
          level =
            0.15 + nz * 0.7 + fromRoom * 0.6 + fromBulb * (0.4 + 0.8 * yn) + spec * 0.9 + ring * 0.6
          ramp = wax
          top = waxTop
        } else {
          // Liquid: dark, lit by the bulb from below, with a glow hugging the wax
          const halo = smoothstep((f - 0.32) / 0.68)
          level = bulbGlow + halo * 1.4 + ring * 1.3
          ramp = liquid
          top = liquidTop
        }

        if (level > top) level = top
        // Ordered dither between the two nearest steps of the ramp
        const base = level | 0
        const step = level - base > threshold ? base + 1 : base
        const ci = (step > top ? top : step) * 3
        const o = (y * gridW + x) * 4
        out[o] = ramp[ci]
        out[o + 1] = ramp[ci + 1]
        out[o + 2] = ramp[ci + 2]
      }
    }
  }

  // For tests: where the wax is and how warm
  snapshot() {
    return this.blobs.map((b) => ({ x: b.x, y: b.y, vy: b.vy, temp: b.temp }))
  }
}
