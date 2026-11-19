import { motion, useTransform } from 'motion/react'
import { A, Canvas, Chapter, E, Flash, Win, useK, useLocalTime, useShake, rng, ramp } from '../lib.jsx'
import { drawFire, drawGin, drawIce, drawRays, drawTiger, drawWine, drawBubbles, drawBattlefield } from '../fx.js'
import { Blade, Bottle, Figure, Portal } from '../shapes.jsx'
import cues from '../cues.json'

export const HEROES = [
  {
    name: 'BERNARDO CASTRO',
    title: 'O ABSOLUT SOVEREIGN',
    color: '#46b3ff',
    bg: '#020b1c',
    lines: ['Manipula a energia da Absolut.', 'Congela o tempo e cria explosões de vodka azul.', 'Transforma qualquer inimigo em uma estátua de gelo.'],
    golpe: 'ABSOLUT ZERO',
    fx: 'ice',
  },
  {
    name: 'SUÍÇO',
    title: 'O IMPERADOR DO OPEN BAR',
    color: '#ffc23d',
    bg: '#1a1002',
    lines: ['Possui a garrafa primordial, fonte de todo o poder alcoólico.', 'Cada gole multiplica sua força.', 'Gera uma onda de energia que atravessa dimensões.'],
    golpe: 'SHOT DO APOCALIPSE',
    fx: 'bottle',
  },
  {
    name: 'IGÃO',
    title: 'O DESTRUIDOR DE WHISKY',
    color: '#ff9a1f',
    bg: '#1a0700',
    lines: ['Seu sangue foi substituído por whisky escocês.', 'Controla chamas douradas.', 'Incendeia exércitos inteiros com um único movimento.'],
    golpe: 'DOUBLE FIRE',
    fx: 'fire',
  },
  {
    name: 'MARCOS PAULO',
    title: 'O MESTRE DO VINHO TINTO',
    color: '#ff2d5e',
    bg: '#16010a',
    lines: ['Controla o espaço-tempo com ondas de vinho cósmico.', 'Cria clones de si mesmo.', 'Prevê os movimentos dos adversários.'],
    golpe: 'MERLOT MULTIVERSAL',
    fx: 'wine',
  },
  {
    name: 'MATOS',
    title: 'O CAVALEIRO DA TEQUILA',
    color: '#c6ff3d',
    bg: '#0f1400',
    lines: ['Surge montado em um tigre colossal.', 'Empunha duas lâminas de tequila.', 'Velocidade sobrenatural. Ataques imprevisíveis.'],
    golpe: 'TEQUILA TSUNAMI',
    fx: 'tiger',
  },
  {
    name: 'MENEZES',
    title: 'O HOMEM DE GIN',
    color: '#3dffc0',
    bg: '#00140f',
    lines: ['Criador da armadura GIN-3000, movida a reator de gin tônica.', 'Voa em velocidade supersônica.', 'Dispara raios de zimbro concentrado.'],
    golpe: 'GINFINITY BLAST',
    fx: 'gin',
  },
]

const G = 4.4 // instante do golpe dentro de cada card

function Emblem({ t, hero, a }) {
  const v0 = a
  const draw = (ctx, v, w, h) => {
    const lv = v - v0
    const boost = 1 + ramp(lv, G, G + 0.3) * 0.6
    switch (hero.fx) {
      case 'ice':
        drawIce(ctx, v, w, h, { grow: Math.min(1, ramp(lv, 0.2, 1.5)) * boost, r: 360 })
        break
      case 'bottle':
        drawRays(ctx, v, w, h, { color: '255,194,61', amount: boost, n: 20 })
        drawBubbles(ctx, v, w, h, 0.7, '255,220,140')
        break
      case 'fire':
        drawFire(ctx, v, w, h, { amount: 1.2 * boost, height: h * (0.75 + 0.2 * ramp(lv, G, G + 0.4)) })
        break
      case 'wine':
        drawWine(ctx, v, w, h)
        break
      case 'tiger':
        drawTiger(ctx, v, w, h, { eyes: Math.min(1, ramp(lv, 0.5, 1.2)), speed: boost })
        break
      case 'gin':
        drawGin(ctx, v, w, h)
        drawFire(ctx, v * 1.5, w, h, { cx: w / 2, base: h * 0.98, spread: 120, height: 260, amount: 0.8 })
        break
      default:
    }
  }
  const bob = useTransform(t, (v) => Math.sin(v * 2) * 10)
  const hover = useTransform(t, (v) => Math.sin(v * 3) * 16 - 30)
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 960, height: 1080, overflow: 'hidden' }}>
      <Canvas t={t} w={960} h={1080} draw={draw} />
      {hero.fx === 'ice' && (
        <motion.div style={{ position: 'absolute', left: 480 - 130, top: 250, y: bob }}>
          <Figure rim="#46b3ff" rimSize={18} fill="#03060c" width={260} eyes="#dff4ff" pose="power" />
        </motion.div>
      )}
      {hero.fx === 'bottle' && (
        <>
          <motion.div style={{ position: 'absolute', left: 480 - 220, top: 300, y: bob }}>
            <Figure pose="bottle" rim="#ffc23d" rimSize={14} fill="#0a0703" width={240} eyes="#ffe7a8" />
          </motion.div>
          <motion.div style={{ position: 'absolute', left: 520, top: 170, y: bob, rotate: 12 }}>
            <Bottle width={140} glow="#ffc23d" liquid={0.95} label="PRIMORDIAL" />
          </motion.div>
        </>
      )}
      {hero.fx === 'fire' && (
        <motion.div style={{ position: 'absolute', left: 480 - 130, top: 300, y: bob }}>
          <Figure pose="fists" rim="#ff9a1f" rimSize={16} fill="#0a0400" width={260} eyes="#ffd36b" />
        </motion.div>
      )}
      {hero.fx === 'wine' &&
        [-2, -1, 1, 2, 0].map((k) => <Clone key={k} t={t} k={k} />)}
      {hero.fx === 'tiger' && (
        <>
          <motion.div style={{ position: 'absolute', left: 480 - 120, top: 420, y: bob }}>
            <Figure pose="raise" rim="#c6ff3d" rimSize={14} fill="#0b0d02" width={220} eyes="#eaff9a" />
          </motion.div>
          <div style={{ position: 'absolute', left: 260, top: 120 }}>
            <Blade rotate={-28} width={90} />
          </div>
          <div style={{ position: 'absolute', left: 610, top: 120 }}>
            <Blade rotate={28} width={90} />
          </div>
        </>
      )}
      {hero.fx === 'gin' && (
        <motion.div style={{ position: 'absolute', left: 480 - 130, top: 260, y: hover }}>
          <Figure pose="power" rim="#3dffc0" rimSize={14} fill="#06110d" width={260} eyes="#c8fff0" chest="#e9fff8" />
        </motion.div>
      )}
    </div>
  )
}

function Clone({ t, k }) {
  const x = useTransform(t, (v) => k * 150 + Math.sin(v * 2 + k) * 14)
  const opacity = k === 0 ? 1 : 0.4 - Math.abs(k) * 0.1
  return (
    <motion.div style={{ position: 'absolute', left: 480 - 120, top: 300, x, opacity }}>
      <Figure rim="#ff2d5e" rimSize={14} fill="#0d0105" width={240} eyes="#ffb3c4" />
    </motion.div>
  )
}

function HeroCard({ t, hero, a, idx }) {
  const b = a + cues.heroLen
  const clip = useTransform(t, (v) => {
    const k = E.out(Math.min(1, Math.max(0, (v - a) / 0.6)))
    const x = (1 - k) * 2400
    return `polygon(${x}px 0, 2400px 0, 2400px 1080px, ${x - 300}px 1080px)`
  })
  const golpeScale = useK(t, [a + G, a + G + 0.25], [2.6, 1], E.out)
  const golpeOp = useK(t, [a + G, a + G + 0.1], [0, 1])
  const nameX = useK(t, [a + 0.2, a + 1.0], [120, 0], E.out)
  const shake = useShake(t, [[a + G, 0.9, 18]])
  const display = useTransform(t, (v) => (v < a || v > b + 0.7 ? 'none' : 'block'))
  return (
    <motion.div style={{ position: 'absolute', inset: 0, clipPath: clip, display, background: hero.bg }}>
      <motion.div style={{ position: 'absolute', inset: 0, x: shake.x, y: shake.y }}>
        <Emblem t={t} hero={hero} a={a} />
        <div className="hero-text">
          <A t={t} className="hero-index" style={{ color: hero.color }} k={{ opacity: [[a + 0.3, a + 0.7], [0, 1]] }}>
            FERRADOR {String(idx + 1).padStart(2, '0')} / 06
          </A>
          <motion.div className="hero-name" style={{ x: nameX, textShadow: `0 0 40px ${hero.color}88` }}>
            {hero.name}
          </motion.div>
          <A t={t} className="hero-title" style={{ color: hero.color }} k={{ opacity: [[a + 0.6, a + 1.0], [0, 1]], letterSpacing: [[a + 0.6, a + 2], ['0.3em', '0.08em'], E.out] }}>
            {hero.title}
          </A>
          <div className="hero-lines">
            {hero.lines.map((l, i) => (
              <A key={i} t={t} className="hero-line" style={{ borderColor: hero.color }} k={{ opacity: [[a + 1.2 + i * 0.7, a + 1.6 + i * 0.7], [0, 1]], x: [[a + 1.2 + i * 0.7, a + 1.8 + i * 0.7], [40, 0], E.out] }}>
                {l}
              </A>
            ))}
          </div>
          <A t={t} className="hero-golpe-label" k={{ opacity: [[a + G - 0.3, a + G], [0, 1]] }}>
            GOLPE SUPREMO
          </A>
          <motion.div className="hero-golpe" style={{ scale: golpeScale, opacity: golpeOp, color: '#fff', textShadow: `0 0 20px ${hero.color}, 0 0 60px ${hero.color}, 0 0 120px ${hero.color}` }}>
            {hero.golpe}
          </motion.div>
        </div>
      </motion.div>
      <Flash t={t} at={a + G} dur={0.5} color={hero.color} peak={0.55} />
    </motion.div>
  )
}

function MiniPortal({ t, x, y, at, size, c1, c2 }) {
  const open = useK(t, [at, at + 0.6], [0, 1], E.back)
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 }}>
      <Portal t={t} size={size} open={open} c1={c1} c2={c2} speed={1.5} />
    </div>
  )
}

const PORTALS = (() => {
  const r = rng(77)
  const cols = ['#46b3ff', '#ffc23d', '#ff9a1f', '#ff2d5e', '#c6ff3d', '#3dffc0']
  return Array.from({ length: 26 }, (_, i) => ({
    x: 80 + r() * 1760,
    y: 120 + r() * 760,
    size: 90 + r() * 220,
    at: 0.6 + i * 0.12 + r() * 0.1,
    c1: cols[i % 6],
    c2: cols[(i + 3) % 6],
  }))
})()

export default function Powers({ start }) {
  const t = useLocalTime(start)
  const h0 = cues.heroStart - start
  return (
    <div className="scene" style={{ background: '#000' }}>
      <Win t={t} a={0} b={h0 + 0.7} fi={0.2} fo={0.2}>
        <Canvas t={t} draw={(ctx, v, w, h) => drawBattlefield(ctx, v, w, h, { sky: ['#05030c', '#140b2a', '#2b1650'], embers: 0.5 })} />
        {PORTALS.map((p, i) => (
          <MiniPortal key={i} t={t} {...p} />
        ))}
        <Chapter t={t} a={0.2} b={h0} num="CENA 3" title="OS PODERES DOS FERRADORES" color="#c08bff" />
        <A t={t} className="row" style={{ top: 830 }} k={{ opacity: [[1.4, 1.8, h0 - 0.3, h0], [0, 1, 1, 0]] }}>
          <div className="narr-plain">Dezenas de portais se abrem. Um por um, os guerreiros mais perigosos do multiverso surgem.</div>
        </A>
      </Win>
      {HEROES.map((hero, i) => (
        <HeroCard key={hero.name} t={t} hero={hero} idx={i} a={h0 + i * cues.heroLen} />
      ))}
    </div>
  )
}
