#!/usr/bin/env node
/**
 * TecnoDug · tiene il logo del sito uguale all'immagine del profilo del canale YouTube.
 *
 * Legge la pagina pubblica del canale (nessuna chiave), confronta l'immagine con l'ultima
 * salvata in data/logo.json e, solo se è cambiata, crea in public/:
 *   logo.png         disegno ritagliato, sfondo trasparente (navbar e icona della scheda)
 *   logo-grande.jpg  immagine originale (anteprime dei link)
 * In caso di errore il logo attuale resta com'è.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const STATO_FILE = path.join(ROOT, "data/logo.json");
const CHANNEL_ID = process.env.YT_CHANNEL_ID || "UCllKzIpl0jqRaHsGZFwX77Q";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";

const LOGO = path.join(ROOT, "public/logo.png");
const LOGO_GRANDE = path.join(ROOT, "public/logo-grande.jpg");
const LATO_LOGO = 256;
const SOGLIA_SFONDO = 150; // quanto un colore può allontanarsi dallo sfondo (alone compreso)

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

// formato: "rj" = JPEG, "rp" = PNG (senza artefatti, meglio per il ritaglio)
async function scarica(base, formato) {
  const res = await fetch(`${base}=s900-c-k-c0x00ffffff-no-${formato}`);
  if (!res.ok) throw new Error(`download del logo fallito: HTTP ${res.status}`);
  const dati = Buffer.from(await res.arrayBuffer());
  const { format } = await sharp(dati).metadata();
  if (format !== (formato === "rj" ? "jpeg" : "png")) throw new Error(`formato del logo inatteso: ${format}`);
  return dati;
}

/**
 * Toglie lo sfondo: parte dai bordi e si allarga finché il colore somiglia a quello degli
 * angoli, fermandosi al contorno del disegno. Le zone scure interne restano intatte.
 * Se il ritaglio non è credibile (es. un logo a tutto campo) restituisce null.
 */
async function ritaglia(immagine) {
  const { data, info } = await sharp(immagine).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const angoli = [0, w - 1, (h - 1) * w, h * w - 1];
  const sfondo = [0, 1, 2].map((c) => angoli.reduce((s, p) => s + data[p * 3 + c], 0) / 4);
  const distanza = (p) => Math.hypot(...sfondo.map((v, c) => data[p * 3 + c] - v));
  if (angoli.some((p) => distanza(p) > 40)) return null; // angoli diversi: sfondo non uniforme

  const maschera = Buffer.alloc(w * h, 255); // 255 = disegno, 0 = sfondo
  const coda = [];
  const visita = (p) => {
    if (maschera[p] && distanza(p) < SOGLIA_SFONDO) { maschera[p] = 0; coda.push(p); }
  };
  for (let x = 0; x < w; x++) { visita(x); visita((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { visita(y * w); visita(y * w + w - 1); }
  while (coda.length) {
    const p = coda.pop(), x = p % w;
    if (x > 0) visita(p - 1);
    if (x < w - 1) visita(p + 1);
    if (p >= w) visita(p - w);
    if (p < w * (h - 1)) visita(p + w);
  }

  let x0 = w, y0 = h, x1 = -1, y1 = -1, pieni = 0;
  for (let p = 0; p < w * h; p++) {
    if (!maschera[p]) continue;
    const x = p % w, y = (p - x) / w;
    pieni++;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const area = (x1 - x0 + 1) * (y1 - y0 + 1);
  if (pieni < w * h * 0.08 || pieni > w * h * 0.9 || pieni < area * 0.35) return null;

  const alfa = await sharp(maschera, { raw: { width: w, height: h, channels: 1 } })
    .blur(0.8).extractChannel(0).raw().toBuffer(); // bordo morbido
  const ritagliato = await sharp(data, { raw: { width: w, height: h, channels: 3 } })
    .joinChannel(alfa, { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
  return sharp(ritagliato).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 }).png().toBuffer();
}

async function main() {
  const stato = JSON.parse(await fs.readFile(STATO_FILE, "utf8").catch(() => "{}"));
  const base = await trovaImmagine();
  const esiste = await fs.access(LOGO).then(() => true, () => false);
  if (base === stato.origine && esiste) return console.log("Logo già aggiornato.");

  // Prima scarica tutto, poi scrive: niente aggiornamenti a metà.
  const [grande, originale] = await Promise.all([scarica(base, "rj"), scarica(base, "rp")]);
  const ritagliato = await ritaglia(originale);
  if (!ritagliato) console.log("⚠ sfondo non ritagliabile in automatico: uso l'immagine intera.");
  const logo = await sharp(ritagliato ?? originale)
    .resize(LATO_LOGO, LATO_LOGO, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 }).toBuffer();
  await Promise.all([fs.writeFile(LOGO, logo), fs.writeFile(LOGO_GRANDE, grande)]);

  // La versione finisce nell'indirizzo del logo, così i browser non mostrano quello vecchio.
  const versione = createHash("sha256").update(logo).digest("hex").slice(0, 8);
  await fs.writeFile(STATO_FILE, JSON.stringify({ origine: base, versione }, null, 2) + "\n");
  console.log(`✓ logo aggiornato dal canale YouTube (versione ${versione})`);
}

main().catch((e) => {
  console.error(`✗ logo non aggiornato, resta quello attuale: ${e.message}`);
  process.exit(1);
});
