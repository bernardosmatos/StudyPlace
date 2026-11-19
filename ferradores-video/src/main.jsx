import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { useMotionValueEvent } from 'motion/react'
import '@fontsource/anton/400.css'
import '@fontsource/bebas-neue/400.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/400-italic.css'
import '@fontsource/inter/700.css'
import '@fontsource/cinzel/700.css'
import './style.css'
import cues from './cues.json'
import { time } from './lib.jsx'
import Title from './scenes/Title.jsx'
import Battle from './scenes/Battle.jsx'
import Arrival from './scenes/Arrival.jsx'
import Powers from './scenes/Powers.jsx'
import Final from './scenes/Final.jsx'
import Credits from './scenes/Credits.jsx'
import Post from './scenes/Post.jsx'

const SCENES = [
  ['title', Title],
  ['battle', Battle],
  ['arrival', Arrival],
  ['powers', Powers],
  ['final', Final],
  ['credits', Credits],
  ['post', Post],
].map(([k, C]) => ({ key: k, C, a: cues.scenes[k][0], b: cues.scenes[k][1] }))

const activeKeys = (v) => SCENES.filter((s) => v >= s.a && v < s.b).map((s) => s.key).join(',')

function Film() {
  const [active, setActive] = useState(() => activeKeys(time.get()))
  useMotionValueEvent(time, 'change', (v) => {
    const k = activeKeys(v)
    if (k !== active) setActive(k)
  })
  const keys = active.split(',')
  return (
    <div className="stage">
      {SCENES.filter((s) => keys.includes(s.key)).map(({ key, C, a }) => (
        <C key={key} start={a} />
      ))}
    </div>
  )
}

/* ---------------- modos: preview (tempo real) e render (quadro a quadro) --------------- */
const params = new URLSearchParams(location.search)
const startAt = parseFloat(params.get('t') || '0')
time.set(startAt)

const raf = () => new Promise((r) => requestAnimationFrame(() => r()))
window.__seek = async (v) => {
  time.set(v)
  await raf()
  await raf()
  await raf()
}
window.__ready = document.fonts.ready.then(() => true)
window.__duration = cues.duration

function fit() {
  const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080)
  document.documentElement.style.setProperty('--fit', s)
}
fit()
window.addEventListener('resize', fit)

if (!params.has('render')) {
  document.body.classList.add('preview')
  const audio = new Audio('./trilha.wav')
  let playing = false
  let t0 = 0
  const loop = () => {
    if (!playing) return
    time.set(Math.min(cues.duration, (performance.now() - t0) / 1000))
    requestAnimationFrame(loop)
  }
  window.addEventListener('click', () => {
    if (playing) {
      playing = false
      audio.pause()
      return
    }
    playing = true
    t0 = performance.now() - time.get() * 1000
    audio.currentTime = time.get()
    audio.play().catch(() => {})
    loop()
  })
}

createRoot(document.getElementById('root')).render(<Film />)
