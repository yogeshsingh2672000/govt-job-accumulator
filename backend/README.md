# Backend

Phase 1 backend is a single Node.js monolith with a clean folder structure:

- `api`: public HTTP API and route handlers
- `ingestion`: source registry and scrape orchestration
- `config`: environment parsing
- `database`: PostgreSQL client, migrations, and repositories
- `scraping`: HTML/PDF extraction logic
- `shared`: normalization helpers shared across modules

## Getting started

1. Copy `.env.example` to `.env`
2. Install dependencies with `npm.cmd install`
3. Start PostgreSQL from the repo root with `docker compose up -d`
4. Run migrations with `npm.cmd run db:migrate`
5. Run the scraper once with `npm.cmd run scrape:once`
6. Start the API with `npm.cmd run dev:api`

## Notes

- The backend uses one `package.json` only and native Node.js ES modules only.
- Phase 1 seeds a sample official source for SSC notices using a generic table scraper.
- The ingestion service can run once or on an interval using `SCRAPE_INTERVAL_MINUTES`.
- Use `npm.cmd run db:reset` if you want a clean local database during development.
