import type { Ramps } from './engine'

// The first-visit intro borrows the site's lava lamp: it puts the glass where it likes,
// picks the colours and draws every frame, then gives the lamp back with the wax still moving.

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface LavaLoan {
  // The site's own colours, for the current theme
  siteRamps(): Ramps
  // Put the glass at a box on the screen, in CSS pixels, or back over the whole page.
  // The wax scales along with it.
  place(box: Box | null): void
  // How much of the site's fade behind text to apply: 0 shows all of the lava, 1 is the usual
  veil(amount: number): void
  draw(dt: number, now: number, ramps: Ramps): void
  giveBack(): void
}

type Offer = () => LavaLoan | null

let lend: Offer | null = null

export function offerLava(offer: Offer): () => void {
  lend = offer
  return () => {
    if (lend === offer) lend = null
  }
}

export function borrowLava(): LavaLoan | null {
  return lend ? lend() : null
}

// The dither grid is capped so a big screen costs about the same as a laptop
const MIN_CELL = 3 // CSS pixels per dither cell
const MAX_GRID_WIDTH = 420

export function cellFor(width: number): number {
  return Math.max(MIN_CELL, width / MAX_GRID_WIDTH)
}
