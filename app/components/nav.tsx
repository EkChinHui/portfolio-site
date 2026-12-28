'use client'

import { usePathname } from 'next/navigation'
import { TransitionLink } from './transition-link'
import { ThemeToggle } from './theme-toggle'
import { ReplayCord } from './intro/replay-cord'
import { LavaToggle } from './motion/lava-toggle'

const pages = [
  { href: '/', name: 'home' },
  { href: '/projects', name: 'projects' },
  { href: '/blog', name: 'blog' },
]

export function Navbar() {
  const pathname = usePathname()
  return (
    <nav className="nav-container" aria-label="Main">
      <div className="flex items-center">
        {pages.map(({ href, name }) => (
          <TransitionLink
            key={href}
            href={href}
            className="nav-link"
            ariaCurrent={pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined}
          >
            {name}
          </TransitionLink>
        ))}
      </div>
      <div className="flex items-center">
        <LavaToggle />
        <ThemeToggle />
      </div>
      {pathname === '/' && <ReplayCord />}
    </nav>
  )
}
