# Project Context

## Purpose
A personal portfolio website with a blog, built as a Next.js starter template. The site showcases projects and blog posts written in MDX format.

## Tech Stack
- **Framework**: Next.js (canary) with App Router
- **Language**: TypeScript 5.3
- **Styling**: Tailwind CSS 4.0 (alpha) with PostCSS
- **Content**: MDX via next-mdx-remote for blog posts
- **Fonts**: Geist Sans and Geist Mono
- **Syntax Highlighting**: sugar-high
- **Analytics**: Vercel Analytics and Speed Insights
- **Runtime**: React 18.2

## Project Conventions

### Code Style
- Functional components with TypeScript
- No strict mode enabled in tsconfig (but strictNullChecks is on)
- Use `let` for variable declarations
- Tailwind utility classes for styling
- CSS custom properties for syntax highlighting theme colors
- Dark mode support via `prefers-color-scheme` and Tailwind dark: variants

### Architecture Patterns
- **App Router**: All pages under `/app` directory
- **File-based routing**: Pages in `app/[route]/page.tsx`
- **Components**: Shared components in `app/components/`
- **Content**: Blog posts as MDX files (location TBD, likely `app/blog/posts/`)
- **API Routes**: RSS feed at `app/rss/route.ts`, OG images at `app/og/route.tsx`
- **Static Generation**: Blog posts use `generateStaticParams` for SSG
- **SEO**: Sitemap (`app/sitemap.ts`), robots.txt (`app/robots.ts`), structured data (JSON-LD)

### Testing Strategy
No testing framework currently configured.

### Git Workflow
- Main branch: `main`
- Commit messages should be concise and descriptive

## Domain Context
- Blog posts use frontmatter for metadata (title, publishedAt, summary, image)
- MDX components include custom heading anchors, syntax-highlighted code blocks, and Next.js Image/Link wrappers
- The site supports dark mode automatically based on system preference

## Important Constraints
- Using alpha/canary versions of Tailwind CSS 4.0 and Next.js (may have breaking changes)
- No ESLint or Prettier config files present
- Target ES5 for broad browser compatibility

## External Dependencies
- **Vercel**: Hosting, analytics, and speed insights
- **No external CMS**: Content is file-based MDX
