import { getJson } from './http.js';

// Open Library -> Internet Archive items that are openly downloadable only
export async function searchOpenLibrary({ q, lang, page }) {
  const url =
    `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}` +
    `&language=${lang.iso3}&has_fulltext=true&ebook_access=public` +
    `&fields=key,title,author_name,ia,cover_i&limit=20&page=${page}`;
  const data = await getJson(url);
  return data.docs
    .filter((d) => d.ia?.length)
    .map((d) => {
      const ia = d.ia[0];
      return {
        id: `ol-${d.key.split('/').pop()}`,
        title: d.title,
        authors: d.author_name || [],
        language: lang.code,
        source: 'Internet Archive',
        cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
        pageUrl: `https://archive.org/details/${ia}`,
        // IA generates these derivatives for most public items; not guaranteed for all
        links: [
          { format: 'epub', url: `https://archive.org/download/${ia}/${ia}.epub` },
          { format: 'pdf', url: `https://archive.org/download/${ia}/${ia}.pdf` },
        ],
      };
    });
}
