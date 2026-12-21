import { getCollection } from "astro:content";

/** Tutti gli articoli pubblicati, dal più recente. */
export async function getPosts() {
  const posts = await getCollection("articoli", ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
