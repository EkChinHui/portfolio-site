// Some hobbies hide a page of their own, for visitors to stumble on. Nothing on
// the site announces them: the icon is just livelier than its neighbours, and the
// words have a dotted line. To hide another page, wrap that hobby in <Secret> and
// give a part of its icon the two `stir` frames.
function Secret({ href, children }: { href: string; children: React.ReactNode }) {
  // The page is a static file in public/, so this is not a next/link
  return <a className="secret" href={href}>{children}</a>
}

export function Interests() {
  return (
    <ul className="interests">
      <li>
        <Secret href="/coffee-corner/index.html">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path className="stir-a" fill="var(--gruvbox-grey2)" d="M4 1h1v2H4zm1 2h1v2H5zm3-3h1v2H8zm1 2h1v2H9z" />
            <path className="stir-b" fill="var(--gruvbox-grey2)" d="M5 1h1v2H5zm-1 2h1v2H4zm5-3h1v2H9zm-1 2h1v2H8z" />
            <path fill="var(--gruvbox-orange)" fillRule="evenodd" d="M1 6h14v5h-3v1h-2v1H4v-1H2v-1H1zm11 1v3h2V7z" />
            <path fill="currentColor" d="M2 6h9v1H2zM0 14h14v1H0z" />
          </svg>
          Brewing coffee
        </Secret>
      </li>
      <li>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path fill="var(--gruvbox-green)" d="M7 10V7H4V6H2V4H1V2h4v1h2v2h1V3h1V2h1V1h5v3h-1v2h-2v1H9v3z" />
          <path fill="var(--gruvbox-orange)" d="M3 9h10v2h-1v3h-1v2H5v-2H4v-3H3z" />
          <path fill="currentColor" d="M4 11h8v1H4z" />
        </svg>
        Growing plants
      </li>
      <li>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path fill="currentColor" d="M5 0h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H5v-1H3v-1H2v-1H1v-2H0V5h1V3h1V2h1V1h2z" />
          <path fill="var(--gruvbox-orange)" d="M6 5h4v1h1v4h-1v1H6v-1H5V6h1z" />
          <path fill="var(--gruvbox-bg0)" d="M7 7h2v2H7zM3 3h2v1H4v1H3zm8 9h1v-1h1v2h-2z" />
        </svg>
        <a className="text-link" href="https://www.discogs.com/user/doublechins">
          My Discogs profile <span aria-hidden="true">→</span>
        </a>
      </li>
    </ul>
  )
}
