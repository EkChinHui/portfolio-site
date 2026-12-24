'use client'

import { useEffect, useRef, useState } from 'react'
import { CoffeeCup, PottedPlant, Record } from '../secret'
import { ParticleTitle } from './particle-title'
import styles from './welcome.module.css'

const seenKey = 'portfolio-intro-seen'
const scenes = [
  {
    title: 'Welcome.',
    caption: 'Feel free to look around.',
    icon: <CoffeeCup />,
  },
  {
    title: 'I’m Chin Hui.',
    caption: 'At Toppan Next, I lead the team building an AI assistant that connects your inbox, calendar and documents.',
    icon: (
      <svg viewBox="0 0 16 16" fill="currentColor">
        <path fill="#ff9b50" d="M1 2h14v10H8l-4 3v-3H1z" />
        <path fill="#241912" d="M4 6h2v2H4zm3 0h2v2H7zm3 0h2v2h-2z" />
      </svg>
    ),
  },
  {
    title: 'I collect vinyl.',
    caption: 'Some days I can’t pick a record, so I built a virtual turntable that chooses one for me.',
    icon: <Record />,
  },
  {
    title: 'Come on in.',
    caption: 'You’ll find my projects, a few stories and some hidden corners. Keep an eye out for the coffee cups.',
    icon: <PottedPlant />,
  },
]

function rememberVisit() {
  try {
    localStorage.setItem(seenKey, '1')
  } catch {
    // The intro still works when browser storage is disabled.
  }
}

export function Welcome() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [step, setStep] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    if (location.hash || window.scrollY > 0) return
    try {
      if (localStorage.getItem(seenKey)) return
    } catch {
      // Leave the portfolio accessible if we cannot remember the choice.
      return
    }
    const frame = requestAnimationFrame(() => setStep(0))
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (step === null) {
      el.close()
      return
    }
    if (!el.open) {
      el.showModal()
      el.focus({ preventScroll: true })
    }
    if (!step || paused || reduced) return
    const timer = window.setTimeout(() => {
      setStep(step === scenes.length - 1 ? null : step + 1)
    }, step === 1 ? 6500 : 5500)
    return () => clearTimeout(timer)
  }, [step, paused, reduced])

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  function goTo(next: number) {
    rememberVisit()
    setStep(next >= scenes.length ? null : Math.max(0, next))
  }

  return (
    <>
      <button type="button" className={styles.replay} onClick={() => {
        setPaused(false)
        setStep(0)
      }}>
        <span aria-hidden="true">▷</span> Replay intro
      </button>
      <dialog
        ref={dialog}
        className={styles.intro}
        aria-describedby="welcome-caption"
        aria-label="Portfolio introduction"
        onCancel={() => goTo(scenes.length)}
        onKeyDown={event => {
          if (step === null) return
          if (event.key === 'ArrowRight') goTo(step + 1)
          if (event.key === 'ArrowLeft' && step > 1) goTo(step - 1)
        }}
      >
        {step !== null && (
          <div className={styles.stage} data-still={reduced || paused}>
            <div className={styles.brand}><span aria-hidden="true">✳</span> Ek Chin Hui</div>
            <div className={styles.story} aria-live="polite" aria-atomic="true">
              <div className={styles.symbol} aria-hidden="true">
                {scenes[step].icon}
              </div>
              <ParticleTitle title={scenes[step].title} still={reduced || paused} />
              <p id="welcome-caption" key={step}>{scenes[step].caption}</p>
            </div>
            <div className={styles.controls}>
              <button type="button" className={styles.primary} onClick={() => goTo(step + 1)}>
                {step === 0 ? 'Play intro' : step === scenes.length - 1 ? 'Enter site' : 'Next'}
                <span aria-hidden="true">→</span>
              </button>
              {step > 0 && !reduced && (
                <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Resume' : 'Pause'}</button>
              )}
              <button type="button" onClick={() => goTo(scenes.length)}>
                {step ? 'Skip intro' : 'Explore on my own'}
              </button>
            </div>
            <div className={styles.progress} aria-hidden="true">
              {step === 0 ? 'EKCHINHUI.COM' : scenes.slice(1).map(({ title }, i) =>
                <span key={title} data-active={i < step} />
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
