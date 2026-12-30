import Link from 'next/link'
import { getBlogPosts, getReadingTime } from 'app/blog/utils'

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
})

export function BlogPosts({ limit, summaries = false }: { limit?: number; summaries?: boolean }) {
  const posts = getBlogPosts()
    .sort((a, b) => Date.parse(b.metadata.publishedAt) - Date.parse(a.metadata.publishedAt))
    .slice(0, limit)

  return (
    <div className="post-list">
      {posts.map(({ slug, metadata }) => (
        <Link key={slug} className="blog-post-card" href={`/blog/${slug}`}>
          <span className="post-title">{metadata.title}</span>
          {summaries && <span className="post-summary">{metadata.summary}</span>}
          <span className="post-meta">
            <time dateTime={metadata.publishedAt}>{dateFormat.format(new Date(metadata.publishedAt))}</time>
            <span aria-hidden="true"> · </span>{getReadingTime(slug)}
          </span>
        </Link>
      ))}
    </div>
  )
}
