import { useId } from 'react'

// A projected technical drawing. Each group shares the vault's front, side or top plane.
export default function Vault({ open = false }: { open?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const hatch = 'h' + uid,
    grid = 'g' + uid
  return (
    <svg
      className={'vault-art' + (open ? ' vault-open' : '')}
      viewBox="0 0 520 340"
      role="img"
      aria-label="Technical drawing of Santa’s reinforced vault with a red Santa hat and wrapped gifts"
    >
      <defs>
        <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5 5 0" stroke="#879568" strokeWidth=".55" opacity=".46" />
        </pattern>
        <pattern id={grid} width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".7" fill="#a5b17d" opacity=".24" />
        </pattern>
      </defs>
      <rect width="520" height="340" fill={'url(#' + grid + ')'} />
      <g stroke="#6c7856" fill="none" strokeWidth=".8" opacity=".45">
        <path
          d="m31 218 298 83 156-80M70 247l177 48 235-124M97 258 339 135M137 268l243-123M185 282l242-124M36 177l352 100M61 165l373 101"
          strokeDasharray="3 5"
        />
        <path d="M111 194V70l123-58 181 57v116" strokeDasharray="4 5" />
      </g>
      <g strokeLinejoin="round" strokeLinecap="round">
        {/* Main housing, drawn in three planes */}
        <g stroke="#afbd86" strokeWidth="1.5">
          <path d="m143 91 76-38 178 47-76 41Z" fill="#323a27" />
          <path d="m321 138 76-38v147l-76 42Z" fill="#20271b" />
          <path d="m321 138 76-38v147l-76 42Z" fill={'url(#' + hatch + ')'} />
          <path d="m143 91 178 47v151l-178-47z" fill="#31382a" />
          <path d="m148 90 72-32 165 43-65 33z" strokeWidth=".8" fill="none" />
          <path d="m331 145 56-29v124l-56 32z" fill="#252b20" />
          <path d="m336 149 46-24v112l-46 25z" fill="none" strokeWidth=".75" />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`m346 ${157 + i * 5} 24-13`}
              stroke="#82956d"
              strokeWidth="1.6"
            />
          ))}
          <path d="m343 252 0-25 25-14v25z" fill="#191e16" />
          <path
            d="m347 244 0-14m4 12v-14m4 12v-14m4 12v-14m4 12v-14"
            strokeWidth=".8"
          />
        </g>
        <g
          transform="matrix(1 .264 0 1 143 91)"
          stroke="#bdc99a"
          strokeWidth="1.3"
        >
          <rect x="4" y="4" width="170" height="143" rx="5" fill="#252c21" />
          <rect
            x="10"
            y="10"
            width="158"
            height="131"
            rx="7"
            fill="#131a15"
            stroke="#88976e"
          />
          {open && (
            <g className="vault-envelopes">
              {Array.from({ length: 10 }, (_, i) => (
                <g
                  key={i}
                  transform={`translate(${21 + (i % 5) * 24} ${50 + Math.floor(i / 5) * 39})`}
                >
                  <path d="M10 -27v26" stroke="#7d8568" strokeWidth=".7" />
                  <rect
                    x="0"
                    y="0"
                    width="21"
                    height="15"
                    rx="1"
                    fill="#984c39"
                    stroke="#de9978"
                  />
                  <path d="m1 1 9.5 8L20 1" fill="none" stroke="#edac86" />
                  <circle
                    cx="10.5"
                    cy="8"
                    r="1.8"
                    fill="#efca80"
                    stroke="none"
                  />
                </g>
              ))}
            </g>
          )}
          <g className="vault-door">
            <rect
              x="13"
              y="12"
              width="150"
              height="125"
              rx="5"
              fill="#46503a"
            />
            <rect
              x="17"
              y="16"
              width="142"
              height="117"
              rx="4"
              fill="#292f24"
            />
            <rect
              x="21"
              y="20"
              width="134"
              height="109"
              rx="3"
              fill="none"
              strokeWidth=".6"
            />
            {[
              [26, 26],
              [149, 26],
              [26, 123],
              [149, 123],
            ].map(([x, y]) => (
              <g key={x + ',' + y}>
                <circle cx={x} cy={y} r="2.4" fill="#131712" />
                <path d={`m${x - 1} ${y + 1} 2-2`} strokeWidth=".7" />
              </g>
            ))}
            <rect x="26" y="38" width="18" height="25" rx="1" fill="#20251b" />
            <path d="M29 42h12m-12 4h12m-12 4h12m-12 4h12" strokeWidth="1" />
            <g transform="translate(97 75)">
              <circle r="39" fill="#20261c" />
              <circle r="36" fill={'url(#' + hatch + ')'} />
              <circle r="32" fill="#333e2d" />
              {Array.from({ length: 36 }, (_, i) => (
                <path
                  key={i}
                  d={i % 3 === 0 ? 'M0 -31v4' : 'M0 -31v2'}
                  transform={'rotate(' + i * 10 + ')'}
                  strokeWidth=".8"
                />
              ))}
              <g className="wheel">
                <circle r="23" fill="#20271c" strokeWidth="4" />
                {Array.from({ length: 5 }, (_, i) => (
                  <g transform={'rotate(' + i * 72 + ')'} key={i}>
                    <path d="m-2-5 -1-17q3-3 6 0L2-5z" fill="#a2b478" />
                  </g>
                ))}
                <circle r="8" fill="#5f6b4d" />
                <circle r="4.3" fill="#22291d" />
              </g>
            </g>
            <path d="M30 92h18v7H30z" fill="#10170e" />
            <path d="M28 96h21q4 0 4 4v3H31" fill="#7c8868" />
          </g>
          {[29, 103].map((y) => (
            <g key={y}>
              <rect
                x="157"
                y={y}
                width="10"
                height="20"
                rx="2"
                fill="#687459"
              />
              <path d={`M158 ${y + 5}h8m-8 10h8`} stroke="#242b1f" />
            </g>
          ))}
        </g>
        {/* Santa's red cap */}
        <g
          transform="translate(210 26) rotate(5 36 40)"
          stroke="#e47a5a"
          strokeWidth="1.35"
        >
          <path
            d="M0 51Q9 23 25 13Q36 5 50 3Q66 1 81 22l10 16-9 6-18-15q-4 7-3 29Z"
            fill="#823d31"
          />
          <path
            d="M3 49q20-27 24-30m10-8q19-10 28 18m-4 22q-12-13-14-25m36 11-14-16"
            fill="none"
            strokeWidth=".9"
          />
          <path
            d="M-4 46q10-4 34 0l28 5q7 1 6 10l-2 6q-6 3-14-1L-5 55q-3-5 1-9Z"
            fill="#b7b6a1"
            stroke="#d8d4bc"
          />
          <path
            d="m0 53 6-4m4 6 5-5m18 8 5-5m13 8 5-5"
            stroke="#757963"
            strokeWidth=".8"
          />
          <path
            d="m82 36 4-2 3 2 4-1 2 4 3 2-1 4 1 3-4 2-2 4-4-1-3 1-2-3-4-2 1-4-1-3z"
            fill="#bebda7"
            stroke="#d4d1bd"
          />
        </g>
        {/* Parcels and ribbons */}
        {[
          [92, 243, 0.92],
          [69, 251, 0.65],
          [347, 268, 0.73],
        ].map(([x, y, s], i) => (
          <g
            key={i}
            transform={`translate(${x} ${y}) scale(${s})`}
            stroke={i === 0 ? '#c88768' : '#b5c58e'}
            strokeWidth="1.4"
          >
            <path d="m0 0 28-14 40 10-27 16Z" fill="#353b2a" />
            <path
              d="m0 0 41 12v31L0 31Z"
              fill={i === 0 ? '#50392e' : '#2c3525'}
            />
            <path d="m41 12 27-16v32L41 43Z" fill="#22291d" />
            <path
              d="m18 5 28-15 7 2L25 8v30l-7-2z"
              fill={i === 0 ? '#995e45' : '#697751'}
            />
            <path d="m12-6 7-4L60 0v4L53 8z" fill="#687652" />
            <path
              d="M34 1q-19-25-22-12-3 8 22 12 3-20 12-17 9 6-12 17Z"
              fill="none"
              strokeWidth="2"
            />
          </g>
        ))}
      </g>
      <g fontFamily="monospace" fontSize="7" letterSpacing="1" fill="#a3b17c">
        <g stroke="#919d72" fill="none" strokeWidth=".85">
          <path
            d="M101 98H53v18M364 88l24-24h55M316 229l44 5 37-21h42"
            strokeDasharray="3 3"
          />
          <circle cx="101" cy="98" r="2" />
          <circle cx="364" cy="88" r="2" />
          <circle cx="316" cy="229" r="2" />
        </g>
        <text x="47" y="128">
          FIG. 01
        </text>
        <text x="390" y="57">
          NPH—025
        </text>
        <text x="398" y="207">
          LOCK / A
        </text>
      </g>
    </svg>
  )
}
