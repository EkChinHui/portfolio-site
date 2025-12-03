import { BlogPosts } from 'app/components/posts'
import { FadeIn } from 'app/components/fade-in'
import { Hero } from 'app/components/hero'

export default function Page() {
  return (
    <section>
      <Hero />

      <FadeIn delay={200}>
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
          , where I've grown our AI team from a solo engineer to 16 engineers across
          Singapore and regional offices. My work focuses on translating cutting-edge
          AI research into production systems for enterprise and government clients.
        </p>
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
          explore emerging AI paradigms and contribute to responsible AI deployment
          frameworks.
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
