#!/usr/bin/env node
/**
 * TecnoDug · pipeline automatica
 *   nuovo video (feed RSS YouTube) -> trascrizione o descrizione -> articolo AI -> file Markdown
 *
 * Gira dentro GitHub Actions, a costo zero:
 *  - il feed RSS di YouTube è pubblico e non richiede chiavi;
 *  - l'AI di default è il piano gratuito di Google Gemini (secret AI_API_KEY, vedi README);
 *    funziona qualunque endpoint compatibile OpenAI impostando AI_ENDPOINT e AI_MODEL.
 *
 * Variabili d'ambiente:
 *  YT_CHANNEL_ID          ID del canale (default: TecnoDug, UCllKzIpl0jqRaHsGZFwX77Q)
 *  AI_ENDPOINT            endpoint compatibile OpenAI /chat/completions
 *  AI_MODEL               nome del modello
 *  AI_API_KEY             chiave per l'endpoint (Gemini: da aistudio.google.com)
 *  MAX_ARTICOLI_PER_RUN   quanti video elaborare per esecuzione (default 2)
 *  MAX_TRANSCRIPT_CHARS   lunghezza massima della trascrizione inviata (default 18000)
 *  SKIP_SHORTS            "false" per includere anche gli Shorts (default: esclusi)
 */
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const ARTICOLI_DIR = path.join(ROOT, "src/content/articoli");
const STATO_FILE = path.join(ROOT, "data/video-processati.json");

// Canale TecnoDug (@tecnodug). Si può sovrascrivere con la variabile YT_CHANNEL_ID.
const CHANNEL_ID = process.env.YT_CHANNEL_ID || "UCllKzIpl0jqRaHsGZFwX77Q";
const AI_ENDPOINT = process.env.AI_ENDPOINT || "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const AI_MODEL = process.env.AI_MODEL || "gemini-3.5-flash-lite";
const AI_KEY = process.env.AI_API_KEY;
const MAX_PER_RUN = Number(process.env.MAX_ARTICOLI_PER_RUN || 2);
const MAX_TRANSCRIPT_CHARS = Number(process.env.MAX_TRANSCRIPT_CHARS || 18000);
const SKIP_SHORTS = process.env.SKIP_SHORTS !== "false";

const CATEGORIE = [
  "Smartphone", "PC e Hardware", "Software e App", "Guide",
  "Gaming", "Smart Home", "Intelligenza Artificiale",
];

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

// ---------- utilità ----------
const decodeEntities = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
   .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
   .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

const slugify = (t) =>
  t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
   .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  return m ? decodeEntities(m[1].trim()) : "";
};

// ---------- 1. feed RSS: ultimi 15 video del canale ----------
async function leggiFeed() {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`);
  if (!res.ok) throw new Error(`Feed YouTube non raggiungibile: HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => ({
    id: tag(e, "yt:videoId"),
    title: tag(e, "title"),
    published: tag(e, "published"),
    description: tag(e, "media:description"),
    link: (e.match(/<link[^>]+href="([^"]+)"/) || [])[1] || "",
  }));
}

// Toglie dalla descrizione la parte fissa che c'è in ogni video (social, partner, musica).
function pulisciDescrizione(d) {
  const tagli = [/\n\s*Segui TecnoDug sui social/i, /\n\s*Official Media Partners/i, /\n\s*Intro TecnoDug/i];
  let out = d;
  for (const re of tagli) {
    const i = out.search(re);
    if (i !== -1) out = out.slice(0, i);
  }
  return out.trim();
}

// ---------- 2. trascrizione (best effort, con fallback sulla descrizione) ----------
async function leggiTrascrizione(videoId) {
  try {
    const page = await fetch(`https://www.youtube.com/watch?v=${videoId}&hl=it`, {
      headers: { "User-Agent": UA, "Accept-Language": "it-IT,it;q=0.9", Cookie: "CONSENT=YES+1" },
    }).then((r) => r.text());

    const m = page.match(/"captionTracks":(\[.*?\])/);
    if (!m) return null;
    const tracks = JSON.parse(m[1]);
    const track =
      tracks.find((t) => t.languageCode === "it" && t.kind !== "asr") ||
      tracks.find((t) => t.languageCode === "it") ||
      tracks[0];
    if (!track?.baseUrl) return null;

    const xml = await fetch(track.baseUrl, { headers: { "User-Agent": UA } }).then((r) => r.text());
    const testo = [...xml.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)]
      .map(([, t]) => decodeEntities(decodeEntities(t)).replace(/\s+/g, " "))
      .join(" ")
      .trim();
    return testo.length > 200 ? testo : null;
  } catch (err) {
    console.warn(`  ! trascrizione non disponibile (${err.message})`);
    return null;
  }
}

// ---------- 3. generazione articolo con AI ----------
const SYSTEM_PROMPT = `Sei il redattore del blog tech "TecnoDug", collegato all'omonimo canale YouTube.
Trasformi il contenuto di un video in un articolo in italiano chiaro, accurato e approfondito,
utile anche a chi non guarda il video. Scrivi in modo diretto e amichevole, senza frasi di riempimento.
Il canale pubblica soprattutto tutorial ("Come installare...", "Come configurare...").
Spesso hai solo titolo e breve descrizione: in quel caso spiega la procedura standard e consolidata
per quell'argomento (requisiti, passaggi, impostazioni utili, problemi comuni), usando solo
informazioni di cui sei sicuro. Non attribuire al video dettagli che non compaiono nel materiale
(niente "nel video vediamo che..." se non è scritto), non inventare prezzi, versioni o specifiche,
e quando le voci di menu possono variare tra versioni o produttori dillo esplicitamente.
Se il materiale contiene link ufficiali per scaricare il software, citali nell'articolo.`;

function promptUtente(video, fonte, testo) {
  return `Video: "${video.title}"
Fonte del materiale: ${fonte}

MATERIALE:
"""
${testo}
"""

Rispondi SOLO con un oggetto JSON con questi campi:
- "title": titolo SEO dell'articolo (max 70 caratteri), in italiano
- "description": meta description (max 155 caratteri)
- "category": una tra ${CATEGORIE.map((c) => `"${c}"`).join(", ")}
- "tags": da 3 a 6 parole chiave brevi, minuscole
- "summary": da 3 a 5 punti di riassunto schematico (frasi brevi)
- "keySteps": da 3 a 7 passaggi chiave o concetti principali, in ordine
- "body": il corpo dell'articolo in Markdown, 500-1000 parole, organizzato in sezioni con titoli "## "
  (ed eventualmente "### "). Includi un'introduzione senza titolo, almeno 3 sezioni e una sezione
  finale "## Conclusioni". Usa elenchi, tabelle o **grassetti** dove aiutano la lettura.
  Non ripetere il titolo come H1 e non incorporare il video.`;
}

const attendi = (ms) => new Promise((r) => setTimeout(r, ms));

async function generaArticolo(video, fonte, testo) {
  const richiesta = JSON.stringify({
    model: AI_MODEL,
    temperature: 0.6,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: promptUtente(video, fonte, testo) },
    ],
  });
  // Servizio sovraccarico (503) o troppe richieste (429): riprova con pause crescenti.
  const pause = [20_000, 60_000, 120_000];
  let res, bodyText;
  for (let tentativo = 0; ; tentativo++) {
    res = await fetch(AI_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${AI_KEY}` },
      body: richiesta,
    });
    bodyText = await res.text();
    if (![429, 500, 503].includes(res.status) || tentativo >= pause.length) break;
    console.log(`  … AI occupata (HTTP ${res.status}), nuovo tentativo tra ${pause[tentativo] / 1000}s`);
    await attendi(pause[tentativo]);
  }
  if (!res.ok) throw new Error(`AI HTTP ${res.status}: ${bodyText.slice(0, 400)}`);
  let data;
  try { data = JSON.parse(bodyText); }
  catch { throw new Error(`Risposta AI non valida (controlla endpoint e chiave): ${bodyText.slice(0, 200)}`); }
  const raw = data.choices?.[0]?.message?.content ?? "";
  const json = JSON.parse(raw.replace(/^```(?:json)?\s*|\s*```$/g, ""));

  if (!json.title || !json.body) throw new Error("Risposta AI incompleta (manca title o body)");
  if (!CATEGORIE.includes(json.category)) json.category = "Guide";
  return json;
}

// ---------- 4. scrittura del file Markdown ----------
async function slugLibero(base) {
  let slug = base, n = 2;
  for (;;) {
    try { await fs.access(path.join(ARTICOLI_DIR, `${slug}.md`)); slug = `${base}-${n++}`; }
    catch { return slug; }
  }
}

async function scriviArticolo(video, art) {
  const slug = await slugLibero(slugify(art.title) || video.id);
  const y = (v) => JSON.stringify(v); // le stringhe JSON sono YAML valido
  const frontmatter = [
    "---",
    `title: ${y(art.title.slice(0, 120))}`,
    `description: ${y(String(art.description || "").slice(0, 200))}`,
    `date: ${video.published}`,
    `youtubeId: ${y(video.id)}`,
    `category: ${y(art.category)}`,
    `tags: ${y((art.tags || []).slice(0, 6))}`,
    `summary: ${y(art.summary || [])}`,
    `keySteps: ${y(art.keySteps || [])}`,
    "---",
    "",
  ].join("\n");
  await fs.writeFile(path.join(ARTICOLI_DIR, `${slug}.md`), frontmatter + art.body.trim() + "\n");
  return slug;
}

// ---------- main ----------
async function main() {
  if (!CHANNEL_ID) throw new Error("Imposta YT_CHANNEL_ID (Settings > Secrets and variables > Actions > Variables).");
  if (!AI_KEY) {
    console.log("⚠ Manca il secret AI_API_KEY (chiave Gemini gratuita): nessun articolo generato. Vedi README.");
    return;
  }

  await fs.mkdir(ARTICOLI_DIR, { recursive: true });
  const stato = JSON.parse(await fs.readFile(STATO_FILE, "utf8").catch(() => '{"processati":[]}'));
  const fatti = new Set(stato.processati);

  const video = (await leggiFeed())
    .filter((v) => v.id && !fatti.has(v.id))
    .filter((v) => !(SKIP_SHORTS && (v.link.includes("/shorts/") || /#shorts/i.test(v.title + v.description))))
    .sort((a, b) => a.published.localeCompare(b.published)) // dal più vecchio
    .slice(0, MAX_PER_RUN);

  if (video.length === 0) { console.log("Nessun video nuovo."); return; }

  let errori = 0;
  for (const v of video) {
    console.log(`▶ ${v.title} (${v.id})`);
    try {
      let testo = await leggiTrascrizione(v.id);
      let fonte = "trascrizione del video";
      if (!testo) {
        testo = `Titolo: ${v.title}\n\nDescrizione:\n${pulisciDescrizione(v.description) || "(nessuna descrizione)"}`;
        fonte = "titolo e descrizione del video (trascrizione non disponibile)";
      }
      if (testo.length > MAX_TRANSCRIPT_CHARS) {
        console.warn(`  ! testo di ${testo.length} caratteri accorciato a ${MAX_TRANSCRIPT_CHARS} (limite del piano gratuito)`);
        testo = testo.slice(0, MAX_TRANSCRIPT_CHARS);
      }
      console.log(`  fonte: ${fonte}`);

      const art = await generaArticolo(v, fonte, testo);
      const slug = await scriviArticolo(v, art);
      fatti.add(v.id);
      console.log(`  ✓ creato src/content/articoli/${slug}.md`);
    } catch (err) {
      errori++;
      console.error(`  ✗ errore, riproverò alla prossima esecuzione: ${err.message}`);
    }
  }

  await fs.mkdir(path.dirname(STATO_FILE), { recursive: true });
  await fs.writeFile(STATO_FILE, JSON.stringify({ processati: [...fatti] }, null, 2) + "\n");
  if (errori === video.length) process.exitCode = 1;
}

main().catch((err) => { console.error(err.message); process.exit(1); });
