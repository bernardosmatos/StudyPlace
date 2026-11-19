import { motion, useTransform } from 'motion/react'
import { A, Canvas, Chapter, E, Flash, Letterbox, Narr, Sub, Win, useK, useLocalTime, useShake, ramp } from '../lib.jsx'
import { drawBattlefield, drawBubbles, drawDoomWave, drawOrb } from '../fx.js'
import { Figure, Hammer, Shield, Web, Portal } from '../shapes.jsx'

function Panel({ t, a, b, children, label, x }) {
  return (
    <A
      t={t}
      className="panel"
      style={{ left: x }}
      k={{ opacity: [[a, a + 0.3, b - 0.3, b], [0, 1, 1, 0]], y: [[a, a + 0.6], [60, 0], E.out], rotate: [[a, b], [-2, 1]] }}
    >
      <div className="panel-art">{children}</div>
      <div className="panel-label">{label}</div>
    </A>
  )
}

function Glug({ t, a, b }) {
  const word = 'GLUUUUUUUUG…'
  return (
    <Win t={t} a={a} b={b} fi={0.1} fo={0.5}>
      <div className="glug">
        {word.split('').map((ch, i) => (
          <GlugChar key={i} t={t} a={a} i={i} ch={ch} />
        ))}
      </div>
    </Win>
  )
}
function GlugChar({ t, a, i, ch }) {
  const y = useTransform(t, (v) => Math.sin(v * 7 + i * 0.7) * 26)
  const scaleY = useTransform(t, (v) => 1 + Math.sin(v * 9 + i * 0.9) * 0.12)
  const opacity = useK(t, [a + i * 0.12, a + i * 0.12 + 0.15], [0, 1])
  return <motion.span style={{ y, scaleY, opacity, display: 'inline-block' }}>{ch}</motion.span>
}

export default function Battle({ start }) {
  const t = useLocalTime(start)
  const shake = useShake(t, [
    [18.5, 2.2, 34],
    [3.0, 0.4, 5],
    [8.0, 0.4, 5],
    [13, 5.5, 3],
  ])
  const doomOpacity = useK(t, [10.6, 12], [0, 1])
  const doomY = useK(t, [10.6, 12.5], [40, 0], E.out)
  const doomScale = useK(t, [11, 18.5], [0.95, 1.05])
  const dim = useK(t, [20.5, 21.5, 26.3, 27], [0, 0.8, 0.92, 0.4])
  const portalOpen = useK(t, [28, 30], [0, 1], E.back)
  const portalY = useK(t, [28, 32], [0, -40])

  return (
    <div className="scene">
      <motion.div style={{ position: 'absolute', inset: -40, x: shake.x, y: shake.y }}>
        <Canvas
          t={t}
          w={2000}
          h={1160}
          draw={(ctx, v, w, h) => {
            drawBattlefield(ctx, v, w, h, {
              lightning: v < 20 ? 1 : 0,
              embers: v < 21 ? 1 : Math.max(0, 1 - (v - 21)),
              horizonGlow: ramp(v, 26.5, 29) * 0.9,
            })
            // orbe do vilão
            const orb = v < 18.5 ? ramp(v, 11.5, 18.4) : 0
            drawOrb(ctx, v, w / 2, 330, 20 + orb * 110)
            drawDoomWave(ctx, v, w, h, (v - 18.5) / 1.6, w / 2, 880)
          }}
        />
        <motion.div className="doom-stand" style={{ opacity: doomOpacity, y: doomY, scale: doomScale }}>
          <Figure pose="raise" hood cape="#0d2b18" fill="#07080a" rim="#6dff6a" rimSize={10} width={250} />
        </motion.div>
        <motion.div className="portal-horizon" style={{ y: portalY }}>
          <Portal t={t} size={720} open={portalOpen} />
        </motion.div>
      </motion.div>

      <motion.div style={{ position: 'absolute', inset: 0, background: '#000', opacity: dim }} />
      <Win t={t} a={21.6} b={25.4} fi={0.3} fo={0.4}>
        <Canvas t={t} draw={(ctx, v, w, h) => drawBubbles(ctx, v, w, h, 1, '255,214,140')} />
      </Win>

      <Chapter t={t} a={0.3} b={3.2} num="CENA 1" title="O FIM DOS VINGADORES" color="#ff5a3c" />

      <Panel t={t} a={3.2} b={11} x={150} label="Thor está caído.">
        <Hammer width={330} />
      </Panel>
      <Panel t={t} a={5.6} b={11} x={720} label="Capitão América perdeu seu escudo.">
        <Shield width={300} />
      </Panel>
      <Panel t={t} a={8.0} b={11} x={1290} label="Homem-Aranha está ajoelhado, sem forças para continuar.">
        <Web width={250} />
      </Panel>

      <Narr t={t} a={11} b={13} text="Diante deles, Doutor Destino reúne uma quantidade absurda de energia nas mãos." />
      <Sub t={t} a={13} b={15.6} who="DOUTOR DESTINO" color="#7dff6a" text="Vocês tiveram sua chance." />
      <Sub t={t} a={15.6} b={18.4} who="DOUTOR DESTINO" color="#7dff6a" text="Mas nem todos os heróis do multiverso seriam capazes de me derrotar." />
      <Narr t={t} a={18.4} b={20.4} text="Ele dispara uma onda de energia que faz o chão tremer." />

      <Narr t={t} a={20.8} b={22.2} text="De repente…" align="center" top={440} size={64} />
      <Glug t={t} a={22} b={25.2} />
      <Narr t={t} a={23.4} b={25.2} text="Um som de líquido sendo despejado ecoa pelo campo de batalha." align="center" top={760} size={30} />
      <Narr t={t} a={25.2} b={26.6} text="Todos ficam em silêncio." align="center" top={500} size={46} />
      <Narr t={t} a={26.6} b={28.2} text="Uma luz começa a surgir no horizonte." align="center" top={180} size={40} />
      <A t={t} className="row" style={{ top: 140 }} k={{ opacity: [[28.2, 28.5, 31.4, 32], [0, 1, 1, 0]], scale: [[28.2, 28.6], [1.6, 1], E.out] }}>
        <div className="portal-title">UM PORTAL SE ABRE.</div>
      </A>
      <Narr t={t} a={29.8} b={32} text="E começa a tocar uma música épica." align="center" top={900} size={34} />

      <Flash t={t} at={18.5} dur={0.9} color="#c8ffb8" />
      <Flash t={t} at={28.1} dur={1.0} color="#e6f4ff" peak={0.8} />
      <Letterbox />
    </div>
  )
}
