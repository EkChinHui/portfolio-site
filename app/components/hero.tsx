import profile from '../images/profile.webp'
import { DitheredImage } from './dithered-image'

export function Hero() {
  return (
    <header className="hero">
      <div className="hero-copy">
        <h1>Ek Chin Hui<span aria-hidden="true">.</span></h1>
        <p className="hero-role">Tech Lead, AI Labs at Toppan Next</p>
        <p className="hero-summary">
          I lead the team behind an enterprise AI assistant that connects email,
          calendars, documents and chat. I design the system and work with
          clients to roll it out.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href="#work" className="btn btn-primary explore-work">
            Explore my work
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"
              fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2v11m-5-5 5 5 5-5" />
            </svg>
          </a>
          <a href="mailto:ekchinhui@gmail.com" className="btn btn-ghost">Get in touch</a>
        </div>
      </div>
      <div className="portrait">
        <DitheredImage src={profile} alt="Ek Chin Hui" width={280} height={280} />
      </div>
    </header>
  )
}
