'use client'

import { useRef, useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { prefersReducedMotion } from './dither/core'

interface PageTransitionProps {
  children: React.ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const isFirstRender = useRef(true)

  // Entrance animation on route change. The first page is already visible when it
  // arrives, so it is left alone rather than hidden and faded back in.
  useLayoutEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const container = containerRef.current
    if (!container) return
    if (prefersReducedMotion()) {
      gsap.set(container, { opacity: 1, y: 0 })
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        container,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out', clearProps: 'transform' }
      )
    })
    return () => ctx.revert()
  }, [pathname])

  return (
    <div ref={containerRef} id="main-content" tabIndex={-1} className="page-transition-container">
      {children}
    </div>
  )
}
