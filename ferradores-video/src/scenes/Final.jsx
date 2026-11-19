import { motion, useTransform } from 'motion/react'
import { A, Canvas, Chapter, E, Flash, Letterbox, Narr, Slam, Sub, Win, useK, useLocalTime, useShake, ramp, wobble } from '../lib.jsx'
import { drawBattlefield, drawBeams, drawBlast, drawFire, drawGin, drawIce, drawRays, drawSmoke, drawTiger, drawWine } from '../fx.js'
import { Bottle, DoomMask, Figure } from '../shapes.jsx'

const SIX = [
  ['#46b3ff', 'BERNARDO'],
  ['#ffc23d', 'SUÍÇO'],
  ['#ff9a1f', 'IGÃO'],
  ['#ff2d5e', 'MARCOS PAULO'],
  ['#c6ff3d', 'MATOS'],
  ['#3dffc0', 'MENEZES'],
]

function DoomCracking({ t }) {
  const scale = useK(t, [2.4, 8.6], [0.92, 1.08])
  const x = useTransform(t, (v) => wobble(v, 3) * (v > 4 ? 4 : 1))
  return (
    <Win t={t} a={2.4} b={8.6} fi={0.4} fo={0.3}>
      <Canvas t={t} draw={(ctx, v, w, h) => drawBattlefield(ctx, v, w, h, { sky: ['#020604', '#0a1a10', '#1f3b22'], embers: 1, lightning: 1 })} />
      <motion.div style={{ position: 'absolute', left: 700, top: 120, scale, x }}>
        <DoomMask t={t} crackAt={[2.5, 4.0, 5.8, 2.5, 4.0, 5.8]} width={520} />
      </motion.div>
      <Narr t={t} a={2.5} b={4.3} text="Doutor Destino perde o controle da batalha. Sua armadura está rachando." />
      <Sub t={t} a={4.3} b={8.5} who="DOUTOR DESTINO" color="#7dff6a" text="Eu sou o poder supremo! Nenhuma bebida pode superar minha magia!" />
    </Win>
  )
}

function Looks({ t }) {
  const lz = useK(t, [8.5, 13], [1, 1.15])
  const rz = useK(t, [8.5, 13], [1.15, 1])
  return (
    <Win t={t} a={8.5} b={13} fi={0.2} fo={0.3}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 955, height: 1080, overflow: 'hidden', background: 'radial-gradient(circle at 60% 50%, #3a2a05, #0a0700 70%)' }}>
        <motion.div style={{ position: 'absolute', left: 120, top: 160, scale: lz }}>
          <Figure pose="bottle" rim="#ffc23d" fill="#0a0703" width={560} eyes="#ffe7a8" style={{ transform: 'scaleX(-1)' }} />
        </motion.div>
        <div className="look-name" style={{ color: '#ffc23d', left: 40 }}>SUÍÇO</div>
      </div>
      <div style={{ position: 'absolute', right: 0, top: 0, width: 955, height: 1080, overflow: 'hidden', background: 'radial-gradient(circle at 40% 50%, #06264d, #01060f 70%)' }}>
        <motion.div style={{ position: 'absolute', left: 280, top: 160, scale: rz }}>
          <Figure rim="#46b3ff" fill="#04060b" width={560} eyes="#dff4ff" />
        </motion.div>
        <div className="look-name" style={{ color: '#46b3ff', right: 40 }}>BERNARDO</div>
      </div>
      <div style={{ position: 'absolute', left: 955, top: 0, width: 10, height: 1080, background: '#000' }} />
      <Narr t={t} a={8.6} b={10.1} text="Suíço olha para Bernardo." align="center" top={150} size={42} />
      <Narr t={t} a={10.1} b={11.6} text="Bernardo olha para Suíço." align="center" top={150} size={42} />
      <Narr t={t} a={11.6} b={13} text="Os dois sabem que chegou a hora." align="center" top={150} size={42} />
    </Win>
  )
}

function Clac({ t }) {
  const zoom = useK(t, [13, 16.5], [1, 1.35], E.inOut)
  const capY = useK(t, [14.5, 15.4], [0, -520], E.out)
  const capR = useK(t, [14.5, 15.4], [0, 280], E.out)
  return (
    <Win t={t} a={13} b={16.6} fi={0.2} fo={0.2}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          ctx.fillStyle = '#01040a'
          ctx.fillRect(0, 0, w, h)
          drawRays(ctx, v, w, h, { cx: w / 2, cy: 360, color: '120,190,255', amount: 0.3 + ramp(v, 14.5, 15) * 0.9, n: 16 })
        }}
      />
      <motion.div style={{ position: 'absolute', left: 960 - 130, top: 200, scale: zoom, originY: 0.2 }}>
        <Bottle width={260} glow="#7cc8ff" liquid={0.92} capOff capY={capY} capR={capR} />
      </motion.div>
      <Narr t={t} a={13} b={14.6} text="Suíço retira a tampa da Absolut." />
      <Slam t={t} a={14.5} b={15.9} text="CLAC." size={200} top="70%" glow="#7cc8ff" from={1.8} />
      <Narr t={t} a={15.6} b={16.6} text="A câmera aproxima lentamente." align="center" top={900} size={30} />
    </Win>
  )
}

function Concentrate({ t }) {
  const scale = useK(t, [16.5, 18.5], [1, 1.12])
  return (
    <Win t={t} a={16.5} b={18.6} fi={0.15} fo={0.15}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          ctx.fillStyle = '#010612'
          ctx.fillRect(0, 0, w, h)
          drawIce(ctx, v * 3, w, h, { r: 420, grow: 0.6 + ramp(v, 16.5, 18.5) * 0.8, cy: 470 })
        }}
      />
      <motion.div style={{ position: 'absolute', left: 960 - 150, top: 260, scale }}>
        <Figure pose="power" rim="#46b3ff" rimSize={22} fill="#03060c" width={300} eyes="#ffffff" />
      </motion.div>
      <Narr t={t} a={16.5} b={18.6} text="Bernardo concentra toda a energia alcoólica do multiverso em suas mãos." />
    </Win>
  )
}

const MONTAGE = [
  { a: 18.6, text: 'Igão incendeia o céu.', color: '#ff9a1f', draw: (ctx, v, w, h) => { ctx.fillStyle = '#1a0500'; ctx.fillRect(0, 0, w, h); drawFire(ctx, v, w, h, { amount: 1.6, height: h * 1.2, spread: w * 1.2 }) } },
  { a: 19.6, text: 'Marcos Paulo distorce a realidade.', color: '#ff2d5e', draw: (ctx, v, w, h) => { ctx.fillStyle = '#12000a'; ctx.fillRect(0, 0, w, h); drawWine(ctx, v * 2, w, h) } },
  { a: 20.6, text: 'Matos ergue sua espada enquanto o tigre ruge.', color: '#c6ff3d', draw: (ctx, v, w, h) => { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h); drawTiger(ctx, v, w, h, { eyes: 1, speed: 2 }) } },
  { a: 21.6, text: 'Menezes ativa todos os propulsores da GIN-3000.', color: '#3dffc0', draw: (ctx, v, w, h) => { ctx.fillStyle = '#00100b'; ctx.fillRect(0, 0, w, h); drawGin(ctx, v * 2, w, h); drawFire(ctx, v * 2, w, h, { spread: 500, height: 700, amount: 1.4 }) } },
]

function MontageShot({ t, a, text, color, draw }) {
  const scale = useK(t, [a, a + 1], [1.15, 1])
  const s = useShake(t, [[a, 0.5, 14]])
  return (
    <Win t={t} a={a} b={a + 1.02} fi={0.05} fo={0.05}>
      <motion.div style={{ position: 'absolute', inset: 0, scale, x: s.x, y: s.y }}>
        <Canvas t={t} draw={draw} />
      </motion.div>
      <div className="montage-text" style={{ textShadow: `0 0 30px ${color}, 0 0 70px ${color}` }}>
        {text}
      </div>
    </Win>
  )
}

function OpenBar({ t }) {
  const step = useK(t, [25.2, 26.2], [0, 1], E.out)
  const scale = useTransform(step, [0, 1], [1, 1.12])
  const bottleY = useK(t, [26.0, 27.0], [140, -60], E.out)
  const bottleR = useK(t, [26.0, 27.0], [40, 0], E.out)
  return (
    <Win t={t} a={22.6} b={29.4} fi={0.3} fo={0.1}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          drawBattlefield(ctx, v, w, h, { sky: ['#0c0700', '#2a1700', '#5a3300'], embers: 1 })
          drawRays(ctx, v, w, h, { cx: w / 2, cy: 420, color: '255,194,61', amount: 0.25 + ramp(v, 26, 27.5) * 0.8 })
        }}
      />
      <motion.div style={{ position: 'absolute', left: 960 - 170, top: 250, scale, originY: 1 }}>
        <Figure pose="bottle" rim="#ffc23d" rimSize={16} fill="#0a0703" width={340} eyes="#fff2c4" />
        <motion.div style={{ position: 'absolute', left: 270, top: -110, y: bottleY, rotate: bottleR }}>
          <Bottle width={100} glow="#ffc23d" liquid={0.6} />
        </motion.div>
      </motion.div>
      <Sub t={t} a={23} b={25.4} who="SUÍÇO" color="#ffc23d" size={64} text="VOCÊ CONHECE O MULTIVERSO…" />
      <Narr t={t} a={25.2} b={26.2} text="Ele dá um passo à frente." />
      <Sub t={t} a={26.1} b={29.3} who="SUÍÇO" color="#ffc23d" size={72} text="MAS NÃO CONHECE O OPEN BAR." />
    </Win>
  )
}

function Avante({ t }) {
  return (
    <Win t={t} a={29.3} b={33.1} fi={0.05} fo={0.15}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          ctx.fillStyle = '#05030a'
          ctx.fillRect(0, 0, w, h)
          SIX.forEach(([c], i) => {
            const x = (i + 0.5) * (w / 6)
            const g = ctx.createLinearGradient(x, h, x, 0)
            g.addColorStop(0, c)
            g.addColorStop(1, 'rgba(0,0,0,0)')
            ctx.globalAlpha = 0.35 + 0.15 * Math.sin(v * 10 + i)
            ctx.fillStyle = g
            ctx.fillRect(x - 110, 0, 220, h)
          })
          ctx.globalAlpha = 1
        }}
      />
      <div className="lineup">
        {SIX.map(([c, n], i) => (
          <LineupFig key={n} t={t} c={c} n={n} i={i} />
        ))}
      </div>
      <Slam t={t} a={29.3} b={31.5} text="FERRADORES, AVANTE!!!" size={160} top="22%" glow="#ff4fd8" />
      <Slam t={t} a={31.5} b={33.1} text="GOLPE COMBINADO" size={120} top="20%" glow="#ffc23d" sub="— PODER MÁXIMO —" subColor="#fff" />
    </Win>
  )
}
function LineupFig({ t, c, i }) {
  const y = useK(t, [29.3 + i * 0.05, 29.8 + i * 0.05], [300, 0], E.out)
  const pose = ['power', 'bottle', 'fists', 'power', 'raise', 'power'][i]
  return (
    <motion.div style={{ y }}>
      <Figure pose={pose} rim={c} rimSize={14} fill="#05050a" width={210} eyes="#fff" />
    </motion.div>
  )
}

function HappyHour({ t }) {
  const s = useShake(t, [[33, 3, 8], [36, 2.5, 50]])
  const doomScale = useTransform(t, (v) => 1 + Math.max(0, v - 34.5) * 0.08)
  return (
    <Win t={t} a={33} b={37.6} fi={0.05} fo={0.3}>
      <motion.div style={{ position: 'absolute', inset: -40, x: s.x, y: s.y }}>
        <Canvas t={t} w={2000} h={1160} draw={(ctx, v, w, h) => drawBattlefield(ctx, v, w, h, { sky: ['#030206', '#120a1c', '#2a1440'], embers: 1, lightning: 1 })} />
        <motion.div style={{ position: 'absolute', left: 1000 - 90, top: 400, scale: doomScale }}>
          <Figure pose="power" hood cape="#0d2b18" fill="#07080a" rim="#6dff6a" rimSize={8} width={180} />
        </motion.div>
      </motion.div>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          drawBeams(ctx, v, w, h, E.out(ramp(v, 33, 34.2)))
          drawBlast(ctx, v, w, h, (v - 36) / 1.6)
        }}
      />
      <A t={t} className="row" style={{ top: 150 }} k={{ opacity: [[33, 33.3, 35.7, 36], [0, 1, 1, 0]], scale: [[33, 36], [0.9, 1.1]] }}>
        <div className="happy-hour">THE FINAL HAPPY HOUR</div>
      </A>
    </Win>
  )
}

function Aftermath({ t }) {
  return (
    <Win t={t} a={37.4} b={49.2} fi={0.6} fo={0.4}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          drawBattlefield(ctx, v, w, h, { sky: ['#0c0c10', '#25252c', '#4a4550'], embers: 0.3, smoke: 2 })
          drawSmoke(ctx, v, w, h, 1.6 - ramp(v, 38, 46) * 0.9)
        }}
      />
      <div className="lineup" style={{ top: 470 }}>
        {SIX.map(([c, n], i) => (
          <Figure key={n} pose={['stand', 'bottle', 'fists', 'stand', 'stand', 'stand'][i]} rim={c} rimSize={8} fill="#08080c" width={170} />
        ))}
      </div>
      <Narr t={t} a={37.6} b={39} text="Silêncio." align="center" top={420} size={60} />
      <Narr t={t} a={39} b={40.4} text="Fumaça." align="center" top={420} size={60} />
      <Narr t={t} a={40.4} b={42} text="Os Vingadores observam incrédulos." />
      <Sub t={t} a={42} b={44.6} who="HOMEM-ARANHA" color="#ff5a5a" text="Então… vocês são tipo os Vingadores?" />
      <Narr t={t} a={44.4} b={45.8} text="Bernardo coloca a mão no ombro dele." />
      <Sub t={t} a={45.6} b={49.2} who="BERNARDO" color="#6cc4ff" text="Não, garoto. Nós somos os Ferradores." />
    </Win>
  )
}

function Logo({ t }) {
  const bar = useK(t, [49.6, 50.6], [0, 1], E.out)
  return (
    <Win t={t} a={49.2} b={54} fi={0.1} fo={0.6}>
      <Canvas
        t={t}
        draw={(ctx, v, w, h) => {
          ctx.fillStyle = '#030208'
          ctx.fillRect(0, 0, w, h)
          drawRays(ctx, v, w, h, { color: '160,120,255', amount: 0.35 })
          drawBlast(ctx, v, w, h, (v - 49.2) / 1.6)
        }}
      />
      <A t={t} className="center-col" k={{ scale: [[49.2, 49.5, 54], [2.4, 1, 1.06], E.out], opacity: [[49.2, 49.3], [0, 1]] }}>
        <div className="logo">FERRADORES</div>
      </A>
      <motion.div className="six-bar" style={{ scaleX: bar }}>
        {SIX.map(([c]) => (
          <div key={c} style={{ background: c }} />
        ))}
      </motion.div>
      <A t={t} className="row" style={{ top: 712 }} k={{ opacity: [[50.4, 51], [0, 1]] }}>
        <div className="logo-sub" style={{ letterSpacing: '0.32em' }}>O ÚLTIMO PORRE DO MULTIVERSO</div>
      </A>
    </Win>
  )
}

export default function Final({ start }) {
  const t = useLocalTime(start)
  return (
    <div className="scene" style={{ background: '#000' }}>
      <Win t={t} a={0} b={2.6} fi={0.1} fo={0.2}>
        <Canvas t={t} draw={(ctx, v, w, h) => drawBattlefield(ctx, v, w, h, { sky: ['#020604', '#0a1a10', '#1f3b22'] })} />
      </Win>
      <Chapter t={t} a={0.2} b={2.5} num="CENA 4" title="O DESPERTAR DO ÚLTIMO PODER" color="#ff4fd8" />
      <DoomCracking t={t} />
      <Looks t={t} />
      <Clac t={t} />
      <Concentrate t={t} />
      {MONTAGE.map((m) => (
        <MontageShot key={m.a} t={t} {...m} />
      ))}
      <OpenBar t={t} />
      <Avante t={t} />
      <HappyHour t={t} />
      <Aftermath t={t} />
      <Logo t={t} />
      <Flash t={t} at={14.5} dur={0.3} color="#bfe6ff" peak={0.7} />
      <Flash t={t} at={29.3} dur={0.4} peak={0.8} />
      <Flash t={t} at={36} dur={1.6} rise={0.1} />
      <Flash t={t} at={49.2} dur={0.6} />
      <Letterbox />
    </div>
  )
}
