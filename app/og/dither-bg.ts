import { deflateSync } from 'node:zlib'

// Builds the background for share images: lava blobs drawn with the same
// 8x8 bayer dither as the site, in the dark Gruvbox palette, as a PNG.

const BAYER_8X8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
]

// Palette: page background, a darker wax shadow, and two wax tones
const PALETTE: [number, number, number][] = [
  [0x28, 0x28, 0x28], // bg0
  [0x45, 0x34, 0x2a], // wax shadow
  [0xc3, 0x5e, 0x0a], // deep orange
  [0xe7, 0x8a, 0x4e], // orange
]

// Blob centres and radii in grid cells, placed to the right so text stays clear
const BLOBS = [
  { x: 168, y: 22, r: 20 },
  { x: 150, y: 58, r: 26 },
  { x: 186, y: 86, r: 18 },
  { x: 120, y: 98, r: 12 },
  { x: 196, y: 40, r: 10 },
]

const crcTable = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length)
  const view = new DataView(out.buffer)
  view.setUint32(0, data.length)
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i)
  out.set(data, 8)
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)))
  return out
}

export function ditherBackgroundPng(width = 1200, height = 630, cell = 6): Uint8Array {
  const cols = Math.ceil(width / cell)
  const rows = Math.ceil(height / cell)

  // Palette index per grid cell
  const grid = new Uint8Array(cols * rows)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      let field = 0
      for (const b of BLOBS) {
        const dx = x - b.x
        const dy = (y - b.y) * 1.15
        field += (b.r * b.r) / (dx * dx + dy * dy + 1)
      }
      const t = (BAYER_8X8[y % 8][x % 8] + 0.5) / 64
      let idx = 0
      if (field > 1.6) idx = (field - 1.6) / 3 > t ? 3 : 2
      else if (field > 0.9) idx = (field - 0.9) / 0.7 > t ? 2 : 1
      else if (field > 0.45) idx = (field - 0.45) / 0.45 > t ? 1 : 0
      grid[y * cols + x] = idx
    }
  }

  // Raw scanlines, 8-bit palette, filter byte 0 per row
  const raw = new Uint8Array(height * (width + 1))
  for (let py = 0; py < height; py++) {
    const row = Math.floor(py / cell)
    const off = py * (width + 1)
    raw[off] = 0
    for (let px = 0; px < width; px++) {
      raw[off + 1 + px] = grid[row * cols + Math.floor(px / cell)]
    }
  }

  const ihdr = new Uint8Array(13)
  const iv = new DataView(ihdr.buffer)
  iv.setUint32(0, width)
  iv.setUint32(4, height)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 3 // palette
  const plte = new Uint8Array(PALETTE.flat())
  const idat = deflateSync(raw, { level: 9 })

  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('PLTE', plte),
    chunk('IDAT', new Uint8Array(idat)),
    chunk('IEND', new Uint8Array(0)),
  ]
  const total = parts.reduce((n, p) => n + p.length, 0)
  const png = new Uint8Array(total)
  let o = 0
  for (const p of parts) {
    png.set(p, o)
    o += p.length
  }
  return png
}
