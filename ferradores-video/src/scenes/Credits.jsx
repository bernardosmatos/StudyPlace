import { motion } from 'motion/react'
import { Canvas, useK, useLocalTime } from '../lib.jsx'
import { drawVoid } from '../fx.js'

const ROWS = [
  ['h', 'ELENCO'],
  ['r', 'Bernardo Castro', 'O Absolut Sovereign', '#46b3ff'],
  ['r', 'Suíço', 'O Imperador do Open Bar', '#ffc23d'],
  ['r', 'Igão', 'O Destruidor de Whisky', '#ff9a1f'],
  ['r', 'Marcos Paulo', 'O Mestre do Vinho Tinto', '#ff2d5e'],
  ['r', 'Matos', 'O Cavaleiro da Tequila', '#c6ff3d'],
  ['r', 'Menezes', 'O Homem de Gin', '#3dffc0'],
  ['h', 'PARTICIPAÇÃO ESPECIAL'],
  ['r', 'Doutor Destino', 'Derrotado pelo open bar', '#7dff6a'],
  ['r', 'Homem-Aranha', 'Ferrador honorário', '#ff5a5a'],
  ['r', 'Thor & Capitão América', 'Caídos em combate', '#cfd6e0'],
  ['h', 'TRILHA SONORA'],
  ['r', 'Orquestra Sinfônica do Open Bar', 'Ao vivo do multiverso', '#c08bff'],
  ['h', 'ANIMAÇÃO'],
  ['r', 'Feito com Motion', 'React • motion.dev', '#ffffff'],
  ['s', 'Nenhum Vingador foi ferido durante as filmagens.'],
  ['s', 'Beba com moderação.'],
]

export default function Credits({ start }) {
  const t = useLocalTime(start)
  const y = useK(t, [0, 12], [1080, -1500])
  const opacity = useK(t, [0, 0.5, 11.4, 12], [0, 1, 1, 0])
  return (
    <motion.div className="scene" style={{ opacity, background: '#000' }}>
      <Canvas t={t} draw={(ctx, v, w, h) => drawVoid(ctx, v, w, h, { core: '#120a1e' })} />
      <motion.div className="credits" style={{ y }}>
        <div className="credits-logo">FERRADORES</div>
        {ROWS.map((r, i) =>
          r[0] === 'h' ? (
            <div key={i} className="credits-h">
              {r[1]}
            </div>
          ) : r[0] === 's' ? (
            <div key={i} className="credits-s">
              {r[1]}
            </div>
          ) : (
            <div key={i} className="credits-r">
              <span className="credits-role" style={{ color: r[3] }}>
                {r[2]}
              </span>
              <span className="credits-name">{r[1]}</span>
            </div>
          ),
        )}
      </motion.div>
    </motion.div>
  )
}
