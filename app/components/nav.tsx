'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { TransitionLink } from './transition-link'
import { ThemeToggle } from './theme-toggle'
import { LavaToggle } from './motion/lava-toggle'
import { prefersReducedMotion } from './dither/core'

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger)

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

  useEffect(() => {
    const nav = navRef.current
    if (!nav) return
    const reduced = prefersReducedMotion()

    const ctx = gsap.context(() => {
      // ScrollTrigger for nav shrink effect when scrolling past threshold
      ScrollTrigger.create({
        start: 50, // Start at 50px scroll
        end: 'max',
        onUpdate: (self) => {
          const isScrolled = self.scroll() > 50

          if (isScrolled) {
            gsap.to(nav, {
              paddingTop: '0.5rem',
              paddingBottom: '0.5rem',
              duration: 0.3,
              ease: 'power2.out',
              overwrite: 'auto',
            })
            nav.classList.add('nav-scrolled')
          } else {
            gsap.to(nav, {
              paddingTop: '0rem',
              paddingBottom: '0rem',
              duration: 0.3,
              ease: 'power2.out',
              overwrite: 'auto',
            })
            nav.classList.remove('nav-scrolled')
          }
        },
      })

      // Separate ScrollTrigger for hide/show based on scroll direction
      if (reduced) return
      ScrollTrigger.create({
        start: 100, // Start tracking direction after 100px
        end: 'max',
        onUpdate: (self) => {
          // direction: 1 = scrolling down, -1 = scrolling up
          if (self.direction === 1 && self.scroll() > 100) {
            // Scrolling down - partially hide navbar
            gsap.to(nav, {
              y: -10,
              opacity: 0.7,
              duration: 0.3,
              ease: 'power2.out',
              overwrite: 'auto',
            })
          } else {
            // Scrolling up - show navbar
            gsap.to(nav, {
              y: 0,
              opacity: 1,
              duration: 0.3,
              ease: 'power2.out',
              overwrite: 'auto',
            })
          }
        },
      })
    })

    return () => ctx.revert()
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
                  ariaCurrent={isActive ? 'page' : undefined}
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
          <div className="flex items-center gap-1">
            <LavaToggle />
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </aside>
  )
}
