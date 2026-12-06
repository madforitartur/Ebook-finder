import Fastify from 'fastify';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from './languages.js';
import { search } from './search.js';

const app = Fastify({ logger: true });
await app.register(rateLimit, { max: 60, timeWindow: '1 minute' });
await app.register(fastifyStatic, {
  root: path.join(path.dirname(fileURLToPath(import.meta.url)), '../public'),
});

app.get('/api/health', async () => ({ ok: true }));
app.get('/api/languages', async () => LANGUAGES.map(({ code, name }) => ({ code, name })));

app.get('/api/search', {
  schema: {
    querystring: {
      type: 'object',
      required: ['q'],
      properties: {
        q: { type: 'string', minLength: 2, maxLength: 120 },
        lang: { type: 'string', enum: LANGUAGES.map((l) => l.code), default: 'en' },
        format: { type: 'string', enum: ['all', 'pdf', 'epub'], default: 'all' },
        page: { type: 'integer', minimum: 1, maximum: 20, default: 1 },
      },
    },
  },
}, async (req) => {
  const { q, lang, format, page } = req.query;
  const results = await search({ q: q.trim(), langCode: lang, format, page });
  return { query: q, lang, format, page, count: results.length, results };
});

app.listen({ port: +process.env.PORT || 3000, host: '0.0.0.0' });
