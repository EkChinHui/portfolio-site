import { notFound } from 'next/navigation'
import { formatDate, getBlogPosts, getPostBySlug, getReadingTime } from 'app/blog/utils'
import { baseUrl } from 'app/sitemap'
import { ReadingProgress } from 'app/components/reading-progress'

export async function generateStaticParams() {
  let posts = getBlogPosts()

  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>
}) {
  const params = await props.params
  let post = getBlogPosts().find((post) => post.slug === params.slug)
  if (!post) {
    return
  }

  let {
    title,
    publishedAt: publishedTime,
    summary: description,
    image,
  } = post.metadata
  let ogImage = image
    ? image
    : `${baseUrl}/og?title=${encodeURIComponent(title)}`

  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title,
      description,
      type: 'article',
      publishedTime,
      url: `${baseUrl}/blog/${post.slug}`,
      images: [
        {
          url: ogImage,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}

export default async function Blog(props: {
  params: Promise<{ slug: string }>
}) {
  const params = await props.params
  const post = await getPostBySlug(params.slug)

  if (!post) {
    notFound()
  }

  const { metadata, slug, Content } = post
  const readingTime = getReadingTime(slug)

  return (
    <section className="reading-column">
      <ReadingProgress />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: metadata.title,
            datePublished: metadata.publishedAt,
            dateModified: metadata.publishedAt,
            description: metadata.summary,
            image: metadata.image
              ? `${baseUrl}${metadata.image}`
              : `${baseUrl}/og?title=${encodeURIComponent(metadata.title)}`,
            url: `${baseUrl}/blog/${slug}`,
            author: {
              '@type': 'Person',
              name: 'Ek Chin Hui',
            },
          }),
        }}
      />
      <h1 className="title post-heading">
        {metadata.title}
      </h1>
      <p className="post-lead">{metadata.summary}</p>
      <p className="post-meta post-byline">
        <time dateTime={metadata.publishedAt}>{formatDate(metadata.publishedAt)}</time>
        <span aria-hidden="true"> · </span>{readingTime}
      </p>
      <article className="prose">
        <Content />
      </article>
    </section>
  )
}
