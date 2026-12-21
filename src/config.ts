// Impostazioni del sito: modifica qui nome, canale e categorie.
export const SITE = {
  name: "TecnoDug",
  tagline: "Tecnologia spiegata chiara, video dopo video.",
  description:
    "Recensioni, guide e approfondimenti tech dal canale YouTube TecnoDug, trasformati in articoli completi.",
  youtubeUrl: "https://www.youtube.com/@tecnodug",
  youtubeChannelId: "UCllKzIpl0jqRaHsGZFwX77Q", // canale TecnoDug
  lang: "it",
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

// Prefissa i link con il "base" (necessario su GitHub Pages senza dominio).
export function url(path = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/${path.replace(/^\//, "")}`;
}
