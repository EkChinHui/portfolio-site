import { ScrollToTop } from 'app/components/scroll-to-top'

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {children}
      <ScrollToTop />
    </>
  )
}
