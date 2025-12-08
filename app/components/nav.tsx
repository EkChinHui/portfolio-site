'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { TransitionLink } from './transition-link'
import { ThemeToggle } from './theme-toggle'

const navItems = {
  '/': {
    name: 'home',
  },
  '/blog': {
    name: 'blog',
  },
  '/projects': {
    name: 'projects',
  },
}

export function Navbar() {
  const pathname = usePathname()
  const navRef = useRef<HTMLElement>(null)
  const lastScrollY = useRef(0)
  const ticking = useRef(false)

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const handleScroll = () => {
      if (!ticking.current) {
        requestAnimationFrame(() => {
          const currentScrollY = window.scrollY
          const scrollThreshold = 50

          if (currentScrollY > scrollThreshold) {
            // Scrolled down - shrink and add background
            gsap.to(nav, {
              paddingTop: '0.5rem',
              paddingBottom: '0.5rem',
              duration: 0.3,
              ease: 'power2.out',
            })
            nav.classList.add('nav-scrolled')
          } else {
            // At top - restore original size
            gsap.to(nav, {
              paddingTop: '0rem',
              paddingBottom: '0rem',
              duration: 0.3,
              ease: 'power2.out',
            })
            nav.classList.remove('nav-scrolled')
          }

          // Hide/show based on scroll direction
          if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
            // Scrolling down - hide navbar
            gsap.to(nav, {
              y: -10,
              opacity: 0.7,
              duration: 0.3,
              ease: 'power2.out',
            })
          } else {
            // Scrolling up - show navbar
            gsap.to(nav, {
              y: 0,
              opacity: 1,
              duration: 0.3,
              ease: 'power2.out',
            })
          }

          lastScrollY.current = currentScrollY
          ticking.current = false
        })
        ticking.current = true
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <aside className="-ml-[8px] mb-16 tracking-tight">
      <div className="lg:sticky lg:top-20">
        <nav
          ref={navRef}
          className="nav-container flex flex-row items-center justify-between relative px-0 pb-0 fade md:overflow-auto scroll-pr-6 md:relative"
          id="nav"
        >
          <div className="flex flex-row space-x-0 pr-10">
            {Object.entries(navItems).map(([path, { name }]) => {
              const isActive = pathname === path ||
                (path !== '/' && pathname.startsWith(path))
              return (
                <TransitionLink
                  key={path}
                  href={path}
                  className={`nav-link flex align-middle relative py-1 px-2 m-1`}
                  style={{
                    color: isActive ? 'var(--gruvbox-orange)' : 'var(--gruvbox-fg0)',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  {name}
                </TransitionLink>
              )
            })}
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </aside>
  )
}
