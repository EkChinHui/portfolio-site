import { CoffeeCup, PottedPlant, Record, Secret, coffeeCorner, garden, listeningCorner } from './secret'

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
        <Secret href={listeningCorner}>
          <Record />
          Collecting vinyl
        </Secret>
      </li>
    </ul>
  )
}
