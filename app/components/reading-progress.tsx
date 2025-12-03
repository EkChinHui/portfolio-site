'use client'

import { useEffect, useRef } from 'react'

export function ReadingProgress() {
  const progressRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number | null>(null)
  const currentProgress = useRef(0)
  const targetProgress = useRef(0)

  useEffect(() => {
    const lerp = (start: number, end: number, factor: number) => {
      return start + (end - start) * factor
    }

    const animate = () => {
      if (!progressRef.current) return

      // Smoothly interpolate towards target (0.1 = smooth lag, higher = faster catch-up)
      currentProgress.current = lerp(currentProgress.current, targetProgress.current, 0.1)

      progressRef.current.style.transform = `scaleX(${currentProgress.current})`

      // Stop animating when close enough to target
      if (Math.abs(targetProgress.current - currentProgress.current) > 0.0001) {
        rafRef.current = requestAnimationFrame(animate)
      } else {
        rafRef.current = null
      }
    }

    const updateProgress = () => {
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const scrollPercent = docHeight > 0 ? scrollTop / docHeight : 0
      targetProgress.current = Math.min(1, Math.max(0, scrollPercent))

      // Start animation loop if not already running
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }

    window.addEventListener('scroll', updateProgress, { passive: true })
    updateProgress()

    return () => {
      window.removeEventListener('scroll', updateProgress)
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [])

  return (
    <div
      ref={progressRef}
      className="fixed top-0 left-0 w-full h-1 z-50 origin-left"
      style={{
        backgroundColor: 'var(--gruvbox-orange)',
        transform: 'scaleX(0)',
        willChange: 'transform',
      }}
    />
  )
}
