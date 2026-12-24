import { BlogPosts } from 'app/components/posts'
import Link from 'next/link'
import { Hero } from 'app/components/hero'
import { ProjectVisual } from './components/project-visual'
import { ProjectGrid } from './components/project-grid'
import { Interests } from './components/interests'
import { Experience } from 'app/components/experience'
import { DitherBand } from 'app/components/dither/dither-band'
import { baseUrl } from 'app/sitemap'

// Tells search engines who the site is about, so a search for the name can
// show the role, employer and profiles together
const personJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${baseUrl}/#person`,
      name: 'Ek Chin Hui',
      url: baseUrl,
      image: `${baseUrl}/profile.jpg`,
      jobTitle: 'Tech Lead, AI Labs',
      worksFor: { '@type': 'Organization', name: 'Toppan Next' },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'National University of Singapore',
      },
      knowsAbout: [
        'Multi-agent systems',
        'Model Context Protocol',
        'Retrieval-augmented generation',
        'AI governance',
      ],
      sameAs: [
        'https://github.com/ekchinhui',
        'https://linkedin.com/in/ek-chin-hui',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      url: baseUrl,
      name: 'Ek Chin Hui',
      publisher: { '@id': `${baseUrl}/#person` },
    },
  ],
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
      />
      <Hero art={{
        work: <ProjectVisual visual="assistant" />,
        vinyl: <ProjectVisual visual="vinyl" />,
      }} />

      <section id="work" tabIndex={-1} aria-labelledby="selected-work">
        <div className="section-heading">
          <h2 id="selected-work">Selected work</h2>
          <Link className="text-link" href="/projects">All projects <span aria-hidden="true">→</span></Link>
        </div>
        <ProjectGrid selected />
      </section>

      <DitherBand variant="divider" accent="orange" className="section-break" />
      <div className="home-columns">
        <Experience />
        <section>
          <div className="section-heading">
            <h2>Writing</h2>
            <Link href="/blog" className="text-link">All posts <span aria-hidden="true">→</span></Link>
          </div>
          <BlogPosts limit={3} />
        </section>
      </div>
      <section className="about">
        <h2>About me</h2>
        <p>
          I studied computer science at the National University of Singapore,
          specialising in AI. These days I work with Claude on Amazon Bedrock,
          MCP and retrieval-augmented generation. I also look after security
          and AI governance for our assistant.
        </p>
        <Interests />
      </section>
    </>
  )
}
