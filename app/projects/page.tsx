import type { Metadata } from 'next'
import { ProjectGrid } from 'app/components/project-grid'

const title = 'Projects | Ek Chin Hui'
const description = 'Explore my work in enterprise AI, agent orchestration and computer vision, plus tools for record collectors and Singapore families.'
const images = [{ url: '/og?title=Projects', alt: title, width: 1200, height: 630 }]

export const metadata: Metadata = {
  title: 'Projects',
  description,
  alternates: { canonical: '/projects' },
  openGraph: { type: 'website', title, description, url: '/projects', images },
  twitter: { card: 'summary_large_image', title, description, images },
}

export default function Projects() {
  return (
    <section className="projects">
      <h1 className="page-title">Projects</h1>
      <ProjectGrid />
    </section>
  )
}
