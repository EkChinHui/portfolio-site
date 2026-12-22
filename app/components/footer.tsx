import { CoffeeCup, Secret, coffeeCorner } from './secret'

function ArrowIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M2.07102 11.3494L0.963068 10.2415L9.2017 1.98864H2.83807L2.85227 0.454545H11.8438V9.46023H10.2955L10.3097 3.09659L2.07102 11.3494Z"
        fill="currentColor"
      />
    </svg>
  )
}

const links = [
  ['Email', 'mailto:ekchinhui@gmail.com'],
  ['LinkedIn', 'https://linkedin.com/in/ek-chin-hui'],
  ['GitHub', 'https://github.com/ekchinhui'],
  ['RSS', '/rss'],
]

export default function Footer() {
  return (
    <footer>
      <h2>Get in touch</h2>
      <ul>
        {links.map(([label, href]) => (
          <li key={href}>
            <a className="social-link" href={href}>
              <ArrowIcon /> {label}
            </a>
          </li>
        ))}
      </ul>
      <p>
        <Secret href={coffeeCorner} label="Fancy a coffee?"><CoffeeCup /></Secret>
        © {new Date().getFullYear()} Ek Chin Hui
      </p>
    </footer>
  )
}
