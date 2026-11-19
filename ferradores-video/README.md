# FERRADORES: O Último Porre do Multiverso

Vídeo paródia (≈3min34s, 1920×1080, 30 fps) animado com **[Motion](https://motion.dev)** + React,
a partir do roteiro "Vingadores: Doomsday — Ferradores".

## Como funciona

- Todo o filme é dirigido por **um único `MotionValue` de tempo** (`src/lib.jsx → time`).
  Cada cena deriva seus movimentos com `useTransform`, `motion.*`, `pathLength` etc.
- Isso permite dois modos:
  - **Preview** (tempo real, com áudio): `npm run dev` e clique na tela para tocar/pausar.
    Use `?t=120` na URL para começar em um ponto específico.
  - **Render** quadro a quadro, determinístico: `npm run render` (Chromium headless → JPGs → ffmpeg).
- Efeitos pesados (fogo, gelo, fumaça, feixes) são desenhados em `<canvas>` a partir do mesmo relógio.
- Trilha sonora e efeitos são **sintetizados** em Python (`audio/make_audio.py`) usando as marcações de `src/cues.json`.

## Gerar o vídeo

```bash
npm install
pip install numpy scipy
npm run audio      # gera public/trilha.wav
npm run build
npm run render     # gera out/ferradores.mp4
```

Trecho específico: `node render.mjs --from 60 --to 70 --out trecho.mp4`
Quadros de conferência: `node render.mjs --stills 5,30,90`

## Estrutura

| Arquivo | Conteúdo |
| --- | --- |
| `src/cues.json` | Tempos das cenas e dos efeitos sonoros (fonte única para vídeo e áudio) |
| `src/lib.jsx` | Relógio, legendas, narração, cartelas, flashes, tremor de câmera |
| `src/shapes.jsx` | Silhuetas SVG, portal, garrafa, máscara rachada, lâminas |
| `src/fx.js` | Efeitos em canvas (campo de batalha, fogo, gelo, vinho, tigre, HUD GIN-3000…) |
| `src/scenes/*` | Abertura, Cenas 1–4, créditos e pós-créditos |
