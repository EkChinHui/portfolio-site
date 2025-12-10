'use client'

import { AnimatedTitle } from './animated-title'
import { FadeIn } from './fade-in'

function StatusBadge() {
  return (
    <div
      className="status-badge inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm"
      style={{
        backgroundColor: 'var(--gruvbox-bg1)',
        border: '1px solid var(--gruvbox-bg3)',
        color: 'var(--gruvbox-fg0)',
      }}
    >
      <span
        className="status-dot w-2 h-2 rounded-full"
        style={{ backgroundColor: 'var(--gruvbox-green)' }}
      />
      <span>Available for consulting</span>
    </div>
  )
}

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
  return (
    <div className="hero-section mb-12">
      <FadeIn>
        <h1 className="mb-1 text-4xl md:text-5xl font-bold tracking-tight">
          Ek Chin Hui
        </h1>
        <AnimatedTitle />
        <div className="mt-4 mb-6">
          <StatusBadge />
        </div>
      </FadeIn>

      <FadeIn delay={150}>
        <div className="mb-8">
          <QuickStats />
        </div>
      </FadeIn>
    </div>
  )
}
