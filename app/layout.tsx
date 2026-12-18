import './global.css'
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Navbar } from './components/nav'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import Footer from './components/footer'
import { PageTransition } from './components/page-transition'
import { LavaLamp } from './components/lava/lava-lamp'
import { ScrollToTop } from './components/scroll-to-top'
import { baseUrl } from './sitemap'

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: 'Ek Chin Hui | Tech Lead, AI Labs',
    template: '%s | Ek Chin Hui',
  },
  description: 'Tech Lead for AI Labs at Toppan Next, building enterprise multi-agent AI and leading it from architecture to client rollout.',
  openGraph: {
    title: 'Ek Chin Hui | Tech Lead, AI Labs',
    description: 'Tech Lead for AI Labs at Toppan Next, building enterprise multi-agent AI and leading it from architecture to client rollout.',
    url: baseUrl,
    siteName: 'Ek Chin Hui',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og',
        width: 1200,
        height: 630,
        alt: 'Ek Chin Hui, Tech Lead, AI Labs',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ek Chin Hui | Tech Lead, AI Labs',
    description: 'Tech Lead for AI Labs at Toppan Next, building enterprise multi-agent AI and leading it from architecture to client rollout.',
    images: ['/og'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

const cx = (...classes) => classes.filter(Boolean).join(' ')

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      className={cx(
        GeistSans.variable,
        GeistMono.variable
      )}
      style={{
        backgroundColor: 'var(--gruvbox-bg0)',
        color: 'var(--gruvbox-fg0)',
      }}
    >
      <body className="antialiased max-w-xl mx-4 mt-8 lg:mx-auto">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <LavaLamp />
        <main className="flex-auto min-w-0 mt-6 flex flex-col px-2 md:px-0">
          <Navbar />
          <PageTransition>
            {children}
          </PageTransition>
          <Footer />
          <ScrollToTop />
          <Analytics />
          <SpeedInsights />
        </main>
      </body>
    </html>
  )
}
