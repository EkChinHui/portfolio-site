import { CoffeeCup, PottedPlant, Secret, coffeeCorner, garden } from './secret'

export function Interests() {
  return (
    <ul className="interests">
      <li>
        <Secret href={coffeeCorner}>
          <CoffeeCup />
          Brewing coffee
        </Secret>
      </li>
      <li>
        <Secret href={garden}>
          <PottedPlant />
          Growing plants
        </Secret>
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
