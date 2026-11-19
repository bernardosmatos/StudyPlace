import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  motion,
  motionValue,
  useMotionValueEvent,
  useTransform,
  cubicBezier,
  backOut,
} from 'motion/react'

/* ------------------------------------------------------------------ *
 * Relógio global: TODA a animação deriva deste MotionValue. Isso
 * permite tocar em tempo real (preview) ou renderizar quadro a quadro.
 * ------------------------------------------------------------------ */
export const time = motionValue(0)

export const E = {
  out: cubicBezier(0.16, 1, 0.3, 1),
  in: cubicBezier(0.7, 0, 0.84, 0),
  inOut: cubicBezier(0.65, 0, 0.35, 1),
  back: backOut,
  lin: (v) => v,
}

/** Tempo local de uma cena (síncrono com o relógio global). */
export function useLocalTime(start) {
  const local = useMemo(() => motionValue(time.get() - start), [start])
  useMotionValueEvent(time, 'change', (v) => local.set(v - start))
  return local
}

/** Interpolação com clamp. */
export function useK(t, input, output, ease) {
  return useTransform(t, input, output, { clamp: true, ease })
}

/** Janela de opacidade a..b com fade-in/out. */
export function useWin(t, a, b, fi = 0.35, fo = 0.35) {
  return useTransform(t, [a, a + Math.max(fi, 0.01), b - Math.max(fo, 0.01), b], [0, 1, 1, 0], {
    clamp: true,
  })
}

export function useVisible(t, a, b, shown = 'block') {
  return useTransform(t, (v) => (v < a || v > b ? 'none' : shown))
}

/** PRNG determinístico. */
export function rng(seed = 1) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const clamp01 = (v) => Math.max(0, Math.min(1, v))
export const ramp = (v, a, b) => clamp01((v - a) / (b - a))
export const lerp = (a, b, k) => a + (b - a) * k

/** Pseudo-ruído suave para tremores de câmera. */
export function wobble(v, seed = 0) {
  return (
    Math.sin(v * 71.3 + seed) * 0.5 +
    Math.sin(v * 131.7 + seed * 2.1) * 0.3 +
    Math.sin(v * 37.1 + seed * 3.3) * 0.2
  )
}

/**
 * Componente genérico: cada chave de `k` é [entrada, saída, ease?].
 * Ex.: k={{ opacity: [[0, 1], [0, 1]], y: [[0, 1], [40, 0], E.out] }}
 */
export function A({ t, k = {}, e, style, children, as = 'div', ...rest }) {
  const mv = {}
  for (const key of Object.keys(k)) {
    const [inp, out, ease] = k[key]
    // eslint-disable-next-line react-hooks/rules-of-hooks
    mv[key] = useTransform(t, inp, out, { clamp: true, ease: ease || e })
  }
  const Comp = motion[as]
  return (
    <Comp style={{ ...style, ...mv }} {...rest}>
      {children}
    </Comp>
  )
}

/** Mostra filhos somente na janela a..b, com fade. */
export function Win({ t, a, b, fi = 0.35, fo = 0.35, style, children, className }) {
  const opacity = useWin(t, a, b, fi, fo)
  const display = useVisible(t, a, b)
  return (
    <motion.div className={className} style={{ position: 'absolute', inset: 0, ...style, opacity, display }}>
      {children}
    </motion.div>
  )
}

/** Canvas redesenhado a cada mudança de tempo. */
export function Canvas({ t, draw, w = 1920, h = 1080, style, className }) {
  const ref = useRef(null)
  const drawRef = useRef(draw)
  drawRef.current = draw
  const paint = (v) => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, w, h)
    drawRef.current(ctx, v, w, h)
  }
  useLayoutEffect(() => paint(t.get()))
  useMotionValueEvent(t, 'change', paint)
  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      className={className}
      style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, ...style }}
    />
  )
}

/** Tremor de câmera: lista de [inicio, duracao, intensidade]. */
export function useShake(t, hits) {
  const amp = (v) => {
    let a = 0
    for (const [s, d, p] of hits) {
      if (v >= s && v <= s + d) a += p * Math.pow(1 - (v - s) / d, 2)
    }
    return a
  }
  const x = useTransform(t, (v) => amp(v) * wobble(v, 1))
  const y = useTransform(t, (v) => amp(v) * wobble(v, 7))
  return { x, y }
}

/** Flash de tela cheia. */
export function Flash({ t, at, dur = 0.6, color = '#fff', peak = 1, rise = 0.04 }) {
  const opacity = useK(t, [at - rise, at, at + dur], [0, peak, 0])
  const display = useVisible(t, at - rise, at + dur)
  return (
    <motion.div
      style={{ position: 'absolute', inset: 0, background: color, opacity, display, pointerEvents: 'none', zIndex: 50 }}
    />
  )
}

/** Fala de personagem (legenda cinematográfica). */
export function Sub({ t, a, b, who, text, color = '#ffd36b', size = 44, bottom = 150 }) {
  const opacity = useWin(t, a, b, 0.25, 0.3)
  const display = useVisible(t, a, b)
  const y = useK(t, [a, a + 0.5], [18, 0], E.out)
  const chars = text.length
  const reveal = useTransform(t, (v) => {
    const k = clamp01((v - a) / Math.min(1.2, (b - a) * 0.45))
    return '“' + text.slice(0, Math.ceil(chars * k)) + (k >= 1 ? '”' : '')
  })
  return (
    <motion.div className="sub" style={{ opacity, display, y, bottom }}>
      {who && (
        <div className="sub-who" style={{ color }}>
          {who}
        </div>
      )}
      <div className="sub-text" style={{ fontSize: size }}>
        <span className="sub-ghost">“{text}”</span>
        <motion.span className="sub-live">{reveal}</motion.span>
      </div>
    </motion.div>
  )
}

/** Narração (rubrica do roteiro), em itálico, com máquina de escrever. */
export function Narr({ t, a, b, text, top = 120, left = 120, size = 34, align = 'left' }) {
  const opacity = useWin(t, a, b, 0.2, 0.35)
  const display = useVisible(t, a, b)
  const reveal = useTransform(t, (v) => text.slice(0, Math.ceil(text.length * clamp01((v - a) / 0.9))))
  const x = useK(t, [a, a + 0.6], [-20, 0], E.out)
  const pos =
    align === 'center'
      ? { left: 0, right: 0, textAlign: 'center' }
      : { left }
  return (
    <motion.div className="narr" style={{ opacity, display, top, x, fontSize: size, ...pos }}>
      {align === 'center' ? (
        text
      ) : (
        <>
          <span className="narr-ghost">{text}</span>
          <motion.span className="narr-live">{reveal}</motion.span>
        </>
      )}
    </motion.div>
  )
}

/** Cartela de capítulo. */
export function Chapter({ t, a, b, num, title, color = '#ffcf5a' }) {
  const opacity = useWin(t, a, b, 0.3, 0.4)
  const display = useVisible(t, a, b, 'flex')
  const line = useK(t, [a + 0.1, a + 0.9], [0, 1], E.out)
  const ls = useK(t, [a, b], [0.5, 0.35])
  const letterSpacing = useTransform(ls, (v) => `${v}em`)
  const y = useK(t, [a, a + 0.8], [30, 0], E.out)
  return (
    <motion.div className="chapter" style={{ opacity, display }}>
      <motion.div className="chapter-num" style={{ color, letterSpacing }}>
        {num}
      </motion.div>
      <motion.div className="chapter-line" style={{ scaleX: line, background: color }} />
      <motion.div className="chapter-title" style={{ y }}>
        {title}
      </motion.div>
    </motion.div>
  )
}

/** Texto de impacto que "bate" na tela. */
export function Slam({ t, a, b, text, size = 150, color = '#fff', glow = '#ffb300', top = '50%', font = 'Anton', sub, subColor, from = 2.4, ls = '0.02em', stroke }) {
  const opacity = useWin(t, a, b, 0.08, 0.35)
  const display = useVisible(t, a, b, 'flex')
  const scale = useK(t, [a, a + 0.22, b], [from, 1, 0.94], E.out)
  const blur = useK(t, [a, a + 0.18], [16, 0])
  const filter = useTransform(blur, (v) => `blur(${v}px)`)
  return (
    <motion.div className="slam" style={{ opacity, display, top }}>
      <motion.div
        style={{
          scale,
          filter,
          fontFamily: font,
          fontSize: size,
          color,
          letterSpacing: ls,
          textShadow: `0 0 30px ${glow}, 0 0 80px ${glow}, 0 6px 0 rgba(0,0,0,.6)`,
          WebkitTextStroke: stroke,
        }}
      >
        {text}
      </motion.div>
      {sub && (
        <div className="slam-sub" style={{ color: subColor || glow }}>
          {sub}
        </div>
      )}
    </motion.div>
  )
}

/** Barras de cinema. */
export function Letterbox({ h = 96 }) {
  return (
    <>
      <div className="lb" style={{ top: 0, height: h }} />
      <div className="lb" style={{ bottom: 0, height: h }} />
    </>
  )
}
