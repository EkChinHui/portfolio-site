'use client'

import { useEffect, useState } from 'react'
import { prefersReducedMotion } from './dither/core'

// Back-to-top button on every page. It comes out when someone heads back up, or reaches the
// end, where the footer leaves room for it. While they read on it stays out of the way.
export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    let last = window.scrollY
    let headingUp = false
    const update = () => {
      const y = window.scrollY
      if (Math.abs(y - last) > 4) {
        headingUp = y < last
        last = y
      }
      const atEnd = document.documentElement.scrollHeight - window.innerHeight - y < 40
      setIsVisible(y > Math.max(400, window.innerHeight * 0.9) && (headingUp || atEnd))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
    // Send keyboard focus back to the top too
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className="scroll-top-btn"
      data-visible={isVisible}
      aria-label="Back to top"
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M18 15l-6-6-6 6" />
      </svg>
    </button>
  )
}
