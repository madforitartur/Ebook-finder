import Database from 'better-sqlite3';
const db = new Database(process.env.DB_PATH || './app.db');
db.pragma('journal_mode = WAL');
db.exec(`
CREATE TABLE IF NOT EXISTS search_cache (
  key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS search_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  query TEXT NOT NULL,
  lang TEXT NOT NULL,
  format TEXT NOT NULL,
  result_count INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_log_created ON search_log(created_at);
`);
const TTL = 60 * 60 * 1000;
const get = db.prepare('SELECT payload, created_at FROM search_cache WHERE key = ?');
const put = db.prepare('INSERT OR REPLACE INTO search_cache VALUES (?, ?, ?)');
const log = db.prepare('INSERT INTO search_log (query, lang, format, result_count, created_at) VALUES (?,?,?,?,?)');
export const cache = {
  get(key) {
    const r = get.get(key);
    return r && Date.now() - r.created_at < TTL ? JSON.parse(r.payload) : null;
  },
  set: (key, val) => put.run(key, JSON.stringify(val), Date.now()),
};
export const logSearch = (q, lang, format, n) => log.run(q, lang, format, n, Date.now());
