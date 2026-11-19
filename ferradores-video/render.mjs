// Renderiza o filme quadro a quadro com Chromium headless e monta o MP4 com ffmpeg.
//   node render.mjs                 -> vídeo completo (out/ferradores.mp4)
//   node render.mjs --stills 5,30   -> PNGs de conferência em out/stills
//   node render.mjs --from 60 --to 70 -> apenas um trecho
import { createRequire } from 'node:module'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const { chromium } = createRequire(import.meta.url)('playwright')
const ROOT = path.dirname(new URL(import.meta.url).pathname)
const DIST = path.join(ROOT, 'dist')
const OUT = path.join(ROOT, 'out')
const FRAMES = path.join(ROOT, 'frames')
const FPS = 30
const WORKERS = parseInt(process.env.WORKERS || '4', 10)

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? [...acc, [a.slice(2), arr[i + 1]]] : acc), []),
)

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.wav': 'audio/wav' }
const server = http.createServer((req, res) => {
  const p = path.join(DIST, decodeURIComponent(req.url.split('?')[0]))
  const file = fs.existsSync(p) && fs.statSync(p).isFile() ? p : path.join(DIST, 'index.html')
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' })
  fs.createReadStream(file).pipe(res)
})
await new Promise((r) => server.listen(0, r))
const URL_BASE = `http://127.0.0.1:${server.address().port}/index.html?render`

const browser = await chromium.launch({ args: ['--disable-gpu-vsync', '--disable-frame-rate-limit'] })

async function openPage() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.error('pageerror:', e.message))
  await page.goto(URL_BASE)
  await page.evaluate(() => window.__ready)
  await page.evaluate(() => window.__seek(0))
  return page
}

fs.mkdirSync(OUT, { recursive: true })

if (args.stills) {
  const dir = path.join(OUT, 'stills')
  fs.mkdirSync(dir, { recursive: true })
  const page = await openPage()
  for (const s of args.stills.split(',').map(Number)) {
    await page.evaluate((v) => window.__seek(v), s)
    await page.evaluate((v) => window.__seek(v), s)
    await page.screenshot({ path: path.join(dir, `t${s.toFixed(1).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 80 })
  }
  await browser.close()
  server.close()
  process.exit(0)
}

const duration = await (async () => {
  const p = await openPage()
  const d = await p.evaluate(() => window.__duration)
  await p.close()
  return d
})()
const from = parseFloat(args.from ?? '0')
const to = parseFloat(args.to ?? String(duration))
const f0 = Math.round(from * FPS)
const f1 = Math.round(to * FPS)
fs.mkdirSync(FRAMES, { recursive: true })

let done = 0
const started = Date.now()
async function worker(w) {
  const page = await openPage()
  for (let f = f0 + w; f < f1; f += WORKERS) {
    const file = path.join(FRAMES, `f${String(f).padStart(6, '0')}.jpg`)
    if (fs.existsSync(file)) {
      done++
      continue
    }
    await page.evaluate((v) => window.__seek(v), f / FPS)
    await page.screenshot({ path: file + '.tmp', type: 'jpeg', quality: 90 })
    fs.renameSync(file + '.tmp', file)
    done++
    if (done % 150 === 0) {
      const el = (Date.now() - started) / 1000
      console.log(`${done}/${f1 - f0} quadros • ${el.toFixed(0)}s • ETA ${((el / done) * (f1 - f0 - done)).toFixed(0)}s`)
    }
  }
  await page.close()
}
await Promise.all(Array.from({ length: WORKERS }, (_, w) => worker(w)))
await browser.close()
server.close()

const audio = path.join(ROOT, 'public', 'trilha.wav')
const outFile = path.join(OUT, args.out || 'ferradores.mp4')
const ff = [
  '-y',
  '-framerate', String(FPS),
  '-start_number', String(f0),
  '-i', path.join(FRAMES, 'f%06d.jpg'),
  ...(fs.existsSync(audio) ? ['-ss', String(from), '-t', String(to - from), '-i', audio] : []),
  '-frames:v', String(f1 - f0),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
  ...(fs.existsSync(audio) ? ['-af', 'loudnorm=I=-15:TP=-1.5:LRA=14', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest'] : []),
  outFile,
]
await new Promise((res, rej) => {
  const p = spawn('ffmpeg', ff, { stdio: ['ignore', 'ignore', 'inherit'] })
  p.on('exit', (c) => (c === 0 ? res() : rej(new Error('ffmpeg ' + c))))
})
console.log('OK ->', outFile)
