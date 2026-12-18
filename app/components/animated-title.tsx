'use client'

import { useEffect, useState } from 'react'
import { prefersReducedMotion } from './dither/core'

const titles = [
  'Tech Lead, AI Labs',
  'Building multi-agent assistants',
  'Leading AI engineering teams',
  'Shipping AI to production',
]

export function AnimatedTitle() {
  const [currentIndex, setCurrentIndex] = useState(0)
  // Start with the first title already typed, so it shows before scripts run
  const [displayText, setDisplayText] = useState(titles[0])
  const [isDeleting, setIsDeleting] = useState(false)
  const [still, setStill] = useState(false)

  useEffect(() => {
    setStill(prefersReducedMotion())
  }, [])

  useEffect(() => {
    if (still) return
    const currentTitle = titles[currentIndex]
    const typingSpeed = isDeleting ? 30 : 50
    const pauseTime = 2000

    if (!isDeleting && displayText === currentTitle) {
      // Pause before deleting
      const timeout = setTimeout(() => setIsDeleting(true), pauseTime)
      return () => clearTimeout(timeout)
    }

    if (isDeleting && displayText === '') {
      // Move to next title
      setIsDeleting(false)
      setCurrentIndex((prev) => (prev + 1) % titles.length)
      return
    }

    const timeout = setTimeout(() => {
      if (isDeleting) {
        setDisplayText(currentTitle.substring(0, displayText.length - 1))
      } else {
        setDisplayText(currentTitle.substring(0, displayText.length + 1))
      }
    }, typingSpeed)

    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, currentIndex, still])

  return (
    <p className="mb-6 text-xl md:text-2xl h-8" style={{ color: 'var(--gruvbox-grey2)' }}>
      {/* Screen readers hear the role once instead of every typed letter */}
      <span className="sr-only">{titles[0]}</span>
      <span aria-hidden="true">{displayText}</span>
      <span
        aria-hidden="true"
        className="inline-block w-0.5 h-6 ml-1 align-middle animate-blink"
        style={{ backgroundColor: 'var(--gruvbox-orange)' }}
      />
    </p>
  )
}
