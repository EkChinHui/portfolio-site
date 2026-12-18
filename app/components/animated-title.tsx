'use client'

import { useEffect, useState } from 'react'

const titles = [
  'Tech Lead, AI Labs',
  'Building multi-agent assistants',
  'Leading AI engineering teams',
  'Shipping AI to production',
]

export function AnimatedTitle() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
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
  }, [displayText, isDeleting, currentIndex])

  return (
    <p className="mb-6 text-xl md:text-2xl h-8" style={{ color: 'var(--gruvbox-grey2)' }}>
      {displayText}
      <span
        className="inline-block w-0.5 h-6 ml-1 align-middle animate-blink"
        style={{ backgroundColor: 'var(--gruvbox-orange)' }}
      />
    </p>
  )
}
