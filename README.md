# BolKhata 🎙️📒 — Voice-first Kirana Ledger

Counter ledger and micro-inventory for Indian neighborhood stores. Speak in Hinglish, and BolKhata updates udhaar and stock.
Runs fully offline in the browser with a local parser: **no API keys, no backend**.

## Run
```bash
docker compose up --build
# open http://localhost:3000
```
No `.env` is needed. `.env.example` only shows the optional Gemini key placeholder.

## Features
- Local Hinglish NLP: multi-intent splitting (`aur`, `and`, `,`, `tatha`), Hindi number words (`dedh sau`, `paanch sau`, `unnis`), unit-bound parsing, and fractions (`aadha`, `pav`, `sawa`, `dedh`, `dhai`, `500 gram → 0.5 kg`)
- Fuzzy phonetic matching: Levenshtein plus a Hindi/English grocery alias dictionary (`Sures → Suresh Patil`, `Tata Namak → Tata Salt`)
- All 5 safeguards:
  1. Duplicate-name two-panel picker ("Kaunse Ramesh?")
  2. Missing-amount keypad (never saves ₹0)
  3. Manual New Entry drawer instead of auto-creating noisy rows
  4. 30-second duplicate-transaction guard with "Force Save Anyway"
  5. Hinglish spoken readback and audio chime, with a mute toggle
- Canvas waveform (Web Audio analyser, with a simulated reactive fallback), animated number roll-ups, and an 8-second toast with countdown, Edit Manually and Re-speak
- 3-step audio tutorial in Hinglish (first visit, replayable), a push-to-talk mic that is never always-on (Spacebar shortcut, tap again to cancel), and localStorage persistence

## Try these (voice or Demo Chips)
- `Ramesh Sharma ke 140 rupaye udhaar likho aur 2 packet doodh stock se kam karo`
- `Ramesh ke 200 rupaye udhaar likho` → picker
- `Sunita ji ne 500 rupaye jama kiye aur aadha kilo cheeni stock se kam karo`
- `Suresh ke udhaar likho` → amount keypad
- `Kavita Joshi ke 300 rupaye udhaar likho` → New Entry drawer
- `Sures ke 50 rupaye jama aur 2 packet Tata Namak stock se kam karo` → fuzzy match
- `Ramesh Sharma ka hisaab dikhao` → history accordion
- Run the same udhaar command twice within 30 seconds to trigger the duplicate guard.

Speech recognition needs Chrome or Edge with microphone permission. Without it, use the Demo Chips.
