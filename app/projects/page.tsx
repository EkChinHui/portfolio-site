'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { DitherBand } from 'app/components/dither/dither-band'

// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger)

type Project = {
  title: string
  description: string
  tags: string[]
  highlight?: string
  links?: { type: 'github' | 'demo' | 'youtube' | 'article'; url: string }[]
}

const projects: Project[] = [
  {
    title: 'Enterprise AI Work Assistant',
    description:
      'A multi-agent AI assistant that works across email, calendar, documents and chat. As tech lead, I own its architecture and releases, lead the engineering team, and run client rollouts from cloud deployment and single sign-on to hands-on user training.',
    tags: ['Multi-Agent', 'Claude', 'Amazon Bedrock', 'MCP', 'AWS'],
    highlight: '2026 · Tech Lead, AI Labs at Toppan Ecquaria',
  },
  {
    title: 'Vinyl Roulette',
    description:
      'A handcrafted virtual turntable that randomly selects albums from your Discogs collection. Built with HTML5 Canvas featuring realistic vinyl grooves, an animated tonearm, and tactile 3D controls.',
    tags: ['React', 'TypeScript', 'Canvas', 'Discogs API'],
    links: [
      { type: 'demo', url: 'https://ekchinhui.github.io/vinyl-roulette/' },
      { type: 'github', url: 'https://github.com/EkChinHui/vinyl-roulette' },
    ],
  },
  {
    title: 'S1 Helper',
    description:
      'Singapore secondary school admissions research tool featuring a Python web scraper that collects cut-off point data from ~140 schools, and a React search application with filtering by admission scores, school type, distance, and an interactive map view.',
    tags: ['Python', 'React', 'Web Scraping', 'Data Processing'],
    links: [
      { type: 'demo', url: 'https://ekchinhui.github.io/s1-helper/' },
      { type: 'github', url: 'https://github.com/EkChinHui/s1-helper' },
    ],
  },
  {
    title: 'Real-Time Fall Detection',
    description:
      'End-to-end computer vision pipeline using pose detection for real-time fall detection with healthcare applications, deployed as a mobile prototype.',
    tags: ['OpenPose', 'OpenCV', 'PyTorch', 'Mobile'],
    links: [
      { type: 'github', url: 'https://github.com/maxxyh/fall-detection-CS3244' },
    ],
  },
  {
    title: 'The Social Census',
    description:
      'Q&A web app prototype promoting diversity and inclusion dialogue among youth in Singapore.',
    tags: ['React', 'Web', 'Social Impact'],
    highlight: '2nd Place, NUS Hack for Good 2021',
    links: [
      { type: 'github', url: 'https://github.com/wenhaogoh/hack4good2021' },
      { type: 'article', url: 'https://osa.nus.edu.sg/stories/the-social-census-creates-a-mobile-app-prototype-for-youths-to-ask-hard-questions-on-diversity-and-inclusion/' },
    ],
  },
  {
    title: 'StudySync',
    description:
      'AI-powered learning platform featuring personalized study plans with curated resources, smart scheduling, and adaptive quizzes.',
    tags: ['AI', 'EdTech', 'Full Stack'],
    links: [
      { type: 'github', url: 'https://github.com/EkChinHui/StudySync' },
      { type: 'youtube', url: 'https://youtu.be/WtnWqpxsJ_Q?si=Jwcm9MrFGKlNZbeU' },
    ],
  },
]

function GitHubIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  )
}

function YouTubeIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  )
}

function ExternalLinkIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

function ArticleIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}

function LinkIcon({ type }: { type: 'github' | 'demo' | 'youtube' | 'article' }) {
  switch (type) {
    case 'github':
      return <GitHubIcon />
    case 'youtube':
      return <YouTubeIcon />
    case 'article':
      return <ArticleIcon />
    case 'demo':
      return <ExternalLinkIcon />
  }
}

const CARD_ACCENTS = ['orange', 'aqua', 'yellow', 'blue', 'green', 'purple']

function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <div
      className="project-card p-4 rounded-lg mb-4 overflow-hidden"
      data-project-index={index}
      data-dither-root
      style={{
        backgroundColor: 'var(--gruvbox-bg1)',
        border: '1px solid var(--gruvbox-bg3)',
        opacity: 0,
        transform: 'translateY(30px)',
      }}
    >
      <div className="-mx-4 -mt-4 mb-3 h-12">
        <DitherBand
          variant="card"
          accent={CARD_ACCENTS[index % CARD_ACCENTS.length]}
          seed={index * 1.3 + 0.7}
          className="block w-full h-full"
        />
      </div>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-lg font-medium" style={{ color: 'var(--gruvbox-fg1)' }}>
          {project.title}
        </h3>
        {project.links && (
          <div className="flex gap-3">
            {project.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-icon-link"
                style={{ color: 'var(--gruvbox-grey2)' }}
                title={link.type.charAt(0).toUpperCase() + link.type.slice(1)}
              >
                <LinkIcon type={link.type} />
              </a>
            ))}
          </div>
        )}
      </div>
      <p className="mb-3 text-sm" style={{ color: 'var(--gruvbox-fg0)' }}>
        {project.description}
      </p>
      {project.highlight && (
        <p
          className="mb-3 text-sm font-medium"
          style={{ color: 'var(--gruvbox-green)' }}
        >
          {project.highlight}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="skill-tag px-2 py-1 text-xs rounded"
            style={{
              backgroundColor: 'var(--gruvbox-bg3)',
              color: 'var(--gruvbox-grey2)',
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function Projects() {
  const containerRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLHeadingElement>(null)
  const descRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate header with ScrollTrigger
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: headerRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      )

      // Animate description with ScrollTrigger
      gsap.fromTo(
        descRef.current,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: descRef.current,
            start: 'top 90%',
            toggleActions: 'play none none none',
          },
        }
      )

      // Use ScrollTrigger.batch() for efficient staggered card animations
      // Per docs: "Groups callbacks efficiently for staggered animations"
      ScrollTrigger.batch('.project-card', {
        onEnter: (elements) => {
          gsap.fromTo(
            elements,
            {
              opacity: 0,
              y: 30,
              scale: 0.98,
            },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.6,
              ease: 'power3.out',
              stagger: 0.1,
              overwrite: 'auto',
            }
          )
        },
        start: 'top 85%',
        once: true, // Only animate once per element
      })

      // Refresh ScrollTrigger after setup to ensure correct calculations
      ScrollTrigger.refresh()
    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <section ref={containerRef}>
      <h1
        ref={headerRef}
        className="mb-8 text-2xl font-semibold tracking-tighter"
        style={{ opacity: 0 }}
      >
        Projects
      </h1>
      <p
        ref={descRef}
        className="mb-6"
        style={{ color: 'var(--gruvbox-fg0)', opacity: 0 }}
      >
        My current work at AI Labs, followed by personal and hackathon projects
        exploring AI, data processing, and full-stack development.
      </p>
      <div>
        {projects.map((project, index) => (
          <ProjectCard key={project.title} project={project} index={index} />
        ))}
      </div>
    </section>
  )
}
