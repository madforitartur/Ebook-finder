import { getJson } from './http.js';

// Project Gutenberg via Gutendex (public-domain books)
export async function searchGutenberg({ q, lang, page }) {
  const url = `https://gutendex.com/books?search=${encodeURIComponent(q)}&languages=${lang.code}&page=${page}`;
  const data = await getJson(url);
  return data.results.map((b) => {
    const links = [];
    for (const [mime, href] of Object.entries(b.formats)) {
      if (mime.startsWith('application/epub+zip')) links.push({ format: 'epub', url: href });
      if (mime.startsWith('application/pdf')) links.push({ format: 'pdf', url: href });
    }
    return {
      id: `pg-${b.id}`,
      title: b.title,
      authors: b.authors.map((a) => a.name),
      language: lang.code,
      source: 'Project Gutenberg',
      cover: b.formats['image/jpeg'] || null,
      pageUrl: `https://www.gutenberg.org/ebooks/${b.id}`,
      links,
    };
  });
}
