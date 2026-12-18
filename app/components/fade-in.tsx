import type { CSSProperties, ReactNode } from 'react'

interface FadeInProps {
  children: ReactNode
  delay?: number
  className?: string
}

// Fades content in with CSS alone, so it shows as soon as the page paints instead of
// waiting for scripts. Where the browser supports it, the fade follows scrolling.
export function FadeIn({ children, delay = 0, className = '' }: FadeInProps) {
  return (
    <div
      className={`reveal ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}
