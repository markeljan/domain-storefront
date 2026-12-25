// Original paper-cut flowers. No external images, scripts, or icon fonts.
const flowers = [
  ['#ff6e42', '#183b31', 9],
  ['#ab99ec', '#fff0a5', 6],
  ['#ffbc36', '#183b31', 12],
  ['#f7acc3', '#185745', 7],
  ['#88bbb1', '#fee184', 10],
  ['#fb8854', '#6d3124', 5],
] as const

function Head({ kind }: { kind: number }) {
  const [petal, center, count] = flowers[kind % flowers.length]
  return <g>
    {Array.from({ length: count }, (_, i) => (
      <ellipse key={i} fill={petal} rx={count <= 6 ? 14 : count >= 10 ? 7.5 : 10}
        ry="17" cy="-17" transform={'rotate(' + i * 360 / count + ')'} />
    ))}
    <circle fill={center} r={count > 8 ? 12 : 10} />
  </g>
}

export function Flower({ kind = 0 }: { kind?: number }) {
  return <svg width="44" height="44" viewBox="-36 -36 72 72" aria-hidden="true"><Head kind={kind}/></svg>
}

export function Meadow() {
  return <svg className="meadow" width="410" height="193" viewBox="0 0 410 193" fill="none" aria-hidden="true">
    <path fill="#f9cd58" d="M122 193a105 105 0 0 1 210 0"/>
    <path fill="#a4bf70" d="M0 193Q62 117 149 159T332 177L390 193Z"/>
    <path fill="#437551" d="M410 193Q359 125 256 157T64 193Z"/>
    <path fill="#193f30" d="M64 193Q151 137 253 177T380 193Z"/>
    <g stroke="#1d493c" strokeWidth="4.5" strokeLinecap="round">
      <path d="M145 178Q145 118 118 86M222 174Q221 111 238 54M286 183Q276 151 320 107"/>
    </g>
    <g fill="#236448">
      <path d="M145 160Q94 156 88 119Q129 114 145 160M139 134Q130 102 168 90Q172 115 139 134"/>
      <path d="M225 119Q217 86 270 80Q258 111 225 119M222 151Q181 150 176 108Q218 111 222 151"/>
      <path d="M286 166Q288 132 266 117Q240 147 286 166M291 153Q338 165 352 136Q318 124 291 153"/>
    </g>
    <g transform="translate(119 79) rotate(-12) scale(1.03)"><g className="sway"><Head kind={1}/></g></g>
    <g transform="translate(239 48) scale(1.34)"><g className="sway"><Head kind={0}/></g></g>
    <g transform="translate(322 101) scale(.82)"><g className="sway"><Head kind={2}/></g></g>
    <path d="M36 92q8 0 13 7q4-11 14-14M342 29q7 0 13 7q6-9 14-10" stroke="#1d493c" strokeWidth="3.5" strokeLinecap="round"/>
  </svg>
}

export function Arrow() {
  return <svg width="18" height="18" aria-hidden="true" viewBox="0 0 20 20" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 16 16 4M5 4h11v11"/>
  </svg>
}

export function Heart({ filled }: { filled: boolean }) {
  return <svg width="20" height="20" viewBox="0 0 22 22" strokeWidth="1.7" stroke="currentColor"
    strokeLinejoin="round" fill={filled ? 'currentColor' : 'none'} aria-hidden="true">
    <path d="M11 19C8 16 2 12 2 7a5 5 0 0 1 9-2 5 5 0 0 1 9 2c0 5-6 9-9 12Z"/>
  </svg>
}
