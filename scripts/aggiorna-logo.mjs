#!/usr/bin/env node
/**
 * TecnoDug · tiene il logo del sito uguale all'immagine del profilo del canale YouTube.
 *
 * Legge la pagina pubblica del canale (nessuna chiave), confronta l'immagine con l'ultima
 * salvata in data/logo.json e, solo se è cambiata, scarica le nuove versioni in public/.
 * In caso di errore il logo attuale resta com'è.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const ROOT = path.resolve(import.meta.dirname, "..");
const STATO_FILE = path.join(ROOT, "data/logo.json");
const CHANNEL_ID = process.env.YT_CHANNEL_ID || "UCllKzIpl0jqRaHsGZFwX77Q";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

// File da creare: YouTube fornisce l'immagine già ridimensionata.
const VERSIONI = [
  { file: "logo.jpg", lato: 176 }, // navbar e icona della scheda
  { file: "logo-grande.jpg", lato: 900 }, // anteprime dei link
];

async function trovaImmagine() {
  const res = await fetch(`https://www.youtube.com/channel/${CHANNEL_ID}`, {
    headers: { "User-Agent": UA, "Accept-Language": "it" },
  });
  if (!res.ok) throw new Error(`pagina del canale non raggiungibile: HTTP ${res.status}`);
  const html = await res.text();
  const src = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  if (!src) throw new Error("immagine del canale non trovata nella pagina");
  const u = new URL(src);
  if (!/^yt\d\.(googleusercontent|ggpht)\.com$/.test(u.hostname)) {
    throw new Error(`indirizzo dell'immagine inatteso: ${u.hostname}`);
  }
  return `https://${u.hostname}${u.pathname.split("=")[0]}`; // senza i parametri di dimensione
}

async function scarica(base, lato) {
  const res = await fetch(`${base}=s${lato}-c-k-c0x00ffffff-no-rj`);
  if (!res.ok) throw new Error(`download del logo fallito: HTTP ${res.status}`);
  const dati = Buffer.from(await res.arrayBuffer());
  const isJpeg = dati[0] === 0xff && dati[1] === 0xd8;
  if (!isJpeg || dati.length < 1000) throw new Error("il file scaricato non è un'immagine JPEG valida");
  return dati;
}

async function main() {
  const stato = JSON.parse(await fs.readFile(STATO_FILE, "utf8").catch(() => "{}"));
  const base = await trovaImmagine();
  if (base === stato.origine) return console.log("Logo già aggiornato.");

  // Prima scarica tutto, poi scrive: niente aggiornamenti a metà.
  const immagini = await Promise.all(VERSIONI.map((v) => scarica(base, v.lato)));
  await Promise.all(VERSIONI.map((v, i) => fs.writeFile(path.join(ROOT, "public", v.file), immagini[i])));

  // La versione finisce nell'indirizzo del logo, così i browser non mostrano quello vecchio.
  const versione = createHash("sha256").update(immagini[0]).digest("hex").slice(0, 8);
  await fs.writeFile(STATO_FILE, JSON.stringify({ origine: base, versione }, null, 2) + "\n");
  console.log(`✓ logo aggiornato dal canale YouTube (versione ${versione})`);
}

main().catch((e) => {
  console.error(`✗ logo non aggiornato, resta quello attuale: ${e.message}`);
  process.exit(1);
});
