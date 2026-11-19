import { useId } from 'react'
import { motion, useTransform } from 'motion/react'
import { useK } from './lib.jsx'

/* Silhueta humana estilizada (viewBox -40 -60 280 580). */
const ARMS = {
  stand: ['M54 112 Q36 200 34 292', 'M146 112 Q164 200 166 292'],
  raise: ['M54 112 Q22 40 34 -30', 'M146 112 Q178 40 166 -30'],
  power: ['M54 112 Q20 170 -10 150', 'M146 112 Q180 170 210 150'],
  bottle: ['M54 112 Q36 200 34 292', 'M146 112 Q190 80 190 10'],
  fists: ['M54 112 Q30 190 52 240', 'M146 112 Q170 190 148 240'],
}

export function Figure({ pose = 'stand', fill = '#050507', rim, rimSize = 14, hood = false, cape, eyes, chest, style, width = 200 }) {
  const [la, ra] = ARMS[pose]
  const filter = rim ? `drop-shadow(0 0 ${rimSize}px ${rim}) drop-shadow(0 0 ${rimSize * 2.5}px ${rim})` : undefined
  return (
    <svg viewBox="-40 -60 280 580" width={width} height={(width * 580) / 280} style={{ overflow: 'visible', filter, ...style }}>
      {cape && <path d="M50 108 L-20 515 L220 515 L150 108 Z" fill={cape} />}
      {/* pernas */}
      <path d="M62 245 L138 245 L146 300 L134 505 L108 505 L102 320 L98 320 L92 505 L66 505 L54 300 Z" fill={fill} />
      {/* tronco */}
      <path d="M44 104 Q100 90 156 104 L162 124 L140 252 L60 252 L38 124 Z" fill={fill} />
      {/* braços */}
      <path d={la} stroke={fill} strokeWidth="30" strokeLinecap="round" fill="none" />
      <path d={ra} stroke={fill} strokeWidth="30" strokeLinecap="round" fill="none" />
      {/* pescoço e cabeça */}
      <rect x="88" y="78" width="24" height="26" fill={fill} />
      <ellipse cx="100" cy="50" rx="30" ry="36" fill={fill} />
      {hood && <path d="M58 70 Q60 4 100 2 Q140 4 142 70 L150 112 L50 112 Z" fill={hood === true ? fill : hood} />}
      {hood && <path d="M76 36 Q100 26 124 36 L122 82 Q100 94 78 82 Z" fill="#4a4f55" />}
      {hood && <path d="M82 52 L96 52 M104 52 L118 52" stroke="#9cff7a" strokeWidth="4" />}
      {eyes && (
        <>
          <ellipse cx="88" cy="48" rx="7" ry="3" fill={eyes} />
          <ellipse cx="112" cy="48" rx="7" ry="3" fill={eyes} />
        </>
      )}
      {chest && <circle cx="100" cy="150" r="16" fill={chest} style={{ filter: `drop-shadow(0 0 10px ${chest})` }} />}
    </svg>
  )
}

/* Doutor Destino ajoelhado (pós-créditos). */
export function Kneeling({ fill = '#06070a', cape = '#0d2b18', width = 420 }) {
  const s = { stroke: fill, strokeWidth: 40, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' }
  return (
    <svg viewBox="0 0 320 420" width={width} height={(width * 420) / 320} style={{ overflow: 'visible' }}>
      <path d="M118 110 L60 400 L250 400 L196 110 Z" fill={cape} />
      <path d="M128 228 L112 372 L40 380" {...s} />
      <path d="M186 228 L252 250 L256 380" {...s} />
      <path d="M116 108 L196 108 L204 236 L110 236 Z" fill={fill} />
      <path d="M120 116 Q96 190 104 268" {...s} strokeWidth={28} />
      <path d="M194 116 Q232 170 246 240" {...s} strokeWidth={28} />
      <path d="M112 74 Q114 18 156 16 Q198 18 200 74 L206 118 L106 118 Z" fill={cape} />
      <path d="M132 48 Q156 38 180 48 L178 92 Q156 104 134 92 Z" fill="#4a4f55" />
      <path d="M138 62 L152 62 M160 62 L174 62" stroke="#9cff7a" strokeWidth="4" />
    </svg>
  )
}

/* Garrafa genérica de vodka. */
export function Bottle({ width = 160, glass = '#bfe6ff', liquid = 0.75, glow = '#7cc8ff', label = 'VODKA', capOff, capY, capR }) {
  const u = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 160 420" width={width} height={(width * 420) / 160} style={{ overflow: 'visible', filter: `drop-shadow(0 0 18px ${glow}) drop-shadow(0 0 50px ${glow})` }}>
      <defs>
        <linearGradient id={"glassG"+u} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
          <stop offset=".25" stopColor={glass} stopOpacity=".25" />
          <stop offset=".75" stopColor={glass} stopOpacity=".18" />
          <stop offset="1" stopColor="#ffffff" stopOpacity=".5" />
        </linearGradient>
        <linearGradient id={"liqG"+u} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e9f7ff" stopOpacity=".9" />
          <stop offset="1" stopColor={glow} stopOpacity=".9" />
        </linearGradient>
        <clipPath id={"bodyClip"+u}>
          <path d="M60 40 L100 40 L100 92 Q150 112 150 170 L150 395 Q150 412 132 412 L28 412 Q10 412 10 395 L10 170 Q10 112 60 92 Z" />
        </clipPath>
      </defs>
      <rect x="10" y={412 - 300 * liquid} width="140" height={300 * liquid} fill={`url(#liqG${u})`} clipPath={`url(#bodyClip${u})`} />
      <path d="M60 40 L100 40 L100 92 Q150 112 150 170 L150 395 Q150 412 132 412 L28 412 Q10 412 10 395 L10 170 Q10 112 60 92 Z" fill={`url(#glassG${u})`} stroke="#fff" strokeOpacity=".8" strokeWidth="3" />
      <text x="80" y="250" textAnchor="middle" fontFamily="Bebas Neue" fontSize="44" fill="#0a2a55" letterSpacing="3">{label}</text>
      <text x="80" y="280" textAnchor="middle" fontFamily="Inter" fontSize="13" fill="#0a2a55" letterSpacing="2">MULTIVERSO • 40%</text>
      <path d="M24 150 L24 380" stroke="#fff" strokeOpacity=".7" strokeWidth="6" strokeLinecap="round" />
      {capOff ? (
        <motion.g style={{ y: capY, rotate: capR, originX: '80px', originY: '28px' }}>
          <rect x="56" y="10" width="48" height="34" rx="5" fill="#d8dde3" stroke="#fff" strokeWidth="2" />
        </motion.g>
      ) : (
        <rect x="56" y="10" width="48" height="34" rx="5" fill="#d8dde3" stroke="#fff" strokeWidth="2" />
      )}
    </svg>
  )
}

/* Portal de energia. */
export function Portal({ t, size = 600, open, c1 = '#46b3ff', c2 = '#ffc23d', speed = 1 }) {
  const r1 = useTransform(t, (v) => v * 40 * speed)
  const r2 = useTransform(t, (v) => -v * 65 * speed)
  const r3 = useTransform(t, (v) => v * 110 * speed)
  const gid = `pg${size}${c1.slice(1)}${c2.slice(1)}`
  return (
    <motion.svg viewBox="-300 -300 600 600" width={size} height={size} style={{ overflow: 'visible', scale: open, opacity: open }}>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor="#fff" />
          <stop offset=".35" stopColor={c1} stopOpacity=".9" />
          <stop offset=".7" stopColor={c2} stopOpacity=".35" />
          <stop offset="1" stopColor={c2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="300" fill={`url(#${gid})`} />
      <motion.g style={{ rotate: r1 }}>
        <circle r="250" fill="none" stroke={c2} strokeWidth="10" strokeDasharray="60 22" />
      </motion.g>
      <motion.g style={{ rotate: r2 }}>
        <circle r="205" fill="none" stroke={c1} strokeWidth="16" strokeDasharray="20 14 90 14" />
      </motion.g>
      <motion.g style={{ rotate: r3 }}>
        <circle r="160" fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="4 18" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="-4" y="-275" width="8" height="34" fill={c2} transform={`rotate(${i * 30})`} />
        ))}
      </motion.g>
      <circle r="120" fill="#fff" opacity=".85" />
    </motion.svg>
  )
}

export function Hammer({ width = 360 }) {
  return (
    <svg viewBox="0 0 360 200" width={width} style={{ overflow: 'visible' }}>
      <g transform="rotate(-8 180 120)">
        <rect x="150" y="96" width="190" height="26" rx="10" fill="#5b3a22" />
        <rect x="300" y="92" width="44" height="34" rx="6" fill="#3a2414" />
        <rect x="40" y="40" width="130" height="140" rx="14" fill="#8a929c" />
        <rect x="40" y="40" width="130" height="24" rx="10" fill="#b7c0ca" />
        <path d="M60 90 L150 90 M60 130 L150 130" stroke="#5d646d" strokeWidth="6" />
      </g>
    </svg>
  )
}

export function Shield({ width = 300 }) {
  return (
    <svg viewBox="-150 -150 300 300" width={width} style={{ overflow: 'visible' }}>
      <g transform="scale(1 .42) rotate(-10)">
        <circle r="140" fill="#7c1f22" />
        <circle r="110" fill="#c9cdd2" />
        <circle r="80" fill="#7c1f22" />
        <circle r="52" fill="#1d3570" />
        <path d="M0 -44 L12 -14 L44 -14 L18 6 L28 38 L0 18 L-28 38 L-18 6 L-44 -14 L-12 -14 Z" fill="#e8ecf0" />
        <path d="M-120 -40 L-60 10 L-90 60" stroke="#222" strokeWidth="5" fill="none" />
      </g>
    </svg>
  )
}

export function Web({ width = 320 }) {
  const spokes = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2)
  return (
    <svg viewBox="-160 -160 320 320" width={width} style={{ overflow: 'visible' }}>
      {spokes.map((a, i) => (
        <line key={i} x1="0" y1="0" x2={Math.cos(a) * 150} y2={Math.sin(a) * 150} stroke="#d8dde6" strokeWidth="2" />
      ))}
      {[30, 55, 80, 105, 130].map((r) => (
        <polygon key={r} points={spokes.map((a) => `${Math.cos(a) * r},${Math.sin(a) * r}`).join(' ')} fill="none" stroke="#d8dde6" strokeWidth="2" />
      ))}
      <path d="M-160 60 L160 -40" stroke="#08080a" strokeWidth="18" />
    </svg>
  )
}

/* Máscara do vilão, com rachaduras animadas por pathLength. */
export function DoomMask({ t, crackAt = [], width = 520 }) {
  const cracks = [
    'M260 70 L246 130 L268 170 L240 240 L262 300',
    'M246 130 L196 150 L170 210',
    'M268 170 L330 196 L352 260 L338 320',
    'M240 240 L180 280 L150 360',
    'M262 300 L300 360 L296 430',
    'M330 196 L392 168',
  ]
  return (
    <svg viewBox="0 0 520 600" width={width} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="metal" x1="0" x2="1">
          <stop offset="0" stopColor="#3a3f45" />
          <stop offset=".45" stopColor="#a3abb4" />
          <stop offset=".55" stopColor="#8a929b" />
          <stop offset="1" stopColor="#2a2e33" />
        </linearGradient>
      </defs>
      <path d="M40 600 Q30 140 260 20 Q490 140 480 600 Z" fill="#0f3a20" />
      <path d="M110 120 Q260 40 410 120 L400 420 Q260 520 120 420 Z" fill="url(#metal)" />
      <path d="M160 220 L240 220 L232 240 L168 240 Z M280 220 L360 220 L352 240 L288 240 Z" fill="#050505" />
      <path d="M160 220 L240 220 M280 220 L360 220" stroke="#9cff7a" strokeWidth="5" style={{ filter: 'drop-shadow(0 0 8px #9cff7a)' }} />
      <path d="M260 250 L260 360" stroke="#555b62" strokeWidth="6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={186 + i * 26} y="372" width="10" height="56" rx="3" fill="#202326" />
      ))}
      {cracks.map((d, i) => (
        <Crack key={i} t={t} d={d} at={crackAt[i % crackAt.length] ?? 0} />
      ))}
    </svg>
  )
}

function Crack({ t, d, at }) {
  const pathLength = useK(t, [at, at + 0.35], [0, 1])
  return (
    <>
      <motion.path d={d} stroke="#9cff7a" strokeWidth="10" fill="none" strokeLinejoin="round" style={{ pathLength, opacity: 0.55, filter: 'blur(6px)' }} />
      <motion.path d={d} stroke="#0b0b0b" strokeWidth="4" fill="none" strokeLinejoin="round" style={{ pathLength }} />
    </>
  )
}

/* Lâmina de tequila. */
export function Blade({ color = '#c6ff3d', rotate = 0, width = 120 }) {
  return (
    <svg viewBox="0 0 60 400" width={width} style={{ overflow: 'visible', transform: `rotate(${rotate}deg)`, filter: `drop-shadow(0 0 14px ${color}) drop-shadow(0 0 40px ${color})` }}>
      <path d="M30 0 L48 40 L44 290 L16 290 L12 40 Z" fill="#f4ffd6" />
      <path d="M30 10 L30 285" stroke={color} strokeWidth="4" />
      <rect x="0" y="290" width="60" height="14" rx="4" fill="#3b2a12" />
      <rect x="22" y="304" width="16" height="80" rx="5" fill="#5b3a1a" />
      <circle cx="30" cy="392" r="10" fill={color} />
    </svg>
  )
}
