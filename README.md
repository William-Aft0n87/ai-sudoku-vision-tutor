# AI Sudoku Vision & Tutor

Web app dimostrativa: foto OCR con Gemini, griglia editabile, suggerimento logico (naked/hidden single), solutore backtracking, hint progressivi e tutor vocale browser.

## Avvio
1. Installa Node.js 18+.
2. Copia `.env.example` in `.env` e inserisci la chiave API Gemini ottenuta da Google AI Studio.
3. Nel terminale, dalla cartella del progetto: `npm install` poi `npm start`.
4. Apri `http://localhost:3000`.

La chiave rimane sul backend e non viene inserita nel frontend. Non caricare `.env` su GitHub.

## Componenti
- Frontend vanilla HTML/CSS/JS responsive.
- Backend Express, endpoints `/api/ocr` e `/api/explain`.
- OCR multimodale via Gemini, JSON.
- Solver locale esatto via backtracking.
- Hint progressivi, sintesi vocale Web Speech API.

## Note
L'OCR richiede API key e connessione. Soluzione e suggerimento base funzionano localmente. L'API di spiegazione è opzionale: in assenza di chiave viene utilizzata la spiegazione logica locale.
