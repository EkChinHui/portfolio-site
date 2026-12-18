'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnimatedTitle } from './animated-title'
import { DitheredBackground } from './dithered-background'
import { DitherSwitcher } from './dither/dither-switcher'

// Register ScrollTrigger once at module level
gsap.registerPlugin(ScrollTrigger)

function QuickStats() {
  const stats = [
    { value: '☕', label: 'Coffee Lover' },
    { value: '🪴', label: 'Plant Parent' },
    { value: '🎵', label: 'Vinyl Collector', href: 'https://ekchinhui.github.io/vinyl-roulette/doublechins' },
  ]

  return (
    <div className="flex gap-6 md:gap-8">
      {stats.map((stat) => {
        const content = (
          <>
            <div
              className="text-2xl md:text-3xl font-bold"
              style={{ color: 'var(--gruvbox-orange)' }}
            >
              {stat.value}
            </div>
            <div
              className="text-xs md:text-sm"
              style={{ color: 'var(--gruvbox-grey1)' }}
            >
              {stat.label}
            </div>
          </>
        )

        if (stat.href) {
          return (
            <a
              key={stat.label}
              href={stat.href}
              target="_blank"
              rel="noopener noreferrer"
              className="stat-item text-center transition-transform hover:scale-110"
            >
              {content}
            </a>
          )
        }

        return (
          <div key={stat.label} className="stat-item text-center">
            {content}
          </div>
        )
      })}
    </div>
  )
}

export function Hero() {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    const hero = heroRef.current
    const content = contentRef.current
    if (!wrapper || !hero || !content) return

    const ctx = gsap.context(() => {
      // Main hero scale animation - animate children, not trigger
      // Per ScrollTrigger docs: "Avoid animating trigger elements"
      gsap.to(hero, {
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: '+=400',
          scrub: 1.5, // Smoother scrub with slight delay
        },
        scale: 0.92,
        borderRadius: '1.5rem',
        ease: 'none',
      })

      // Parallax effect on content for depth
      gsap.to(content, {
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: '+=600',
          scrub: 1,
        },
        y: -50,
        opacity: 0.3,
        ease: 'none',
      })
    }, wrapper) // Scope context to wrapper

    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={wrapperRef}
      className="hero-wrapper mb-12 -mt-12"
      style={{
        marginLeft: 'calc(-50vw + 50%)',
        marginRight: 'calc(-50vw + 50%)',
        width: '100vw',
      }}
    >
      <div
        ref={heroRef}
        className="hero-section relative h-screen overflow-hidden"
        style={{ willChange: 'transform' }}
      >
        {/* Dithered background */}
        <DitheredBackground
          imageSrc="/hero-image.jpg"
          className="absolute inset-0 -z-10"
        />

        {/* Content overlay */}
        <div
          ref={contentRef}
          className="hero-content relative z-10 flex flex-col justify-center h-full p-6 md:p-10 lg:px-16 xl:px-32"
        >
          <h1 className="mb-1 text-4xl md:text-5xl font-bold tracking-tight hero-text">
            Ek Chin Hui
          </h1>
          <div className="hero-text">
            <AnimatedTitle />
          </div>

          <div className="mb-8">
            <QuickStats />
          </div>
        </div>

        {/* Dither controls: pick a pattern, click the background for a ripple */}
        <div className="absolute bottom-6 left-6 md:left-auto md:right-10 z-20 flex flex-col items-start md:items-end gap-1">
          <DitherSwitcher />
          <span className="font-mono text-xs hero-text" style={{ color: 'var(--gruvbox-grey2)' }}>
            move to sharpen · click to ripple
          </span>
        </div>
      </div>
    </div>
  )
}
