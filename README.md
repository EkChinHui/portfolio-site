# Ek Chin Hui · Portfolio

[ekchinhui.com](https://www.ekchinhui.com) is my personal site for engineering projects and technical writing. It uses Next.js 16, React 19, TypeScript, Tailwind CSS and MDX.

## Local development

Use Node.js 22 and npm. No credentials are required to run the portfolio locally.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` to check the production build and `npx tsc --noEmit` for a separate type check.

## Updating the site

- Edit the introduction in `app/components/hero.tsx`, the biography in `app/page.tsx` and roles in `app/components/experience.tsx`. Keep the home metadata and share image in sync when changing roles.
- Edit projects in `app/components/project-grid.tsx`. The first three also appear on the homepage. Their diagrams live in `app/components/project-visual.tsx`.
- Add posts to `app/blog/posts/<slug>.mdx` with `title`, `publishedAt` (YYYY-MM-DD) and `summary` in the front matter. Posts feed the homepage, blog, RSS and sitemap.
- For article screenshots, export a WebP up to 1216px wide in `app/images`. Import it below the front matter and use `<Image src={screenshot} alt="…"/>` as in `vinyl-roulette.mdx`. This reserves space and loads an appropriate size on demand. Plain Markdown image links bypass this optimisation.
- The Gruvbox themes use CSS variables in `app/global.css`. The portrait and lava lamp share the dither utilities in `app/components/dither`.

## Interaction and release checks

Move the pointer over the portrait to reveal the photo. Move or click on the lava lamp to stir or heat it. The navigation includes a pause control and a theme switch. The lamp starts paused when reduced motion is requested unless a visitor has saved a preference.

A first visit to the home page opens in a dark room with a lamp to switch on, then dives into the site. The code is in `app/components/intro`. It plays by itself once per browser. After that, the cord under the menu on the home page plays it again. To test a first visit, use a private window or delete `lamp-seen` from local storage.

Check both themes, keyboard navigation, 320px screens, project links and `/og?title=Projects` before release. The GitHub Actions workflow builds and publishes a container image to GHCR on pushes to `main`.
