import { DitherBand } from './dither/dither-band'

type Role = {
  title: string
  org: string
  period: string
}

// Titles as they appear in my email signature over time
const roles: Role[] = [
  { title: 'Tech Lead, AI Labs', org: 'Toppan Ecquaria', period: 'Nov 2026 – now' },
  { title: 'Senior AI Engineer', org: 'Toppan Ecquaria', period: 'Apr – Nov 2026' },
  { title: 'AI Engineer', org: 'Toppan Ecquaria', period: 'Jul 2023 – Mar 2026' },
]

export function Experience() {
  return (
    <div className="my-8">
      <h2 className="mb-4 text-xl font-semibold tracking-tighter">Experience</h2>
      <div className="relative pl-6" data-dither-root>
        <DitherBand
          variant="timeline"
          accent="orange"
          pixel={2}
          className="absolute left-0 top-1 bottom-1 block"
          style={{ width: 6 }}
        />
        <ol className="space-y-5">
          {roles.map((role) => (
            <li key={role.title} className="flex justify-between gap-4">
              <div>
                <p className="font-medium" style={{ color: 'var(--gruvbox-fg1)' }}>
                  {role.title}
                </p>
                <p className="text-sm" style={{ color: 'var(--gruvbox-grey2)' }}>
                  {role.org}
                </p>
              </div>
              <p
                className="font-mono text-xs whitespace-nowrap pt-1"
                style={{ color: 'var(--gruvbox-grey1)' }}
              >
                {role.period}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
