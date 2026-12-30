import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page not found' }

// The zero in the middle of 404: a lava lamp in the same pixels as the hobby icons.
// Its wax takes turns between two frames, like the steam on the coffee cup.
function PixelLamp() {
  return (
    <svg viewBox="4 0 12 24">
      <path fill="currentColor" d="M8 0h4v2h1v2H7V2h1zM6 17h8v1h-1v1h1v1h1v2h1v2H4v-2h1v-2h1v-1h1v-1H6z" />
      <path fill="var(--gruvbox-bg5)" d="M7 4h6v2h1v4h1v6h-1v1H6v-1H5v-6h1V6h1z" />
      <path fill="var(--gruvbox-orange)" d="M5 14h2v-1h5v1h3v2h-1v1H6v-1H5z" />
      <path className="stir-a" fill="var(--gruvbox-orange)" d="M9 5h2v1h1v3h-1v1H9V9H8V6h1zm2 6h2v1h-2z" />
      <path className="stir-b" fill="var(--gruvbox-orange)" d="M9 6h2v1h1v3h-1v1H9v-1H8V7h1zm1 6h2v1h-2z" />
    </svg>
  )
}

export default function NotFound() {
  return (
    <section className="lost">
      <div className="lost-number" aria-hidden="true">4<PixelLamp />4</div>
      <h1>There’s nothing here but the lamp.</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Go home</Link>
        <Link href="/projects" className="btn btn-ghost">See projects</Link>
        <Link href="/blog" className="btn btn-ghost">Read the blog</Link>
      </div>
    </section>
  )
}
