import { CoffeeCup, Record, Secret, coffeeCorner, listeningCorner } from './secret'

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
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path fill="var(--gruvbox-green)" d="M7 10V7H4V6H2V4H1V2h4v1h2v2h1V3h1V2h1V1h5v3h-1v2h-2v1H9v3z" />
          <path fill="var(--gruvbox-orange)" d="M3 9h10v2h-1v3h-1v2H5v-2H4v-3H3z" />
          <path fill="currentColor" d="M4 11h8v1H4z" />
        </svg>
        Growing plants
      </li>
      <li>
        <Secret href={listeningCorner}>
          <Record />
          Collecting vinyl
        </Secret>
      </li>
    </ul>
  )
}
