import { DitheredDrawing } from './dithered-drawing'

// Small diagrams of the work. DitheredDrawing redraws them in the lava lamp's pixels.
// The enterprise diagram shows public capabilities, not internal infrastructure.
// Parts with a class move when the card is pointed at; see PROJECT ILLUSTRATIONS in global.css.
const paper = '#fff2c8'
const ink = '#392f2a'
const orange = '#f28b4b'
const mint = '#90b69b'
const gold = '#f4bf56'

function Assistant() {
  return (
    <>
      <path className="flow" d="M58 36H92M58 74H92M182 36H148M182 74H148" strokeDasharray="4 4" />
      <rect x="90" y="34" width="64" height="47" rx="7" fill={ink}/>
      <rect x="87" y="30" width="64" height="47" rx="7" fill={paper}/>
      <path d="M88 41H150M94 36H99M104 36H109" />
      <path className="spark" fill={orange} d="M119 45Q121 58 136 60Q121 61 119 74Q116 61 103 60Q116 58 119 45Z"/>
      <rect x="40" y="22" width="32" height="24" rx="3" fill={gold}/>
      <path d="M41 25L56 36L71 25"/>
      <path d="M45 61H68V90H45ZM50 69H63M50 75H63M50 81H59" fill={paper}/>
      <rect x="169" y="20" width="30" height="28" rx="3" fill={paper}/>
      <path d="M170 29H198M177 17V23M191 17V23M175 35H181M186 35H192M175 41H181"/>
      <path fill={mint} d="M168 62H200V83H185L176 91V83H168Z"/>
      <path d="M175 73h2m6 0h2m6 0h2" strokeWidth="3"/>
    </>
  )
}

function Study() {
  return (
    <>
      <rect x="94" y="25" width="91" height="64" rx="5" fill={ink}/>
      <rect x="90" y="21" width="91" height="64" rx="5" fill={paper}/>
      <path d="M90 39V26Q90 21 95 21H176Q181 21 181 26V39Z" fill={mint}/>
      {[104,125,146,167].map(x => <path key={x} d={`M${x} 16v12`} strokeWidth="4"/>)}
      <path d="M99 54H172M99 69H172M115 40V81M136 40V81M157 40V81" opacity=".4"/>
      {['M118 45l5 5 9-10', 'M140 60l5 5 9-10', 'M161 74l5 5 9-10'].map(d => (
        <path key={d} className="tick" d={d} pathLength="1" strokeWidth="3"/>
      ))}
      <path d="M112 76H57Q43 85 57 94H112Z" fill={gold}/>
      <path d="M106 81H57Q51 85 57 89H106" fill={paper}/>
      <path d="M56 58H104Q120 67 104 76H56Z" fill={orange}/>
      <path d="M61 63H103Q110 67 103 71H61" fill={paper}/>
      <path d="M71 66H81V82L76 77L71 82Z" fill={mint}/>
      <path d="M66 24V42M57 33H75M50 44V52M46 48H54"/>
    </>
  )
}

function Vinyl() {
  return (
    <>
      <rect x="57" y="21" width="130" height="75" rx="5" fill={ink}/>
      <rect x="54" y="16" width="130" height="75" rx="5" fill={orange}/>
      <circle cx="105" cy="53" r="34" fill={ink}/>
      <g className="spin">
        {[22,26,30].map(r => (
          <circle key={r} cx="105" cy="53" r={r} stroke={paper} strokeWidth="1.2"
            strokeDasharray={`${r * .85} ${r * (Math.PI - .85)}`} transform="rotate(112 105 53)" />
        ))}
      </g>
      <circle cx="105" cy="53" r="13" fill={gold}/>
      <circle cx="105" cy="53" r="2" fill={ink}/>
      <circle cx="161" cy="32" r="10" fill={paper}/>
      <path strokeWidth="6" d="M161 32L149 57L130 67" />
      <path stroke={paper} d="M161 32L149 57L130 67" />
      <path fill={mint} d="M122 65L134 59L139 69L127 75Z"/>
      <circle cx="167" cy="77" r="6" fill={paper}/>
      <path d="M167 77l3-4M63 73v10M150 76h5M150 82h5"/>
    </>
  )
}

function School() {
  return (
    <>
      <path d="M49 28L94 17L143 29L189 17V82L143 94L94 82L49 94Z" fill={paper}/>
      <path d="M94 17L143 29V94L94 82Z" fill={mint}/>
      <path d="M50 54L78 47L94 59L143 70L189 58M75 22L78 47L61 91M168 23L156 42L173 87" />
      <g className="drop">
        <path d="M122 80Q95 53 95 39A27 27 0 0 1 149 39Q149 53 122 80Z" fill={orange}/>
        <circle cx="122" cy="39" r="12" fill={paper}/>
      </g>
    </>
  )
}

function Pose() {
  const joints = [[90,40],[105,56],[120,46],[109,67],[93,86],[129,70],[150,83],[78,51],[68,37]]
  return (
    <>
      <path d="M50 40V21H70M170 21H190V40M190 70V89H170M70 89H50V70" strokeWidth="4"/>
      <g className="fall">
        <circle cx="78" cy="24" r="9" fill={gold}/>
        <path d="M78 24L90 40L105 56L120 46M90 40L78 51L68 37M90 40L109 67L93 86M109 67L129 70L150 83" strokeWidth="4"/>
        {joints.map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" fill={orange}/>)}
      </g>
      <path className="flow" d="M125 24Q160 24 164 58" strokeDasharray="4 4"/>
      <path d="M154 51L164 60L172 49"/>
    </>
  )
}

function Census() {
  return (
    <>
      <path fill={mint} d="M97 39H187V79H171V95L151 79H97Z"/>
      <path fill={paper} d="M52 15H137V60H89L67 77V60H52Z"/>
      <path d="M83 33C83 20 106 20 106 33C106 40 94 38 94 46M94 51V53" strokeWidth="4"/>
      {[148,160,172].map(x => <circle key={x} className="type" cx={x} cy="60" r="3" fill={ink}/>)}
    </>
  )
}

const diagrams = { assistant: Assistant, study: Study, vinyl: Vinyl, school: School, pose: Pose, census: Census }
export type Visual = keyof typeof diagrams

export function ProjectVisual({ visual }: { visual: Visual }) {
  const Diagram = diagrams[visual]
  return (
    <div className={`project-visual ${visual}`} aria-hidden="true">
      <svg viewBox="0 0 240 110" fill="none" stroke={ink} strokeWidth="2.3" strokeLinejoin="round">
        <Diagram />
      </svg>
      <DitheredDrawing visual={visual} />
    </div>
  )
}
