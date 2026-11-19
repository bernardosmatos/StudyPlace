import { motion, useTransform } from 'motion/react'
import { A, Canvas, Chapter, E, Flash, Letterbox, Narr, Slam, Sub, Win, useK, useLocalTime, useShake, ramp } from '../lib.jsx'
import { drawVoid } from '../fx.js'
import { Bottle, DoomMask, Figure, Kneeling } from '../shapes.jsx'

export default function Post({ start }) {
  const t = useLocalTime(start)
  const pan = useK(t, [16, 19], [0, -760], E.inOut)
  const jackOpacity = useK(t, [16.6, 18.6], [0, 1])
  const jackGlow = useK(t, [17, 19], [0.2, 1])
  const jackFilter = useTransform(jackGlow, (v) => `drop-shadow(0 0 ${20 * v}px #ff9b2f) drop-shadow(0 0 ${60 * v}px #ff7a00)`)
  const roll = useTransform(t, (v) => Math.sin(Math.max(0, v - 7) * 2.2) * 6 * Math.exp(-Math.max(0, v - 7) * 0.5))
  const maskScale = useK(t, [5, 7.2], [1.05, 1.15])
  const shake = useShake(t, [[19, 1, 18]])
  const fade = useK(t, [29.2, 30], [1, 0])

  return (
    <motion.div className="scene" style={{ background: '#000', opacity: fade }}>
      <Chapter t={t} a={0.2} b={2.4} num="✦ ✦ ✦" title="CENA PÓS-CRÉDITOS" color="#c08bff" />

      {/* Plano geral: dimensão desconhecida, com giro de câmera para revelar a silhueta */}
      <Win t={t} a={2.2} b={22.4} fi={0.6} fo={0.3}>
        <motion.div style={{ position: 'absolute', top: 0, left: 0, width: 2700, height: 1080, x: pan }}>
          <motion.div style={{ position: 'absolute', inset: 0, x: shake.x, y: shake.y }}>
            <Canvas
              t={t}
              w={2700}
              h={1080}
              draw={(ctx, v, w, h) => {
                drawVoid(ctx, v, w, h)
                ctx.fillStyle = '#07040b'
                ctx.fillRect(0, 860, w, h - 860)
                // contraluz âmbar da nova silhueta
                const k = ramp(v, 16.5, 19.5)
                if (k > 0) {
                  const rg = ctx.createRadialGradient(2240, 560, 0, 2240, 560, 700)
                  rg.addColorStop(0, `rgba(255,170,60,${0.9 * k})`)
                  rg.addColorStop(0.4, `rgba(200,90,10,${0.4 * k})`)
                  rg.addColorStop(1, 'rgba(120,40,0,0)')
                  ctx.fillStyle = rg
                  ctx.fillRect(1500, 0, 1200, h)
                }
                // holofote sobre o vilão
                const sg = ctx.createRadialGradient(760, 760, 0, 760, 760, 520)
                sg.addColorStop(0, 'rgba(170,140,255,.25)')
                sg.addColorStop(1, 'rgba(170,140,255,0)')
                ctx.fillStyle = sg
                ctx.fillRect(0, 0, 1600, h)
              }}
            />
            <div style={{ position: 'absolute', left: 560, top: 480 }}>
              <Kneeling width={380} />
            </div>
            <motion.div style={{ position: 'absolute', left: 1130, top: 760, rotate: 90 }}>
              <motion.div style={{ rotate: roll }}>
                <Bottle width={70} liquid={0} glow="#7cc8ff" label="VODKA" />
              </motion.div>
            </motion.div>
            <motion.div style={{ position: 'absolute', left: 2240 - 150, top: 240, opacity: jackOpacity, filter: jackFilter }}>
              <JackSilhouette />
            </motion.div>
          </motion.div>
        </motion.div>
      </Win>

      {/* Close na máscara rachada */}
      <Win t={t} a={5} b={7.3} fi={0.3} fo={0.3}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 40%, #1d0f2a, #020104 70%)' }} />
        <motion.div style={{ position: 'absolute', left: 700, top: 160, scale: maskScale }}>
          <DoomMask t={t} crackAt={[-5]} width={520} />
        </motion.div>
      </Win>

      {/* Close na garrafa vazia */}
      <Win t={t} a={7.2} b={9.6} fi={0.3} fo={0.3}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 70%, #1a2a40, #020104 65%)' }} />
        <motion.div style={{ position: 'absolute', left: 960 - 120, top: 380, rotate: 90 }}>
          <motion.div style={{ rotate: roll }}>
            <Bottle width={240} liquid={0} glow="#5aa8ff" label="VODKA" />
          </motion.div>
        </motion.div>
      </Win>

      <Narr t={t} a={2.6} b={5} text="Em uma dimensão desconhecida, Doutor Destino está ajoelhado." />
      <Narr t={t} a={5} b={7.2} text="Sua máscara está rachada." />
      <Narr t={t} a={7.2} b={9.6} text="Ele olha para uma garrafa vazia de Absolut caída no chão." />
      <Narr t={t} a={9.6} b={11} text="Uma voz misteriosa surge atrás dele." />
      <Sub t={t} a={10.6} b={12.4} who="VOZ" color="#ffa53d" text="Você perdeu para eles?" />
      <Sub t={t} a={12.4} b={16.2} who="DOUTOR DESTINO" color="#7dff6a" text="Não eram heróis… eram alcoólicos do multiverso." />
      <Narr t={t} a={16} b={17.6} text="A câmera vira lentamente." />
      <Narr t={t} a={17.6} b={19} text="Uma nova silhueta aparece." />

      <Slam t={t} a={19} b={22.4} text="JACK DANIEL’S." font="Cinzel" size={150} top="16%" glow="#ff8a1a" ls="0.06em" />
      <Win t={t} a={22.4} b={26.8} fi={0.4} fo={0.4}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle, #2a1200, #000 70%)' }} />
        <A t={t} className="center-col" k={{ scale: [[22.4, 26.8], [0.96, 1.04]] }}>
          <div className="returns">JACK DANIEL’S RETORNARÁ EM</div>
          <div className="returns-title">VINGADORES: SECRET WARS</div>
        </A>
      </Win>
      <Slam t={t} a={27} b={30} text="FIM." font="Cinzel" size={180} glow="#c08bff" from={1.3} />

      <Flash t={t} at={19} dur={0.5} color="#ffb060" peak={0.6} />
      <Letterbox />
    </motion.div>
  )
}

function JackSilhouette() {
  return (
    <svg viewBox="0 0 300 640" width={300} style={{ overflow: 'visible' }}>
      {/* chapéu */}
      <ellipse cx="150" cy="70" rx="120" ry="18" fill="#050302" />
      <path d="M90 70 L100 10 Q150 -6 200 10 L210 70 Z" fill="#050302" />
      {/* casaco longo */}
      <path d="M150 90 m-34 0 a34 38 0 1 0 68 0 a34 38 0 1 0 -68 0" fill="#050302" />
      <path d="M78 140 Q150 118 222 140 L250 620 L50 620 Z" fill="#050302" />
      <path d="M78 146 Q40 260 46 380" stroke="#050302" strokeWidth="34" strokeLinecap="round" fill="none" />
      <path d="M222 146 Q262 260 254 380" stroke="#050302" strokeWidth="34" strokeLinecap="round" fill="none" />
      <ellipse cx="134" cy="92" rx="7" ry="3" fill="#ff9b2f" />
      <ellipse cx="166" cy="92" rx="7" ry="3" fill="#ff9b2f" />
    </svg>
  )
}
