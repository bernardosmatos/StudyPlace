import { rng, ramp, clamp01, lerp } from './lib.jsx'

const TAU = Math.PI * 2

/* ---------- Campo de batalha ---------- */
const ruinRand = rng(42)
const RUINS_FAR = []
const RUINS_NEAR = []
{
  let x = -20
  while (x < 1960) {
    const w = 40 + ruinRand() * 120
    const h = 80 + ruinRand() * 260
    RUINS_FAR.push({ x, w, h, cut: ruinRand(), cut2: ruinRand() })
    x += w + ruinRand() * 30
  }
  x = -40
  while (x < 1980) {
    const w = 80 + ruinRand() * 200
    const h = 40 + ruinRand() * 160
    RUINS_NEAR.push({ x, w, h, cut: ruinRand(), cut2: ruinRand() })
    x += w + ruinRand() * 80
  }
}
const EMBERS = Array.from({ length: 140 }, (_, i) => {
  const r = rng(1000 + i)
  return { x: r() * 1920, s: 0.03 + r() * 0.08, sway: r() * 40, ph: r(), size: 1 + r() * 3.5, hue: 15 + r() * 30 }
})
const SMOKE = Array.from({ length: 22 }, (_, i) => {
  const r = rng(2000 + i)
  return { x: r() * 2200 - 140, y: 620 + r() * 420, r: 160 + r() * 260, v: 8 + r() * 25, a: 0.05 + r() * 0.09 }
})

function drawRuins(ctx, list, base, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(-50, 1080)
  for (const b of list) {
    const top = base - b.h
    ctx.lineTo(b.x, base)
    ctx.lineTo(b.x, top + b.cut * 40)
    ctx.lineTo(b.x + b.w * 0.4, top)
    ctx.lineTo(b.x + b.w * 0.55, top + 30 + b.cut2 * 60)
    ctx.lineTo(b.x + b.w * 0.8, top + 10)
    ctx.lineTo(b.x + b.w, top + b.cut2 * 50)
    ctx.lineTo(b.x + b.w, base)
  }
  ctx.lineTo(1970, 1080)
  ctx.closePath()
  ctx.fill()
}

/**
 * opts: { sky: [top, mid, horizon], lightning, embers, smoke, horizonGlow (0..1), glowColor }
 */
export function drawBattlefield(ctx, v, w, h, o = {}) {
  const sky = o.sky || ['#07040a', '#2a0b10', '#6b1a12']
  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, sky[0])
  g.addColorStop(0.55, sky[1])
  g.addColorStop(0.78, sky[2])
  g.addColorStop(1, '#050304')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  // relâmpagos
  if (o.lightning) {
    const k = Math.floor(v * 1.3)
    const r = rng(k * 7 + 3)
    const phase = v * 1.3 - k
    if (r() < 0.55 && phase < 0.12) {
      const a = (1 - phase / 0.12) * 0.35 * o.lightning
      ctx.fillStyle = `rgba(255,220,230,${a})`
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = `rgba(255,240,255,${a * 2.4})`
      ctx.lineWidth = 3
      ctx.beginPath()
      let x = 200 + r() * 1500
      let y = 0
      ctx.moveTo(x, y)
      while (y < 520) {
        x += (r() - 0.5) * 90
        y += 30 + r() * 50
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }

  // brilho do horizonte (portal)
  if (o.horizonGlow) {
    const hg = ctx.createRadialGradient(w / 2, 700, 10, w / 2, 700, 900)
    const c = o.glowColor || '120,190,255'
    hg.addColorStop(0, `rgba(255,255,255,${o.horizonGlow})`)
    hg.addColorStop(0.15, `rgba(${c},${0.8 * o.horizonGlow})`)
    hg.addColorStop(1, `rgba(${c},0)`)
    ctx.fillStyle = hg
    ctx.fillRect(0, 0, w, h)
  }

  drawRuins(ctx, RUINS_FAR, 760, '#1a0a0c')
  drawRuins(ctx, RUINS_NEAR, 860, '#0b0506')
  ctx.fillStyle = '#050203'
  ctx.fillRect(0, 860, w, h - 860)

  // fumaça
  if (o.smoke !== 0) {
    for (const s of SMOKE) {
      const x = ((s.x + v * s.v) % 2300) - 200
      const rg = ctx.createRadialGradient(x, s.y, 0, x, s.y, s.r)
      rg.addColorStop(0, `rgba(60,40,40,${s.a * (o.smoke ?? 1)})`)
      rg.addColorStop(1, 'rgba(60,40,40,0)')
      ctx.fillStyle = rg
      ctx.fillRect(x - s.r, s.y - s.r, s.r * 2, s.r * 2)
    }
  }

  // brasas
  if (o.embers !== 0) {
    ctx.globalCompositeOperation = 'lighter'
    for (const e of EMBERS) {
      const p = (e.ph + v * e.s) % 1
      const y = 1100 - p * 1150
      const x = e.x + Math.sin(v * 1.3 + e.ph * 10) * e.sway
      const a = Math.sin(p * Math.PI) * (o.embers ?? 1)
      ctx.fillStyle = `hsla(${e.hue},100%,60%,${a})`
      ctx.beginPath()
      ctx.arc(x, y, e.size, 0, TAU)
      ctx.fill()
    }
    ctx.globalCompositeOperation = 'source-over'
  }
}

/* ---------- Fumaça densa (pós-explosão) ---------- */
const DENSE = Array.from({ length: 40 }, (_, i) => {
  const r = rng(3000 + i)
  return { x: r() * 1920, y: r() * 1080, r: 200 + r() * 380, vx: (r() - 0.5) * 30, vy: -5 - r() * 15, ph: r() * TAU }
})
export function drawSmoke(ctx, v, w, h, amount = 1, tint = '120,120,125') {
  for (const s of DENSE) {
    const x = s.x + v * s.vx
    const y = s.y + v * s.vy
    const r = s.r * (1 + 0.05 * Math.sin(v + s.ph))
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r)
    rg.addColorStop(0, `rgba(${tint},${0.22 * amount})`)
    rg.addColorStop(1, `rgba(${tint},0)`)
    ctx.fillStyle = rg
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
}

/* ---------- Bolhas (GLUG) ---------- */
const BUBBLES = Array.from({ length: 90 }, (_, i) => {
  const r = rng(4000 + i)
  return { x: r() * 1920, s: 0.15 + r() * 0.35, size: 6 + r() * 34, ph: r(), wob: r() * 30 }
})
export function drawBubbles(ctx, v, w, h, amount = 1, color = '200,235,255') {
  ctx.lineWidth = 3
  for (const b of BUBBLES) {
    const p = (b.ph + v * b.s) % 1
    const y = h + 60 - p * (h + 120)
    const x = b.x + Math.sin(v * 3 + b.ph * 20) * b.wob
    const a = Math.min(1, Math.sin(p * Math.PI) * 1.6) * amount
    ctx.strokeStyle = `rgba(${color},${a * 0.8})`
    ctx.fillStyle = `rgba(${color},${a * 0.12})`
    ctx.beginPath()
    ctx.arc(x, y, b.size, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.fillStyle = `rgba(255,255,255,${a * 0.8})`
    ctx.beginPath()
    ctx.arc(x - b.size * 0.35, y - b.size * 0.35, b.size * 0.18, 0, TAU)
    ctx.fill()
  }
}

/* ---------- Fogo ---------- */
const FLAMES = Array.from({ length: 260 }, (_, i) => {
  const r = rng(5000 + i)
  return { x: r(), s: 0.5 + r() * 0.9, ph: r(), size: 30 + r() * 70, sway: r() * 60 }
})
export function drawFire(ctx, v, w, h, o = {}) {
  const cx = o.cx ?? w / 2
  const spread = o.spread ?? w * 0.9
  const height = o.height ?? h * 0.9
  const base = o.base ?? h + 40
  const amt = o.amount ?? 1
  ctx.globalCompositeOperation = 'lighter'
  for (const f of FLAMES) {
    const p = (f.ph + v * f.s) % 1
    const x = cx + (f.x - 0.5) * spread * (1 - p * 0.6) + Math.sin(v * 4 + f.ph * 30) * f.sway * p
    const y = base - p * height
    const size = f.size * (1 - p * 0.7)
    const a = (1 - p) * 0.35 * amt
    const hue = lerp(50, 8, p)
    const rg = ctx.createRadialGradient(x, y, 0, x, y, size)
    rg.addColorStop(0, `hsla(${hue},100%,${lerp(85, 50, p)}%,${a})`)
    rg.addColorStop(1, `hsla(${hue},100%,50%,0)`)
    ctx.fillStyle = rg
    ctx.fillRect(x - size, y - size, size * 2, size * 2)
  }
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Gelo / cristal ---------- */
const SNOW = Array.from({ length: 160 }, (_, i) => {
  const r = rng(6000 + i)
  return { a: r() * TAU, d: r(), s: 0.05 + r() * 0.15, size: 1 + r() * 3 }
})
export function drawIce(ctx, v, w, h, o = {}) {
  const cx = o.cx ?? w / 2
  const cy = o.cy ?? h / 2
  const R = o.r ?? 340
  const grow = o.grow ?? 1
  // halo
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5)
  rg.addColorStop(0, 'rgba(120,200,255,.35)')
  rg.addColorStop(1, 'rgba(20,60,140,0)')
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, w, h)
  // floco
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(v * 0.15)
  ctx.globalCompositeOperation = 'lighter'
  ctx.strokeStyle = 'rgba(170,225,255,.85)'
  ctx.shadowColor = '#46b3ff'
  ctx.shadowBlur = 20
  ctx.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    ctx.save()
    ctx.rotate((i / 6) * TAU)
    const L = R * grow
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -L)
    ctx.stroke()
    ctx.lineWidth = 5
    for (const k of [0.35, 0.6, 0.82]) {
      const bl = L * (0.32 - k * 0.18)
      ctx.beginPath()
      ctx.moveTo(0, -L * k)
      ctx.lineTo(bl, -L * k - bl)
      ctx.moveTo(0, -L * k)
      ctx.lineTo(-bl, -L * k - bl)
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.shadowBlur = 0
  ctx.restore()
  // neve em espiral
  ctx.globalCompositeOperation = 'lighter'
  for (const s of SNOW) {
    const p = (s.d + v * s.s) % 1
    const ang = s.a + v * 0.4
    const d = p * Math.max(w, h) * 0.7
    const a = Math.sin(p * Math.PI)
    ctx.fillStyle = `rgba(210,240,255,${a})`
    ctx.beginPath()
    ctx.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, s.size, 0, TAU)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Raios giratórios (garrafa primordial) ---------- */
export function drawRays(ctx, v, w, h, o = {}) {
  const cx = o.cx ?? w / 2
  const cy = o.cy ?? h / 2
  const n = o.n ?? 18
  const color = o.color ?? '255,200,80'
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(v * (o.speed ?? 0.25))
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU
    const a1 = a0 + (TAU / n) * 0.45
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1100)
    g.addColorStop(0, `rgba(${color},${0.5 * (o.amount ?? 1)})`)
    g.addColorStop(1, `rgba(${color},0)`)
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, 1100, a0, a1)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Ondas de vinho ---------- */
export function drawWine(ctx, v, w, h, o = {}) {
  const bg = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7)
  bg.addColorStop(0, 'rgba(120,10,40,.55)')
  bg.addColorStop(1, 'rgba(20,0,8,0)')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'
  for (let k = 0; k < 9; k++) {
    const yb = h * 0.2 + k * (h * 0.075)
    ctx.strokeStyle = `rgba(${200 + k * 5},${20 + k * 6},${60 + k * 4},${0.18 + 0.05 * (k % 3)})`
    ctx.lineWidth = 10 + (k % 3) * 8
    ctx.beginPath()
    for (let x = -20; x <= w + 20; x += 16) {
      const y = yb + Math.sin(x * 0.006 + v * (1.2 + k * 0.15) + k) * 60 + Math.sin(x * 0.013 - v * 2 + k * 2) * 22
      if (x === -20) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  // relógio distorcido (espaço-tempo)
  ctx.save()
  ctx.translate(o.cx ?? w / 2, o.cy ?? h / 2)
  ctx.strokeStyle = 'rgba(255,120,150,.35)'
  ctx.lineWidth = 3
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU + v * 0.3
    const r1 = 360 + Math.sin(v * 2 + i) * 10
    const r2 = r1 + (i % 5 === 0 ? 40 : 16)
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1)
    ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
    ctx.stroke()
  }
  ctx.rotate(v * 2.5)
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, -300)
  ctx.stroke()
  ctx.rotate(-v * 2.2)
  ctx.lineWidth = 12
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, -200)
  ctx.stroke()
  ctx.restore()
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Listras de tigre + linhas de velocidade ---------- */
const SPEED = Array.from({ length: 70 }, (_, i) => {
  const r = rng(7000 + i)
  return { y: r(), len: 100 + r() * 400, s: 1.5 + r() * 3, ph: r() }
})
export function drawTiger(ctx, v, w, h, o = {}) {
  ctx.save()
  ctx.beginPath()
  ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.46, 0, TAU)
  ctx.clip()
  const g = ctx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#ff8c1a')
  g.addColorStop(1, '#c24e00')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#120800'
  for (let i = -6; i < 16; i++) {
    const x0 = i * 110 + ((v * 160) % 110)
    ctx.beginPath()
    ctx.moveTo(x0, 0)
    ctx.quadraticCurveTo(x0 + 70, h * 0.3, x0 + 10, h * 0.5)
    ctx.quadraticCurveTo(x0 + 80, h * 0.7, x0 + 30, h)
    ctx.lineTo(x0 + 70, h)
    ctx.quadraticCurveTo(x0 + 120, h * 0.7, x0 + 50, h * 0.5)
    ctx.quadraticCurveTo(x0 + 110, h * 0.3, x0 + 40, 0)
    ctx.fill()
  }
  // olhos do tigre
  const blink = o.eyes ?? 1
  for (const sx of [-1, 1]) {
    const ex = w / 2 + sx * 170
    const ey = h * 0.36
    const rg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 120)
    rg.addColorStop(0, `rgba(230,255,120,${blink})`)
    rg.addColorStop(1, 'rgba(230,255,120,0)')
    ctx.fillStyle = rg
    ctx.fillRect(ex - 120, ey - 120, 240, 240)
    ctx.fillStyle = `rgba(210,255,60,${blink})`
    ctx.beginPath()
    ctx.ellipse(ex, ey, 70, 34 * blink + 0.1, sx * 0.25, 0, TAU)
    ctx.fill()
    ctx.fillStyle = '#000'
    ctx.beginPath()
    ctx.ellipse(ex, ey, 10, 30 * blink + 0.1, 0, 0, TAU)
    ctx.fill()
  }
  ctx.restore()
  // linhas de velocidade
  ctx.globalCompositeOperation = 'lighter'
  for (const s of SPEED) {
    const p = (s.ph + v * s.s) % 1
    const x = w + 200 - p * (w + 800)
    ctx.strokeStyle = `rgba(220,255,120,${0.5 * Math.sin(p * Math.PI) * (o.speed ?? 1)})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x, s.y * h)
    ctx.lineTo(x + s.len, s.y * h)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- HUD da armadura GIN-3000 ---------- */
export function drawGin(ctx, v, w, h, o = {}) {
  const cx = o.cx ?? w / 2
  const cy = o.cy ?? h / 2
  const c = '61,255,192'
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 520)
  rg.addColorStop(0, `rgba(${c},.25)`)
  rg.addColorStop(1, `rgba(${c},0)`)
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, w, h)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = `rgba(${c},.8)`
  const rings = [
    [430, 2, 0.2, [6, 10]],
    [390, 10, -0.35, [80, 30]],
    [340, 3, 0.6, [2, 8]],
    [300, 6, -0.9, [140, 40, 20, 40]],
  ]
  for (const [r, lw, sp, dash] of rings) {
    ctx.save()
    ctx.rotate(v * sp)
    ctx.lineWidth = lw
    ctx.setLineDash(dash)
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, TAU)
    ctx.stroke()
    ctx.restore()
  }
  ctx.setLineDash([])
  // retícula
  ctx.lineWidth = 2
  ctx.strokeStyle = `rgba(${c},.6)`
  for (const a of [0, 1, 2, 3]) {
    ctx.save()
    ctx.rotate(a * (TAU / 4) + 0.785)
    ctx.beginPath()
    ctx.moveTo(0, -470)
    ctx.lineTo(0, -520)
    ctx.stroke()
    ctx.restore()
  }
  // varredura
  ctx.rotate(v * 1.8)
  const sg = ctx.createLinearGradient(0, 0, 440, 0)
  sg.addColorStop(0, `rgba(${c},.0)`)
  sg.addColorStop(1, `rgba(${c},.35)`)
  ctx.fillStyle = sg
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.arc(0, 0, 440, -0.35, 0)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  // dados
  ctx.font = '22px "Bebas Neue"'
  ctx.fillStyle = `rgba(${c},.8)`
  const lines = ['GIN-3000 // ONLINE', `REATOR: ${(92 + Math.sin(v * 3) * 6).toFixed(1)}%`, `ZIMBRO: ${(v * 37 % 100).toFixed(0)} PPM`, 'TÔNICA: ESTÁVEL']
  lines.forEach((l, i) => ctx.fillText(l, 30, 60 + i * 30))
}

/* ---------- Feixes do golpe combinado ---------- */
export function drawBeams(ctx, v, w, h, k) {
  // k: 0..1 progresso dos feixes até o centro
  const cx = w / 2
  const cy = h * 0.5
  const srcs = [
    [0, h * 0.15, '70,179,255'],
    [w, h * 0.15, '255,194,61'],
    [0, h * 0.95, '224,35,78'],
    [w, h * 0.95, '61,255,150'],
  ]
  ctx.globalCompositeOperation = 'lighter'
  for (const [sx, sy, c] of srcs) {
    const ex = lerp(sx, cx, k)
    const ey = lerp(sy, cy, k)
    for (const [lw, a] of [[90, 0.12], [44, 0.3], [16, 0.9], [5, 1]]) {
      ctx.strokeStyle = lw < 10 ? `rgba(255,255,255,${a})` : `rgba(${c},${a})`
      ctx.lineWidth = lw * (1 + 0.15 * Math.sin(v * 40 + lw))
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(ex, ey)
      ctx.stroke()
    }
  }
  if (k > 0.98) {
    const r = 160 + Math.sin(v * 30) * 20
    const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2)
    rg.addColorStop(0, 'rgba(255,255,255,1)')
    rg.addColorStop(0.3, 'rgba(255,240,200,.8)')
    rg.addColorStop(1, 'rgba(255,200,120,0)')
    ctx.fillStyle = rg
    ctx.fillRect(0, 0, w, h)
  }
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Explosão em anéis ---------- */
export function drawBlast(ctx, v, w, h, k, cx = w / 2, cy = h / 2) {
  if (k <= 0 || k >= 1) return
  ctx.globalCompositeOperation = 'lighter'
  const cols = ['70,179,255', '255,194,61', '224,35,78', '61,255,150']
  cols.forEach((c, i) => {
    const r = Math.pow(k, 0.6) * (1300 + i * 140)
    ctx.strokeStyle = `rgba(${c},${(1 - k) * 0.9})`
    ctx.lineWidth = 60 * (1 - k) + 6
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, TAU)
    ctx.stroke()
  })
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1400 * Math.pow(k, 0.5))
  rg.addColorStop(0, `rgba(255,255,255,${1 - k})`)
  rg.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = rg
  ctx.fillRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Onda de energia verde do vilão ---------- */
export function drawDoomWave(ctx, v, w, h, k, cx, cy) {
  if (k <= 0 || k >= 1) return
  ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 3; i++) {
    const kk = clamp01(k - i * 0.08)
    if (kk <= 0) continue
    const r = Math.pow(kk, 0.7) * 2200
    ctx.strokeStyle = `rgba(120,255,100,${(1 - kk) * 0.8})`
    ctx.lineWidth = 120 * (1 - kk) + 8
    ctx.beginPath()
    ctx.ellipse(cx, cy, r, r * 0.45, 0, 0, TAU)
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Orbe de energia ---------- */
export function drawOrb(ctx, v, cx, cy, r, color = '120,255,100') {
  if (r <= 1) return
  ctx.globalCompositeOperation = 'lighter'
  const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3)
  rg.addColorStop(0, 'rgba(255,255,255,1)')
  rg.addColorStop(0.2, `rgba(${color},.9)`)
  rg.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = rg
  ctx.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6)
  // arcos elétricos
  const rr = rng(Math.floor(v * 20))
  ctx.strokeStyle = 'rgba(200,255,190,.9)'
  ctx.lineWidth = 3
  for (let i = 0; i < 6; i++) {
    let a = rr() * TAU
    let d = r * 0.6
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d)
    for (let s = 0; s < 6; s++) {
      a += (rr() - 0.5) * 0.6
      d += r * 0.35
      ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d)
    }
    ctx.stroke()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/* ---------- Dimensão desconhecida ---------- */
const DEBRIS = Array.from({ length: 50 }, (_, i) => {
  const r = rng(8000 + i)
  return { x: r() * 1920, y: r() * 1080, s: 4 + r() * 22, rot: r() * TAU, vr: (r() - 0.5) * 0.4, vy: (r() - 0.5) * 8, d: 0.3 + r() * 0.7 }
})
const STARS = Array.from({ length: 220 }, (_, i) => {
  const r = rng(9000 + i)
  return { x: r() * 1920, y: r() * 1080, s: r() * 2, ph: r() * TAU }
})
export function drawVoid(ctx, v, w, h, o = {}) {
  const g = ctx.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, w * 0.8)
  g.addColorStop(0, o.core || '#2a0d3a')
  g.addColorStop(0.6, '#0b0412')
  g.addColorStop(1, '#020104')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  for (const s of STARS) {
    ctx.fillStyle = `rgba(220,200,255,${0.3 + 0.3 * Math.sin(v * 2 + s.ph)})`
    ctx.fillRect(s.x, s.y, s.s, s.s)
  }
  ctx.fillStyle = '#0d0714'
  for (const d of DEBRIS) {
    ctx.save()
    ctx.translate(d.x + Math.sin(v * 0.2 + d.rot) * 20, d.y + v * d.vy)
    ctx.rotate(d.rot + v * d.vr)
    ctx.globalAlpha = d.d
    ctx.fillRect(-d.s, -d.s * 0.6, d.s * 2, d.s * 1.2)
    ctx.restore()
  }
  ctx.globalAlpha = 1
}

export { ramp, clamp01, lerp }
