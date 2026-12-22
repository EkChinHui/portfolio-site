'use client'

import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from './dither/core'

// Back-to-top button on every page. It appears once the first screen has scrolled away,
// so it never sits on top of the home page's opening controls.
export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const update = () => {
      setIsVisible(window.scrollY > Math.max(400, window.innerHeight * 0.9))
      // How far the footer has come up the screen, so the button can stay above it
      const footer = document.querySelector('.site-shell footer')
      const showing = footer ? window.innerHeight - footer.getBoundingClientRect().top : 0
      buttonRef.current?.style.setProperty('--footer-showing', `${Math.max(0, showing)}px`)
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
      ref={buttonRef}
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
