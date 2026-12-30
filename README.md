# Musey Talkable — Dale's adjustable Muse-like dragon

Mira-line flow dragon face + talk + your brain + memory + skills + project hands.
Everything adjustable in ⚙️, no code for Dale. Nothing deployed/installed yet.

## Works now (browser)
1. Open `index.html` in Chrome/Edge, best via `http://localhost` (mic needs permission + https/localhost).
2. ⚙️ change: name, persona/soul, face picture, line colours, glow, speed, size, voice + speed/pitch, brain, memory, skills.
3. Brain: Ollama `http://localhost:11434` model `qwen3.5:9b`, OR OpenAI-compatible address+model+your key (key never saved), OR Demo echo to test voice.
4. 🎤 talk or type. She speaks back, mouth/glow pulse. Save/load settings JSON (key excluded).

## Desktop app package (built, NOT installed — Dale previews first)
- `package.json` + `desktop/main.js` + `desktop/preload.js` = Electron shell:
  floating always-on-top window, tray icon (close = hide, stays connected while PC on),
  Start-with-Windows toggle, 📁 project folder picker, 🧠 memory / 🧩 skills folders.
- Hands gate: dragon lists/reads only inside the folder Dale picks; writing a file or
  opening a link pops Allow/No first. No shell commands. No deleting.
- Folders: `memory/` (memory.md), `skills/` (drop skill .md copies), `projects/`, `face/`.
- PC install step later, with Dale's go: install Node.js, then in this folder
  `npm install` (downloads Electron, ~200MB) then `npm start`. Or `npm run pack-win`
  for a portable .exe. Unsigned app = Windows SmartScreen "More info → Run anyway" once.

## Pattern note (LyraAI check, 2026-12-30)
LyraAI (github.com/mhndhayek/LyraAI) = Electron main/renderer split, preload bridge,
memory on disk, own model endpoint (Ollama/LM Studio), tools behind approval gate,
VRM face (not picture-in, not Mira lines). Licence: PolyForm Noncommercial 1.0.0
(free personal/noncommercial, not commercial) — so pattern borrowed in spirit only,
no code copied into Dale's package.
