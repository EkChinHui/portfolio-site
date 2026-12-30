import { BlogPosts } from 'app/components/posts'

export const metadata = {
  title: 'Blog',
  description: 'Thoughts on AI, machine learning, and software engineering.',
  alternates: { canonical: '/blog' },
}

export default function Page() {
  return (
    <section className="blog-index">
      <h1 className="page-title">Blog</h1>
      <BlogPosts summaries />
    </section>
  )
}
