# TecnoDug: sito + pipeline automatica (costo zero)

Ogni ora GitHub Actions controlla il canale YouTube. Se trova un video nuovo legge la trascrizione (o titolo e descrizione), fa scrivere un articolo all'AI, lo salva nel repository e ripubblica il sito.

```
YouTube RSS ──► GitHub Actions (ogni ora) ──► trascrizione / descrizione
                                          ──► AI gratuita (Google Gemini)
                                          ──► src/content/articoli/<slug>.md  (commit automatico)
                                          ──► astro build ──► GitHub Pages
```

| Pezzo | Servizio | Costo |
| --- | --- | --- |
| Rilevamento video | Feed RSS pubblico di YouTube | gratis, nessuna chiave |
| Automazione | GitHub Actions | gratis (repo pubblico: illimitato) |
| AI | Google Gemini (`gemini-3.5-flash-lite`), piano gratuito | gratis con limiti giornalieri |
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

## Logo

Il logo del sito è l'immagine del profilo del canale YouTube. A ogni esecuzione `scripts/aggiorna-logo.mjs` la confronta con quella salvata: se è cambiata la scarica, ritaglia lo sfondo (`public/logo.png`, trasparente), aggiorna `public/logo-grande.jpg` e ripubblica il sito. Il ritaglio funziona quando il disegno sta su uno sfondo di colore uniforme; altrimenti viene usata l'immagine intera. Da terminale: `npm run logo`.

## Google

La sitemap è su `.../tecnodug/sitemap-index.xml`. La proprietà di Search Console ("Prefisso URL") è verificata dal file `public/google84195d740561c84a.html`: non va cancellato, altrimenti la verifica decade. In alternativa si può usare il "Tag HTML", con il codice in `googleVerification` dentro `src/config.ts`.

## Personalizzare

- Nome, slogan, link del canale e categorie: `src/config.ts` (le categorie vanno aggiornate anche in `scripts/genera-articoli.mjs`).
- Colori e font: `src/styles/global.css`.
- Stile di scrittura dell'AI: `SYSTEM_PROMPT` in `scripts/genera-articoli.mjs`.
- Correggere un articolo: modifica il file `.md` in `src/content/articoli/` e fai commit; il sito si aggiorna da solo.

## Chiave AI: Google Gemini (gratis)

Senza chiave il sito viene pubblicato lo stesso, ma non nascono articoli nuovi.

1. Crea una chiave gratuita su https://aistudio.google.com/apikey.
2. Salvala nel repository come secret `AI_API_KEY`: **Settings → Secrets and variables → Actions → New repository secret**, oppure da terminale:
   ```powershell
   gh secret set AI_API_KEY -R TUO-UTENTE/tecnodug
   ```
3. Facoltativo: con le **Variables** `AI_ENDPOINT` e `AI_MODEL` puoi usare un altro servizio compatibile OpenAI.

Nota: GitHub Models, previsto all'inizio, non risponde più (il servizio è stato chiuso).

Nota: nel piano gratuito Google può usare i contenuti inviati per migliorare i suoi modelli. Qui si tratta di trascrizioni di video già pubblici.

## Sviluppo in locale

```powershell
npm install
npm run dev
```

Apri http://localhost:4321.
