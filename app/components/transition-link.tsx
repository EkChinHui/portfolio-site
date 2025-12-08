'use client'

import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
import { useCallback, MouseEvent, useRef } from 'react'
import gsap from 'gsap'

interface TransitionLinkProps {
  href: string
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  title?: string
}

export function TransitionLink({ href, children, className, style, title }: TransitionLinkProps) {
  const router = useRouter()
  const pathname = usePathname()
  const isAnimating = useRef(false)

  const handleClick = useCallback((e: MouseEvent<HTMLAnchorElement>) => {
    // Allow cmd/ctrl click to open in new tab
    if (e.metaKey || e.ctrlKey) return

    // Only handle internal links
    if (href.startsWith('http') || href.startsWith('mailto:')) return

    e.preventDefault()

    // Skip animation if already on the same page
    if (pathname === href) return

    if (isAnimating.current) return
    isAnimating.current = true

    // Find the page transition container and animate it
    const container = document.querySelector('.page-transition-container')
    if (container) {
      gsap.to(container, {
        opacity: 0,
        y: -12,
        duration: 0.3,
        ease: 'power2.in',
        onComplete: () => {
          router.push(href)
          isAnimating.current = false
        }
      })
    } else {
      // Fallback if container not found
      router.push(href)
      isAnimating.current = false
    }
  }, [href, router, pathname])

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={className}
      style={style}
      title={title}
    >
      {children}
    </Link>
  )
}
