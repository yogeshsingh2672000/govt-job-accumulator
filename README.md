# Govt Job Accumulator

Phase 1 contains:

- `frontend`: minimal Next.js UI for listing and viewing scraped jobs
- `backend`: Node.js ES module services for scraping, API serving, and PostgreSQL persistence
- `docker-compose.yml`: local PostgreSQL database bootstrap

## Local setup

1. Start PostgreSQL
   - `docker compose up -d`
2. Configure backend
   - copy `backend/.env.example` to `backend/.env`
3. Configure frontend
   - copy `frontend/.env.example` to `frontend/.env`
4. Install backend dependencies
   - `cd backend`
   - `npm.cmd install`
5. Run database migration
   - `npm.cmd run db:migrate`
6. Run one scrape
   - `npm.cmd run scrape:once`
7. Start backend API
   - `npm.cmd run dev:api`
8. Start frontend
   - `cd ../frontend`
   - `npm.cmd run dev`

## Phase 1 flow

1. Ingestion service seeds the configured official sources
2. Scraper fetches listings and parses PDF text when available
3. Extracted fields are normalized into PostgreSQL
4. Frontend reads the backend API and renders a minimal jobs UI
