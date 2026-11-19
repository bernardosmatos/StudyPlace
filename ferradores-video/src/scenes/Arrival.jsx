import { motion, useTransform } from 'motion/react'
import { A, Canvas, Chapter, E, Flash, Letterbox, Narr, Slam, Sub, Win, useK, useLocalTime, useShake, ramp, wobble } from '../lib.jsx'
import { drawBattlefield, drawBlast, drawRays } from '../fx.js'
import { Bottle, Figure, Portal } from '../shapes.jsx'

function Hero({ t, x, delay, children }) {
  const p = useK(t, [1.6 + delay, 5.5 + delay], [0, 1], E.out)
  const scale = useTransform(p, [0, 1], [0.25, 1])
  const y = useTransform(p, [0, 1], [-260, 0])
  const opacity = useTransform(p, [0, 0.15, 1], [0, 1, 1])
  const bob = useTransform(t, (v) => Math.abs(Math.sin(v * 3.2 + delay)) * -8 * (1 - ramp(v, 5.5 + delay, 6 + delay)))
  return (
    <motion.div style={{ position: 'absolute', left: x - 115, top: 430, width: 230, opacity, scale, y, originY: 1 }}>
      <motion.div style={{ y: bob }}>{children}</motion.div>
    </motion.div>
  )
}

function Tag({ t, a, b, x, color, title, text }) {
  return (
    <A t={t} className="tag" style={{ left: x, borderColor: color }} k={{ opacity: [[a, a + 0.3, b - 0.3, b], [0, 1, 1, 0]], y: [[a, a + 0.5], [20, 0], E.out] }}>
      <div className="tag-title" style={{ color }}>{title}</div>
      <div className="tag-text">{text}</div>
    </A>
  )
}

function Handshake({ t, a, b }) {
  const lx = useK(t, [a, a + 1.0], [-900, 0], E.out)
  const rx = useK(t, [a, a + 1.0], [900, 0], E.out)
  const shake = useTransform(t, (v) => (v > a + 1 && v < a + 2.2 ? wobble(v, 4) * 8 * (1 - (v - a - 1) / 1.2) : 0))
  return (
    <Win t={t} a={a} b={b} fi={0.2} fo={0.4}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          ctx.fillStyle = '#040610'
          ctx.fillRect(0, 0, w, h)
          drawRays(ctx, v, w, h, { cx: w / 2, cy: 520, n: 24, color: '120,180,255', amount: ramp(v, a + 0.8, a + 1.2) })
          drawBlast(ctx, v, w, h, (v - a - 1.0) / 1.4, w / 2, 520)
        }}
      />
      <motion.div style={{ position: 'absolute', inset: 0, x: shake }}>
        <motion.div className="arm arm-l" style={{ x: lx }}>
          <div className="hand" />
        </motion.div>
        <motion.div className="arm arm-r" style={{ x: rx }}>
          <div className="hand" />
        </motion.div>
      </motion.div>
    </Win>
  )
}

export default function Arrival({ start }) {
  const t = useLocalTime(start)
  const shake = useShake(t, [[6.5, 0.8, 14], [20.5, 1.4, 22], [23.5, 1.2, 12]])
  const portalScale = useK(t, [0, 6, 7.5], [1, 1, 0.8])
  const portalOpen = useK(t, [0, 1], [1, 1])
  const doomX = useK(t, [23.5, 25.5], [0, 140], E.out)
  const doomShake = useTransform(t, (v) => wobble(v, 9) * 6)

  return (
    <div className="scene">
      <motion.div style={{ position: 'absolute', inset: -40, x: shake.x, y: shake.y }}>
        <Canvas
          t={t}
          w={2000}
          h={1160}
          draw={(ctx, v, w, h) => {
            drawBattlefield(ctx, v + 40, w, h, {
              sky: ['#03060f', '#0b1836', '#1d3b7a'],
              horizonGlow: 0.55 + 0.1 * Math.sin(v * 2),
              glowColor: '90,160,255',
              embers: 0.6,
            })
          }}
        />
        <motion.div style={{ position: 'absolute', left: 1000 - 400, top: 380, scale: portalScale }}>
          <Portal t={t} size={800} open={portalOpen} />
        </motion.div>
        <Hero t={t} x={800} delay={0}>
          <Figure rim="#46b3ff" rimSize={16} fill="#04060b" width={230} eyes="#bfe8ff" />
        </Hero>
        <Hero t={t} x={1200} delay={0.4}>
          <Figure pose="bottle" rim="#ffc23d" rimSize={14} fill="#0a0703" width={230} eyes="#ffe7a8" />
          <div style={{ position: 'absolute', left: 168, top: -40, transform: 'rotate(14deg)' }}>
            <Bottle width={70} glow="#ffc23d" liquid={0.9} />
          </div>
        </Hero>
      </motion.div>

      <Chapter t={t} a={0.3} b={3.2} num="CENA 2" title="A CHEGADA DOS FERRADORES" color="#6cc4ff" />
      <Narr t={t} a={3.3} b={5.6} text="Duas silhuetas atravessam o portal." />
      <Narr t={t} a={5.6} b={6.6} text="São eles." align="center" top={160} size={60} />
      <Slam t={t} a={6.5} b={10.2} top="16%" size={120} text="BERNARDO CASTRO  &  SUÍÇO" glow="#46b3ff" from={2.2} />

      <Tag t={t} a={10.2} b={12.6} x={170} color="#6cc4ff" title="AURA AZULADA" text="Poderes derivados da lendária Vodka Absolut." />
      <Tag t={t} a={10.6} b={12.6} x={1290} color="#ffc23d" title="GARRAFA BRILHANTE" text="Irradia uma energia alcoólica jamais vista." />

      <Sub t={t} a={12.6} b={14.5} who="HOMEM-ARANHA" color="#ff5a5a" text="Quem são vocês?" />
      <Sub t={t} a={14.5} b={18.6} who="BERNARDO" color="#6cc4ff" text="Somos aqueles que aparecem quando até os deuses perdem a esperança." />
      <Narr t={t} a={18.4} b={19.7} text="Bernardo estende a mão. Homem-Aranha segura." />

      <Handshake t={t} a={19.5} b={23.6} />
      <Slam t={t} a={20.5} b={23.5} top="78%" size={110} text="OS FERRADORES ESTÃO UNIDOS!" glow="#46b3ff" sub="BERNARDO E HOMEM-ARANHA" subColor="#bfe8ff" />

      <Win t={t} a={23.5} b={27} fi={0.2} fo={0.5}>
        <Canvas
          t={t}
          draw={(ctx, v, w, h) => {
            drawBattlefield(ctx, v, w, h, { sky: ['#030806', '#0d2416', '#2a5a2a'], embers: 0.8 })
          }}
        />
        <motion.div style={{ position: 'absolute', left: 1280, top: 300, x: doomX }}>
          <motion.div style={{ x: doomShake }}>
            <Figure pose="power" hood cape="#0d2b18" fill="#07080a" rim="#6dff6a" rimSize={8} width={260} />
          </motion.div>
        </motion.div>
        <Narr t={t} a={23.5} b={25} text="Doutor Destino recua." />
        <Sub t={t} a={24.4} b={27} who="DOUTOR DESTINO" color="#7dff6a" text="Não… essa energia… é impossível!" />
      </Win>

      <Flash t={t} at={6.5} dur={0.4} peak={0.6} />
      <Flash t={t} at={20.5} dur={0.8} color="#d8ecff" />
      <Letterbox />
    </div>
  )
}
