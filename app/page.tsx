import { BlogPosts } from 'app/components/posts'
import { FadeIn } from 'app/components/fade-in'
import { Hero } from 'app/components/hero'
import { DitheredImage } from 'app/components/dithered-image'

export default function Page() {
  return (
    <section>
      <Hero />

      <FadeIn delay={200}>
        <div className="flex flex-col-reverse md:flex-row gap-6 md:gap-8 mb-6">
          <div>
            <p className="mb-4" style={{ color: 'var(--gruvbox-fg0)' }}>
              I lead AI engineering at{' '}
              <a
                href="https://www.ecquaria.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-glow underline transition-all"
                style={{ textDecorationColor: 'var(--gruvbox-grey1)' }}
              >
                Toppan Ecquaria
              </a>
              , where my work focuses on translating cutting-edge
              AI research into production systems for enterprise and government clients.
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

      <FadeIn delay={300}>
        <p className="mb-4" style={{ color: 'var(--gruvbox-fg0)' }}>
          I specialize in{' '}
          <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>generative AI</span>,{' '}
          <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>multi-agent systems</span>,{' '}
          <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>RAG architectures</span>, and{' '}
          <span className="skill-tag inline-block px-2 py-0.5 rounded text-sm" style={{ backgroundColor: 'var(--gruvbox-bg1)', color: 'var(--gruvbox-aqua)' }}>computer vision</span>.
          I'm particularly interested in efficient model training, AI governance,
          and agent coordination strategies for complex distributed systems.
        </p>
      </FadeIn>

      <FadeIn delay={400}>
        <p className="mb-8" style={{ color: 'var(--gruvbox-fg0)' }}>
          I hold a Bachelor's in Computer Science from the National University of
          Singapore, specializing in Artificial Intelligence. Outside of work, I
          enjoy brewing coffee, tending to my plants, and listening to vinyl.
        </p>
      </FadeIn>

      <div className="section-divider" />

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
