'use client'

import { DITHER_PATTERNS, setPattern, usePattern } from './core'

export function DitherSwitcher({ className = '' }: { className?: string }) {
  const pattern = usePattern()

  return (
    <div
      role="group"
      aria-label="Dither pattern"
      className={`dither-switcher inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs ${className}`}
    >
      <span className="pr-1" style={{ color: 'var(--gruvbox-grey1)' }}>
        dither:
      </span>
      {DITHER_PATTERNS.map((p) => {
        const active = p.id === pattern
        return (
          <button
            key={p.id}
            type="button"
            aria-pressed={active}
            onClick={() => setPattern(p.id)}
            className="rounded px-1.5 py-0.5 transition-colors"
            style={{
              color: active ? 'var(--gruvbox-bg0)' : 'var(--gruvbox-fg0)',
              backgroundColor: active ? 'var(--gruvbox-orange)' : 'transparent',
            }}
          >
            {p.label}
          </button>
        )
      })}
    </div>
  )
}
