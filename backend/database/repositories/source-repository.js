import { query } from "../client.js";

const mapSourceRow = (row) => ({
  id: Number(row.id),
  code: row.code,
  name: row.name,
  websiteUrl: row.website_url,
  listingUrl: row.listing_url,
  strategy: row.strategy,
  config: row.config,
  isActive: row.is_active,
  lastScrapedAt: row.last_scraped_at,
});

export const sourceRepository = {
  async upsertSources(sources) {
    for (const source of sources) {
      await query(
        `
          INSERT INTO sources (
            code,
            name,
            website_url,
            listing_url,
            strategy,
            config,
            is_active,
            updated_at
          )
          VALUES ($1,$2,$3,$4,$5,$6::jsonb,TRUE,NOW())
          ON CONFLICT (code) DO UPDATE SET
            name = EXCLUDED.name,
            website_url = EXCLUDED.website_url,
            listing_url = EXCLUDED.listing_url,
            strategy = EXCLUDED.strategy,
            config = EXCLUDED.config,
            updated_at = NOW()
        `,
        [
          source.code,
          source.name,
          source.websiteUrl,
          source.listingUrl,
          source.strategy,
          JSON.stringify(source.config ?? {}),
        ],
      );
    }
  },

  async listSources() {
    const result = await query(
      `
        SELECT *
        FROM sources
        ORDER BY name ASC
      `,
    );

    return result.rows.map(mapSourceRow);
  },

  async listActiveSources(selectedCodes = []) {
    const shouldFilter = selectedCodes.length > 0;
    const result = await query(
      `
        SELECT *
        FROM sources
        WHERE is_active = TRUE
          AND ($1::boolean = FALSE OR code = ANY($2::text[]))
        ORDER BY name ASC
      `,
      [shouldFilter, selectedCodes],
    );

    return result.rows.map(mapSourceRow);
  },

  async touchSource(id) {
    await query(
      `
        UPDATE sources
        SET
          last_scraped_at = NOW(),
          updated_at = NOW()
        WHERE id = $1
      `,
      [id],
    );
  },
};
