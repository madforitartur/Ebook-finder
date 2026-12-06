# Ebook Finder
Meta-search over legal, open-access ebook sources.
    npm install && npm start   # http://localhost:3000
    docker build -t ebook-finder . && docker run -p 3000:3000 -v ebooks:/data ebook-finder
API: GET /api/search?q=dracula&lang=en&format=epub&page=1 · GET /api/languages · GET /api/health
Add a source: create src/providers/x.js returning the normalized book shape, add it to PROVIDERS in src/search.js.
