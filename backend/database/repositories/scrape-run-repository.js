import { query } from "../client.js";

export const scrapeRunRepository = {
  async startRun(sourceId) {
    const result = await query(
      `
        INSERT INTO scrape_runs (source_id, status)
        VALUES ($1, 'running')
        RETURNING id, source_id, started_at
      `,
      [sourceId],
    );

    return result.rows[0];
  },

  async finishRun(id, { status, jobsFound, jobsSaved, errorMessage = null }) {
    await query(
      `
        UPDATE scrape_runs
        SET
          status = $2,
          jobs_found = $3,
          jobs_saved = $4,
          error_message = $5,
          finished_at = NOW()
        WHERE id = $1
      `,
      [id, status, jobsFound, jobsSaved, errorMessage],
    );
  },
};
