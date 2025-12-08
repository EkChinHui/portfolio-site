'use client'

import { useRef, useLayoutEffect } from 'react'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'

interface PageTransitionProps {
  children: React.ReactNode
}

export function PageTransition({ children }: PageTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const isFirstRender = useRef(true)

  // Entrance animation on route change
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      if (isFirstRender.current) {
        // Initial page load - gentle fade in
        gsap.fromTo(
          containerRef.current,
          {
            opacity: 0,
            y: 20,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
          }
        )
        isFirstRender.current = false
      } else {
        // Route change - animate from exit state
        gsap.fromTo(
          containerRef.current,
          {
            opacity: 0,
            y: 20,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: 'power3.out',
          }
        )
      }
    })

    return () => ctx.revert()
  }, [pathname])

  return (
    <div ref={containerRef} className="page-transition-container">
      {children}
    </div>
  )
}
