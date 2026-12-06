import { cache, logSearch } from './db.js';
import { LANGUAGES } from './languages.js';
import { searchGutenberg } from './providers/gutenberg.js';
import { searchOpenLibrary } from './providers/openlibrary.js';

const PROVIDERS = [searchGutenberg, searchOpenLibrary]; // add new sources here

export async function search({ q, langCode, format, page }) {
  const lang = LANGUAGES.find((l) => l.code === langCode);
  const key = `${q.toLowerCase()}|${lang.code}|${page}`;
  let items = cache.get(key);

  if (!items) {
    const settled = await Promise.allSettled(PROVIDERS.map((p) => p({ q, lang, page })));
    items = settled.flatMap((r) => (r.status === 'fulfilled' ? r.value : []));
    const failed = settled.filter((r) => r.status === 'rejected').length;
    if (failed < PROVIDERS.length) cache.set(key, items); // don't cache total outages
  }

  const seen = new Set();
  const results = items
    .map((b) => ({ ...b, links: format === 'all' ? b.links : b.links.filter((l) => l.format === format) }))
    .filter((b) => b.links.length)
    .filter((b) => {
      const k = `${b.title}|${b.authors[0] || ''}`.toLowerCase();
      return seen.has(k) ? false : (seen.add(k), true);
    });

  logSearch(q, lang.code, format, results.length);
  return results;
}
