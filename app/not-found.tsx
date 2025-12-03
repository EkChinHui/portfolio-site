import Link from 'next/link'

export default function NotFound() {
  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold tracking-tighter">
        404 - Page Not Found
      </h1>
      <p className="mb-6" style={{ color: 'var(--gruvbox-fg0)' }}>
        The page you are looking for does not exist.
      </p>
      <div className="flex flex-col gap-2">
        <Link
          href="/"
          className="underline transition-all"
          style={{
            color: 'var(--gruvbox-blue)',
            textDecorationColor: 'var(--gruvbox-grey1)',
          }}
        >
          ← Back to home
        </Link>
        <Link
          href="/blog"
          className="underline transition-all"
          style={{
            color: 'var(--gruvbox-blue)',
            textDecorationColor: 'var(--gruvbox-grey1)',
          }}
        >
          → Read the blog
        </Link>
        <Link
          href="/projects"
          className="underline transition-all"
          style={{
            color: 'var(--gruvbox-blue)',
            textDecorationColor: 'var(--gruvbox-grey1)',
          }}
        >
          → View projects
        </Link>
      </div>
    </section>
  )
}
