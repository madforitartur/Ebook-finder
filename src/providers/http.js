export async function getJson(url, ms = 8000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(ms),
    headers: { 'User-Agent': 'EbookFinder/1.0 (open-access aggregator)' },
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}
