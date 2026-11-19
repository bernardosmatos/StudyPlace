import { motion, useTransform } from 'motion/react'
import { A, Canvas, E, Flash, useK, useLocalTime, useShake, wobble } from '../lib.jsx'
import { drawBlast, drawSmoke } from '../fx.js'

export default function Title({ start }) {
  const t = useLocalTime(start)
  const shake = useShake(t, [[4.6, 1.2, 26], [1.5, 0.5, 6]])
  // glitch do título original
  const gx = useTransform(t, (v) => (v > 4 && v < 4.6 ? wobble(v * 3, 2) * 30 : 0))
  const oldOpacity = useK(t, [1.5, 1.9, 4.5, 4.62], [0, 1, 1, 0])
  const oldScale = useK(t, [1.5, 4.5], [1.12, 1], E.out)
  const strike = useK(t, [4.0, 4.25], [0, 1], E.out)
  const rgb = useTransform(t, (v) => (v > 4 && v < 4.6 ? 1 : 0))
  const all = useK(t, [8.2, 9], [1, 0])

  return (
    <motion.div className="scene" style={{ background: '#000', opacity: all }}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * 0.7)
          g.addColorStop(0, v > 4.6 ? '#1a1030' : '#14141a')
          g.addColorStop(1, '#000')
          ctx.fillStyle = g
          ctx.fillRect(0, 0, w, h)
          if (v > 4.6) {
            drawSmoke(ctx, v, w, h, Math.min(1, (v - 4.6) * 2) * 0.8, '60,90,160')
            drawBlast(ctx, v, w, h, (v - 4.6) / 1.4)
          }
        }}
      />
      <motion.div style={{ position: 'absolute', inset: 0, x: shake.x, y: shake.y }}>
        <A t={t} className="kicker" style={{ top: 250 }} k={{ opacity: [[0.5, 1.2, 4.2, 4.6], [0, 1, 1, 0]], letterSpacing: [[0.5, 4.5], ['0.6em', '0.45em']] }}>
          CENA DA BATALHA FINAL • CLASSIFICAÇÃO: LENDÁRIA
        </A>

        <motion.div className="center-col" style={{ opacity: oldOpacity, scale: oldScale, x: gx }}>
          <motion.div className="old-title" style={{ opacity: rgb, position: 'absolute', color: '#ff0040', x: -8, mixBlendMode: 'screen' }}>
            VINGADORES: DOOMSDAY
          </motion.div>
          <motion.div className="old-title" style={{ opacity: rgb, position: 'absolute', color: '#00e5ff', x: 8, mixBlendMode: 'screen' }}>
            VINGADORES: DOOMSDAY
          </motion.div>
          <div className="old-title metal">VINGADORES: DOOMSDAY</div>
          <motion.div className="strike" style={{ scaleX: strike }} />
        </motion.div>

        <A t={t} className="center-col" k={{ opacity: [[4.6, 4.75], [0, 1]], scale: [[4.6, 4.9, 8.6], [3, 1, 0.96], E.out] }}>
          <div className="logo">FERRADORES</div>
        </A>
        <A
          t={t}
          className="row"
          style={{ top: 660 }}
          k={{ opacity: [[5.3, 5.9], [0, 1]], letterSpacing: [[5.3, 8.6], ['0.9em', '0.32em'], E.out], y: [[5.3, 5.9], [30, 0], E.out] }}
        >
          <div className="logo-sub">O ÚLTIMO PORRE DO MULTIVERSO</div>
        </A>
      </motion.div>
      <Flash t={t} at={4.6} dur={0.7} />
      <Flash t={t} at={4.0} dur={0.15} color="#ff0040" peak={0.4} />
    </motion.div>
  )
}
