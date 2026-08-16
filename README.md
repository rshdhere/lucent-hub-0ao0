# Lucent Hub — Tic-Tac-Toe

Play classic tic-tac-toe in the browser: two-player local matches or vs an unbeatable CPU.

## Features

- 3×3 board with win / draw detection and highlighted winning line
- Two-player and vs-CPU modes (minimax AI)
- Running scoreboard with new-round and reset controls
- Keyboard navigation (arrow keys + Enter/Space)

## Getting started

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Health check: `GET /health` → `{ "ok": true }`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
