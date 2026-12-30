'use client'

import { useEffect, useRef } from 'react'

// Phones have no pointer to rest on a card, so there each project illustration comes alive
// while its card crosses the middle of the screen. Put this inside the grid of cards.
export function PlayInView() {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const grid = ref.current?.parentElement
    if (!grid || matchMedia('(hover: hover)').matches) return
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.toggleAttribute('data-play', e.isIntersecting)),
      { rootMargin: '-45% 0px' }
    )
    grid.querySelectorAll('.project-card').forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [])

  return <span ref={ref} hidden />
}
