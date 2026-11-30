import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { celesta, magicSparkle, sleighBells } from './audio'

const heroOrnaments = [
  { cx: 170, cy: 130, r: 10, color: '#d93848', note: 523.25 },
  { cx: 215, cy: 158, r: 11, color: '#f3c668', note: 587.33 },
  { cx: 146, cy: 192, r: 11.5, color: '#e6b85c', note: 659.25 },
  { cx: 202, cy: 206, r: 12, color: '#c92a3e', note: 698.46 },
  { cx: 244, cy: 224, r: 10.5, color: '#4db38b', note: 783.99 },
  { cx: 132, cy: 256, r: 12.5, color: '#c92a3e', note: 880.0 },
  { cx: 186, cy: 266, r: 12, color: '#f4ca72', note: 987.77 },
  { cx: 252, cy: 274, r: 12, color: '#d93848', note: 1046.5 },
]

const fairyBulbs = [
  [180, 108],
  [208, 122],
  [162, 152],
  [196, 166],
  [230, 180],
  [144, 212],
  [178, 224],
  [218, 232],
  [254, 240],
  [118, 274],
  [158, 286],
  [206, 292],
  [248, 294],
  [280, 282],
]

export default function ChristmasTreeHero({
  sound = true,
  litRatio = 1,
  caption = 'Tap any ornament or star to chime',
}: {
  sound?: boolean
  litRatio?: number
  caption?: string
}) {
  const [burst, setBurst] = useState(0)
  const [ringing, setRinging] = useState<number | null>(null)
  const litCount = Math.round(heroOrnaments.length * litRatio)

  function tapOrnament(idx: number, hz: number) {
    setRinging(idx)
    if (sound) celesta(hz, 0.85, 0, 0.11)
    window.setTimeout(() => setRinging((c) => (c === idx ? null : c)), 450)
  }

  function sparkleAll() {
    setBurst((b) => b + 1)
    if (sound) {
      magicSparkle()
      sleighBells(0.8, 0.25)
    }
  }

  return (
    <figure className={'tree-showcase ' + (burst > 0 ? 'has-sparkle' : '')}>
      <div className="tree-hearth-glow" aria-hidden="true" />
      <svg
        className="tree-svg"
        viewBox="0 0 380 410"
        role="img"
        aria-label="An illuminated Christmas tree with glowing golden ornaments, fairy lights, a North Star topper, and wrapped Secret Santa gifts underneath"
      >
        <defs>
          <radialGradient id="starAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#f5c663" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#f5c663" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="hearthBg" cx="50%" cy="62%" r="54%">
            <stop offset="0%" stopColor="#285c49" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#123127" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#091b16" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="pineDark" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1f5c43" />
            <stop offset="100%" stopColor="#0d3124" />
          </linearGradient>
          <linearGradient id="pineMid" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2b7354" />
            <stop offset="100%" stopColor="#124030" />
          </linearGradient>
          <linearGradient id="goldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff8d6" />
            <stop offset="50%" stopColor="#f4c763" />
            <stop offset="100%" stopColor="#c58b32" />
          </linearGradient>
          <linearGradient id="giftRed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d93b4d" />
            <stop offset="100%" stopColor="#8d1c2b" />
          </linearGradient>
          <linearGradient id="giftGreen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2c7a5c" />
            <stop offset="100%" stopColor="#154735" />
          </linearGradient>
          <linearGradient id="giftGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5d182" />
            <stop offset="100%" stopColor="#b88435" />
          </linearGradient>
        </defs>

        {/* Soft halo & snowy hearth rug */}
        <circle cx="190" cy="215" r="175" fill="url(#hearthBg)" />
        <ellipse cx="190" cy="364" rx="142" ry="26" fill="#0d261e" opacity="0.7" />
        <ellipse cx="190" cy="360" rx="122" ry="18" fill="#e9f2ee" opacity="0.16" />

        {/* Tree trunk */}
        <rect x="172" y="305" width="36" height="52" rx="5" fill="#593722" />
        <rect x="178" y="305" width="10" height="52" fill="#73492e" opacity="0.55" />

        {/* Layered snow-dusted pine boughs (4 lush tiers) */}
        <path
          d="M190 198 L72 318 Q130 330 190 322 Q250 330 308 318 Z"
          fill="url(#pineDark)"
        />
        <path
          d="M190 152 L92 260 Q142 272 190 264 Q238 272 288 260 Z"
          fill="url(#pineMid)"
        />
        <path
          d="M190 108 L114 202 Q154 214 190 206 Q226 214 266 202 Z"
          fill="url(#pineDark)"
        />
        <path
          d="M190 66 L138 144 Q166 154 190 148 Q214 154 242 144 Z"
          fill="url(#pineMid)"
        />

        {/* Soft snow frosting on branch tips */}
        <path
          d="M138 144 Q166 152 190 146 Q214 152 242 144 Q216 140 190 139 Q164 140 138 144 Z"
          fill="#eef7f4"
          opacity="0.32"
        />
        <path
          d="M114 202 Q154 212 190 205 Q226 212 266 202 Q228 197 190 196 Q152 197 114 202 Z"
          fill="#eef7f4"
          opacity="0.28"
        />
        <path
          d="M92 260 Q142 270 190 263 Q238 270 288 260 Q242 254 190 253 Q138 254 92 260 Z"
          fill="#eef7f4"
          opacity="0.25"
        />

        {/* Golden garland swags */}
        <g
          fill="none"
          stroke="#f3cb77"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity={litRatio > 0.1 ? 0.82 : 0.25}
        >
          <path d="M150 130 Q190 152 232 134" />
          <path d="M126 184 Q190 214 256 188" />
          <path d="M104 242 Q190 278 276 244" />
          <path d="M84 298 Q190 332 296 298" />
        </g>

        {/* Twinkling fairy-light bulbs */}
        {fairyBulbs.map(([x, y], i) => (
          <g key={i} className="tree-fairy-bulb" style={{ animationDelay: (i % 5) * 0.42 + 's' }}>
            <circle cx={x} cy={y} r="7.5" fill="#ffd984" opacity="0.26" />
            <circle cx={x} cy={y} r="2.8" fill="#fff3c4" />
          </g>
        ))}

        {/* Interactive hanging ornaments */}
        {heroOrnaments.map((o, idx) => {
          const isLit = idx < litCount
          const isRinging = ringing === idx
          return (
            <g
              key={idx}
              className={'hero-ornament ' + (isRinging ? 'is-ringing' : '')}
              role="button"
              tabIndex={0}
              aria-label={`Chime ornament ${idx + 1}`}
              onClick={() => tapOrnament(idx, o.note)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  tapOrnament(idx, o.note)
                }
              }}
            >
              {isLit && (
                <circle
                  cx={o.cx}
                  cy={o.cy}
                  r={o.r + 7}
                  fill={o.color}
                  opacity={isRinging ? 0.55 : 0.22}
                />
              )}
              <rect
                x={o.cx - 2.5}
                y={o.cy - o.r - 3}
                width="5"
                height="4"
                rx="1"
                fill="#e9c173"
              />
              <circle
                cx={o.cx}
                cy={o.cy}
                r={o.r}
                fill={isLit ? o.color : '#2b473d'}
                stroke="#fce4ac"
                strokeWidth="1.2"
              />
              <circle
                cx={o.cx - o.r * 0.32}
                cy={o.cy - o.r * 0.32}
                r={o.r * 0.26}
                fill="#ffffff"
                opacity="0.55"
              />
            </g>
          )
        })}

        {/* Radiant North Star Topper */}
        <g
          className="tree-star-btn"
          role="button"
          tabIndex={0}
          aria-label="Sparkle the Christmas tree star"
          onClick={sparkleAll}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              sparkleAll()
            }
          }}
        >
          <circle
            cx="190"
            cy="52"
            r="44"
            fill="url(#starAura)"
            className="star-aura-pulse"
          />
          <path
            d="M190 22 L197 42 L218 42 L201 55 L207 75 L190 63 L173 75 L179 55 L162 42 L183 42 Z"
            fill="url(#goldStar)"
            stroke="#fff7d4"
            strokeWidth="1.4"
          />
        </g>

        {/* Wrapped Secret Santa Presents Under the Tree */}
        <g transform="translate(88 318)">
          <rect width="58" height="44" rx="4" fill="url(#giftRed)" />
          <rect x="24" width="10" height="44" fill="#f7d689" />
          <rect y="16" width="58" height="9" fill="#f7d689" />
          <path d="M29 0 C18 -14, 6 -4, 24 0 M29 0 C40 -14, 52 -4, 34 0" fill="none" stroke="#f7d689" strokeWidth="3.2" />
        </g>
        <g transform="translate(154 328)">
          <rect width="74" height="40" rx="5" fill="url(#giftGold)" />
          <rect x="32" width="10" height="40" fill="#a82436" />
          <rect y="15" width="74" height="8" fill="#a82436" />
          <path d="M37 0 C24 -15, 14 -3, 33 0 M37 0 C50 -15, 60 -3, 41 0" fill="none" stroke="#c82d42" strokeWidth="3.2" />
        </g>
        <g transform="translate(238 320)">
          <rect width="54" height="42" rx="4" fill="url(#giftGreen)" />
          <rect x="22" width="10" height="42" fill="#f5d080" />
          <rect y="16" width="54" height="8" fill="#f5d080" />
          <path d="M27 0 C16 -12, 8 -3, 23 0 M27 0 C38 -12, 46 -3, 31 0" fill="none" stroke="#f5d080" strokeWidth="3" />
        </g>

        {/* Sparkle burst overlay on star click */}
        {burst > 0 && (
          <g key={burst} className="tree-burst-sparks" aria-hidden="true">
            {[
              [120, 96],
              [262, 102],
              [95, 185],
              [286, 178],
              [142, 60],
              [238, 62],
              [78, 265],
              [302, 262],
            ].map(([x, y], i) => (
              <text
                key={i}
                x={x}
                y={y}
                fill="#ffe59b"
                fontSize="16"
                textAnchor="middle"
              >
                ✦
              </text>
            ))}
          </g>
        )}
      </svg>

      <figcaption className="tree-showcase-foot">
        <button type="button" className="tree-sparkle-btn" onClick={sparkleAll}>
          <Sparkles size={15} /> {caption}
        </button>
      </figcaption>
    </figure>
  )
}
