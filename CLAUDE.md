# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
```

## Architecture

This is a Next.js portfolio site with a blog, using the App Router.

### Key Directories
- `app/` - All pages and routes
- `app/components/` - Shared React components (nav, footer, mdx, posts)
- `app/blog/posts/` - MDX blog post files

### Blog System
Blog posts are MDX files in `app/blog/posts/` with frontmatter:
```yaml
---
title: 'Post Title'
publishedAt: '2024-01-01'
summary: 'Brief description'
image: '/optional-image.png'
---
```

The `getBlogPosts()` function in `app/blog/utils.ts` reads and parses all posts. Posts are statically generated via `generateStaticParams`.

### Routes
- `/` - Home page with blog post list
- `/blog` - Blog index
- `/blog/[slug]` - Individual blog posts
- `/projects` - Projects page
- `/rss` - RSS feed (route handler)
- `/og` - Dynamic OG image generation (route handler)

### Styling
- Tailwind CSS 4.0 alpha with `@import 'tailwindcss'` syntax
- Dark mode via `prefers-color-scheme` and Tailwind `dark:` variants
- Custom `.prose` styles in `app/global.css` for blog content
- Syntax highlighting via sugar-high with CSS custom properties (`--sh-*`)

### SEO
- `app/sitemap.ts` - Auto-generates sitemap from blog posts
- `app/robots.ts` - Robots.txt configuration
- JSON-LD structured data embedded in blog post pages
- `baseUrl` defined in `app/sitemap.ts` - update for production

<!-- OPENSPEC:START -->
## OpenSpec Instructions

These instructions are for AI assistants working in this project.

Always open `@/openspec/AGENTS.md` when the request:
- Mentions planning or proposals (words like proposal, spec, change, plan)
- Introduces new capabilities, breaking changes, architecture shifts, or big performance/security work
- Sounds ambiguous and you need the authoritative spec before coding

Use `@/openspec/AGENTS.md` to learn:
- How to create and apply change proposals
- Spec format and conventions
- Project structure and guidelines

Keep this managed block so 'openspec update' can refresh the instructions.

<!-- OPENSPEC:END -->