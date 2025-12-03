import Link from 'next/link'
import { formatDate, getBlogPosts, getReadingTime } from 'app/blog/utils'

export function BlogPosts() {
  let allBlogs = getBlogPosts()

  return (
    <div>
      {allBlogs
        .sort((a, b) => {
          if (
            new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt)
          ) {
            return -1
          }
          return 1
        })
        .map((post) => (
          <Link
            key={post.slug}
            className="blog-post-card flex flex-col space-y-1 mb-4"
            href={`/blog/${post.slug}`}
          >
            <div className="w-full flex flex-col md:flex-row space-x-0 md:space-x-2">
              <p
                className="w-[100px] tabular-nums shrink-0"
                style={{ color: 'var(--gruvbox-grey1)' }}
              >
                {formatDate(post.metadata.publishedAt, false)}
              </p>
              <p
                className="tracking-tight"
                style={{ color: 'var(--gruvbox-fg1)' }}
              >
                {post.metadata.title}
              </p>
              <p
                className="tabular-nums shrink-0 md:ml-auto"
                style={{ color: 'var(--gruvbox-grey1)' }}
              >
                {getReadingTime(post.content)}
              </p>
            </div>
          </Link>
        ))}
    </div>
  )
}
