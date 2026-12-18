import { BlogPosts } from 'app/components/posts'
import { FadeIn } from 'app/components/fade-in'
import { Hero } from 'app/components/hero'
import { DitheredImage } from 'app/components/dithered-image'
import { Experience } from 'app/components/experience'
import { DitherBand } from 'app/components/dither/dither-band'

export default function Page() {
  return (
    <section>
      <Hero />

      <FadeIn delay={200}>
        <div className="flex flex-col-reverse md:flex-row gap-6 md:gap-8 mb-4">
          <div>
            <p className="mb-4" style={{ color: 'var(--gruvbox-fg0)' }}>
              I'm the Tech Lead for AI Labs at{' '}
              <a
                href="https://www.ecquaria.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-glow underline transition-all"
                style={{ textDecorationColor: 'var(--gruvbox-grey1)' }}
              >
                Toppan Ecquaria
              </a>
              . I lead the engineering team behind an enterprise
              AI work assistant, a multi-agent system that works across email,
              calendar, documents and chat. I own its architecture and releases,
              and I lead its client rollouts, from cloud deployment and single
              sign-on to hands-on user training.
            </p>
            <p style={{ color: 'var(--gruvbox-fg0)' }}>
              I work mostly with Claude on Amazon Bedrock, MCP, RAG and AWS, and I
              also handle the security and AI governance side of shipping AI. My
              focus areas are{' '}
              <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>multi-agent systems</span>,{' '}
              <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>MCP</span>,{' '}
              <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>RAG</span>, and{' '}
              <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>AI governance</span>.
            </p>
          </div>
          <div className="flex-shrink-0 flex justify-center md:justify-end">
            <DitheredImage
              src="/profile.jpg"
              alt="Ek Chin Hui"
              width={180}
              height={180}
              className="rounded-full"
            />
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={400}>
        <p className="mb-8" style={{ color: 'var(--gruvbox-fg0)' }}>
          I hold a Bachelor's in Computer Science from the National University of
          Singapore, specializing in Artificial Intelligence. Outside of work, I
          enjoy brewing coffee, tending to my plants, and listening to vinyl.
        </p>
      </FadeIn>

      <FadeIn delay={450}>
        <Experience />
      </FadeIn>

      <DitherBand variant="divider" accent="grey1" className="block w-full h-3 my-8" />

      <FadeIn delay={500}>
        <div className="my-8">
          <h2 className="mb-4 text-xl font-semibold tracking-tighter">
            Recent Posts
          </h2>
          <BlogPosts />
        </div>
      </FadeIn>
    </section>
  )
}
