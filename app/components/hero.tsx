'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import profile from '../images/profile.webp'
import { DitheredImage } from './dithered-image'

const intro = 'I lead the team behind an enterprise AI assistant that connects email, calendars, documents and chat. I design the system and work with clients to roll it out.'
const greeting = 'Welcome! I build AI tools at work and tinker with code and records at home. Feel free to look around, or'
const visitKey = 'portfolio-welcome-seen'

const stories = {
  work: {
    title: 'At work',
    subtitle: 'Enterprise AI Work Assistant',
    summary: 'Our assistant works across email, calendars, documents and chat. I lead the team that builds it and look after security and AI governance, too.',
  },
  vinyl: {
    title: 'After hours',
    subtitle: 'Vinyl Roulette',
    summary: 'I spent a weekend building a wheel to pick a record for me, then months turning it into a virtual turntable. I even drew the grooves.',
  },
}

type Story = keyof typeof stories

export function Hero({ art }: { art: Record<Story, ReactNode> }) {
  const [welcome, setWelcome] = useState(false)
  const [step, setStep] = useState<Story | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const story = step && stories[step]

  useEffect(() => {
    if (location.hash || window.scrollY > 0) return
    const frame = requestAnimationFrame(() => {
      try {
        if (localStorage.getItem(visitKey)) return
        localStorage.setItem(visitKey, '1')
        setWelcome(true)
      } catch {
        // Keep the regular introduction if we cannot remember the visit.
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  function show(next: Story | null) {
    setStep(next)
    requestAnimationFrame(() => {
      const title = heading.current
      if (!title) return
      title.focus({ preventScroll: true })
      if (title.getBoundingClientRect().top < 0) {
        title.closest('header')?.scrollIntoView({ block: 'start' })
      }
    })
  }

  return (
    <header className="hero" onKeyDown={event => {
      if (step && event.key === 'Escape') show(null)
    }}>
      <div className="hero-copy">
        <div key={step ?? 'intro'} className={story ? 'hero-story' : undefined}>
          <h1 ref={heading} tabIndex={-1}>{story ? story.title : 'Ek Chin Hui'}<span aria-hidden="true">.</span></h1>
          <p className="hero-role">{story ? story.subtitle : 'Tech Lead, AI Labs at Toppan Next'}</p>
          <p className="hero-summary">
            {story ? story.summary : welcome ? greeting : intro}{' '}
            {!step && (
              <button className="hero-tour" type="button" onClick={() => show('work')}>
                {welcome ? 'take a quick tour' : 'Take a quick tour'} <span aria-hidden="true">→</span>
              </button>
            )}
            {step === 'vinyl' && (
              <Link className="hero-tour" href="/blog/vinyl-roulette">
                How I built it <span aria-hidden="true">→</span>
              </Link>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {step === 'work' ? (
            <button type="button" className="btn btn-primary" onClick={() => show('vinyl')}>
              After hours <span aria-hidden="true">→</span>
            </button>
          ) : (
            <a href="#work" className="btn btn-primary explore-work" onClick={() => setStep(null)}>
              Explore my work
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"
                fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2v11m-5-5 5 5 5-5" />
              </svg>
            </a>
          )}
          {step ? (
            <button type="button" className="btn btn-ghost" onClick={() => show(step === 'work' ? null : 'work')}>
              <span aria-hidden="true">←</span> Back
            </button>
          ) : (
            <a href="mailto:ekchinhui@gmail.com" className="btn btn-ghost">Get in touch</a>
          )}
        </div>
      </div>
      <div className="portrait" key={step ?? 'portrait'}>
        {step ? art[step] : <DitheredImage src={profile} alt="Ek Chin Hui" width={280} height={280} />}
      </div>
    </header>
  )
}
