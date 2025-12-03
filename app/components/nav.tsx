'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from './theme-toggle'

const navItems = {
  '/': {
    name: 'home',
  },
  '/blog': {
    name: 'blog',
  },
  '/projects': {
    name: 'projects',
  },
}

export function Navbar() {
  const pathname = usePathname()

  return (
    <aside className="-ml-[8px] mb-16 tracking-tight">
      <div className="lg:sticky lg:top-20">
        <nav
          className="flex flex-row items-center justify-between relative px-0 pb-0 fade md:overflow-auto scroll-pr-6 md:relative"
          id="nav"
        >
          <div className="flex flex-row space-x-0 pr-10">
            {Object.entries(navItems).map(([path, { name }]) => {
              const isActive = pathname === path ||
                (path !== '/' && pathname.startsWith(path))
              return (
                <Link
                  key={path}
                  href={path}
                  className={`nav-link flex align-middle relative py-1 px-2 m-1 ${isActive ? '' : ''}`}
                  style={{
                    color: isActive ? 'var(--gruvbox-orange)' : 'var(--gruvbox-fg0)',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  {name}
                </Link>
              )
            })}
          </div>
          <ThemeToggle />
        </nav>
      </div>
    </aside>
  )
}
