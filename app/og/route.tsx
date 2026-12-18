import { ImageResponse } from 'next/og'
import { ditherBackgroundPng } from './dither-bg'

const NAME = 'Ek Chin Hui'
const ROLE = 'Tech Lead, AI Labs'

// The background never changes, so build it once per server instance
let background: string | null = null
function getBackground(): string {
  if (!background) {
    background = `data:image/png;base64,${Buffer.from(ditherBackgroundPng()).toString('base64')}`
  }
  return background
}

export function GET(request: Request) {
  const url = new URL(request.url)
  const title = url.searchParams.get('title')?.slice(0, 120) || null

  const heading = title ? (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          display: 'flex',
          fontSize: 60,
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: '-0.02em',
          color: '#d4be98',
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', marginTop: 32, fontSize: 28, color: '#a89984' }}>
        {`${NAME} · ${ROLE}`}
      </div>
    </div>
  ) : (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          display: 'flex',
          fontSize: 84,
          fontWeight: 700,
          letterSpacing: '-0.03em',
          color: '#d4be98',
        }}
      >
        {NAME}
      </div>
      <div style={{ display: 'flex', marginTop: 12, fontSize: 40, color: '#e78a4e' }}>
        {ROLE}
      </div>
      <div style={{ display: 'flex', marginTop: 40, fontSize: 24, color: '#a89984' }}>
        Multi-agent systems · MCP · RAG · AI governance
      </div>
    </div>
  )

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          position: 'relative',
          backgroundColor: '#282828',
        }}
      >
        <img
          src={getBackground()}
          width={1200}
          height={630}
          style={{ position: 'absolute', top: 0, left: 0 }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: 760,
            height: '100%',
            padding: '0 72px',
          }}
        >
          {heading}
          <div style={{ display: 'flex', marginTop: 48, fontSize: 24, color: '#7c6f64' }}>
            ekchinhui.com
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
      },
    }
  )
}
