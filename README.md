# TecnoDug: sito + pipeline automatica (costo zero)

Ogni ora GitHub Actions controlla il canale YouTube. Se trova un video nuovo legge la trascrizione (o titolo e descrizione), fa scrivere un articolo all'AI, lo salva nel repository e ripubblica il sito.

```
YouTube RSS ──► GitHub Actions (ogni ora) ──► trascrizione / descrizione
                                          ──► AI gratuita (GitHub Models)
                                          ──► src/content/articoli/<slug>.md  (commit automatico)
                                          ──► astro build ──► GitHub Pages
```

| Pezzo | Servizio | Costo |
| --- | --- | --- |
| Rilevamento video | Feed RSS pubblico di YouTube | gratis, nessuna chiave |
| Automazione | GitHub Actions | gratis (repo pubblico: illimitato) |
| AI | GitHub Models (`openai/gpt-4.1`) | gratis con limiti giornalieri |
| Sito | Astro (statico) | gratis |
| Hosting | GitHub Pages | gratis |

## Messa online (una volta sola)

1. Crea un repository **pubblico** su GitHub (es. `tecnodug`) e carica questa cartella:
   ```powershell
   git init -b main
   git add .
   git commit -m "Primo commit TecnoDug"
   git remote add origin https://github.com/TUO-UTENTE/tecnodug.git
   git push -u origin main
   ```
2. **Settings → Pages → Source: GitHub Actions**.
3. Tab **Actions → "Nuovi video → articoli → sito" → Run workflow** per il primo avvio.
4. Il sito sarà su `https://TUO-UTENTE.github.io/tecnodug/`.

Il canale è già impostato: **TecnoDug (@tecnodug)**, ID `UCllKzIpl0jqRaHsGZFwX77Q`, in `src/config.ts` e `scripts/genera-articoli.mjs`.
Gli Shorts vengono saltati.

Il feed RSS di YouTube contiene solo gli **ultimi 15 video**. Al primo avvio la pipeline elabora 2 video per esecuzione (ogni ora), partendo dal più vecchio, finché li ha fatti tutti. Poi segue i video nuovi man mano che li pubblichi.
Se non vuoi l'articolo per un video, aggiungi il suo ID in `data/video-processati.json`.

## Personalizzare

- Nome, slogan, link del canale e categorie: `src/config.ts` (le categorie vanno aggiornate anche in `scripts/genera-articoli.mjs`).
- Colori e font: `src/styles/global.css`.
- Stile di scrittura dell'AI: `SYSTEM_PROMPT` in `scripts/genera-articoli.mjs`.
- Correggere un articolo: modifica il file `.md` in `src/content/articoli/` e fai commit; il sito si aggiorna da solo.

## Alternativa AI: Google Gemini (sempre gratis)

GitHub Models ha limiti per richiesta piuttosto stretti, per cui le trascrizioni lunghe vengono accorciate. Con il piano gratuito di Gemini i limiti sono più ampi:

1. Crea una chiave su https://aistudio.google.com/apikey.
2. **Secrets** → `AI_API_KEY` = la chiave.
3. **Variables** → `AI_ENDPOINT` = `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`,
   `AI_MODEL` = `gemini-2.5-flash`, `MAX_TRANSCRIPT_CHARS` = `60000`.

Nota: nel piano gratuito Google può usare i contenuti inviati per migliorare i suoi modelli. Qui si tratta di trascrizioni di video già pubblici.

## Sviluppo in locale

```powershell
npm install
npm run dev
```

Apri http://localhost:4321.
