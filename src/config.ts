import logo from "../data/logo.json";

// Impostazioni del sito: modifica qui nome, canale e categorie.
export const SITE = {
  name: "TecnoDug",
  tagline: "guide e tutorial tech dal canale YouTube",
  description:
    "TecnoDug è il sito del canale YouTube TecnoDug: guide e tutorial su Windows, smartphone, programmi e hardware, spiegati passo passo in italiano.",
  youtubeUrl: "https://www.youtube.com/@tecnodug",
  youtubeChannelId: "UCllKzIpl0jqRaHsGZFwX77Q", // canale TecnoDug
  lang: "it",
  // Codice di Google Search Console (metodo "Tag HTML"): solo il valore di content="...". Non è segreto.
  googleVerification: "6jn1FR8ugahmW__UJFDsmKkGRu_2QZhJHErzvkVvKvI",
};

// Le categorie ammesse: l'AI sceglie sempre una di queste.
export const CATEGORIE = [
  "Smartphone",
  "PC e Hardware",
  "Software e App",
  "Guide",
  "Gaming",
  "Smart Home",
  "Intelligenza Artificiale",
] as const;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Logo del canale YouTube, aggiornato da scripts/aggiorna-logo.mjs.
export const logoUrl = (file: "logo.png" | "logo-grande.jpg" = "logo.png") =>
  `${url(file)}?v=${logo.versione}`;

// Prefissa i link con il "base" (necessario su GitHub Pages senza dominio).
export function url(path = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}
