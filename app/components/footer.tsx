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

export default function Footer() {
  return (
    <footer className="mb-16">
      <ul
        className="font-sm mt-8 flex flex-col space-x-0 space-y-2 md:flex-row md:space-x-4 md:space-y-0"
        style={{ color: 'var(--gruvbox-grey1)' }}
      >
        <li>
          <a
            className="social-link flex items-center"
            rel="noopener noreferrer"
            target="_blank"
            href="/rss"
            style={{ color: 'var(--gruvbox-grey2)' }}
          >
            <ArrowIcon />
            <p className="ml-2 h-7">rss</p>
          </a>
        </li>
        <li>
          <a
            className="social-link flex items-center"
            rel="noopener noreferrer"
            target="_blank"
            href="https://github.com/ekchinhui"
            style={{ color: 'var(--gruvbox-grey2)' }}
          >
            <ArrowIcon />
            <p className="ml-2 h-7">github</p>
          </a>
        </li>
        <li>
          <a
            className="social-link flex items-center"
            rel="noopener noreferrer"
            target="_blank"
            href="https://linkedin.com/in/ek-chin-hui"
            style={{ color: 'var(--gruvbox-grey2)' }}
          >
            <ArrowIcon />
            <p className="ml-2 h-7">linkedin</p>
          </a>
        </li>
        <li>
          <a
            className="social-link flex items-center"
            href="mailto:ekchinhui@gmail.com"
            style={{ color: 'var(--gruvbox-grey2)' }}
          >
            <ArrowIcon />
            <p className="ml-2 h-7">email</p>
          </a>
        </li>
      </ul>
      <p className="mt-8" style={{ color: 'var(--gruvbox-grey0)' }}>
        © {new Date().getFullYear()} Ek Chin Hui
      </p>
    </footer>
  )
}
