import { query } from "../client.js";

const mapJobRow = (row) => ({
  id: Number(row.id),
  title: row.title,
  organization: row.organization,
  location: row.location,
  qualification: row.qualification,
  vacancyCount: row.vacancy_count,
  ageLimit: row.age_limit,
  salaryText: row.salary_text,
  applicationFee: row.application_fee,
  applicationStartDate: row.application_start_date,
  applicationEndDate: row.application_end_date,
  sourcePostedAt: row.source_posted_at,
  description: row.description,
  summary: row.summary,
  applyUrl: row.apply_url,
  notificationUrl: row.notification_url,
  sourceItemUrl: row.source_item_url,
  rawText: row.raw_text,
  metadata: row.metadata,
  scrapedAt: row.scraped_at,
  source: {
    id: Number(row.source_id),
    code: row.source_code,
    name: row.source_name,
    websiteUrl: row.source_website_url,
    listingUrl: row.source_listing_url,
  },
});

export const jobRepository = {
  async listJobs({ page, limit, search, sourceCode }) {
    const offset = (page - 1) * limit;
    const searchTerm = search?.trim() ? `%${search.trim()}%` : null;
    const values = [searchTerm, sourceCode ?? null, limit, offset];

    const whereClause = `
      WHERE ($1::text IS NULL OR (
        jobs.title ILIKE $1 OR
        jobs.organization ILIKE $1 OR
        COALESCE(jobs.location, '') ILIKE $1 OR
        COALESCE(jobs.qualification, '') ILIKE $1
      ))
      AND ($2::text IS NULL OR sources.code = $2)
    `;

    const rows = await query(
      `
        SELECT
          jobs.*,
          sources.code AS source_code,
          sources.name AS source_name,
          sources.website_url AS source_website_url,
          sources.listing_url AS source_listing_url
        FROM jobs
        INNER JOIN sources ON sources.id = jobs.source_id
        ${whereClause}
        ORDER BY COALESCE(jobs.application_end_date, jobs.source_posted_at, jobs.created_at) DESC, jobs.id DESC
        LIMIT $3 OFFSET $4
      `,
      values,
    );

    const countResult = await query(
      `
        SELECT COUNT(*)::int AS total
        FROM jobs
        INNER JOIN sources ON sources.id = jobs.source_id
        ${whereClause}
      `,
      values.slice(0, 2),
    );

    return {
      data: rows.rows.map(mapJobRow),
      pagination: {
        page,
        limit,
        total: countResult.rows[0]?.total ?? 0,
      },
    };
  },

  async getJobById(id) {
    const result = await query(
      `
        SELECT
          jobs.*,
          sources.code AS source_code,
          sources.name AS source_name,
          sources.website_url AS source_website_url,
          sources.listing_url AS source_listing_url
        FROM jobs
        INNER JOIN sources ON sources.id = jobs.source_id
        WHERE jobs.id = $1
      `,
      [id],
    );

    return result.rows[0] ? mapJobRow(result.rows[0]) : null;
  },

  async upsertJobs(sourceId, jobs) {
    let savedCount = 0;

    for (const job of jobs) {
      await query(
        `
          INSERT INTO jobs (
            source_id,
            title,
            organization,
            location,
            qualification,
            vacancy_count,
            age_limit,
            salary_text,
            application_fee,
            application_start_date,
            application_end_date,
            source_posted_at,
            description,
            summary,
            apply_url,
            notification_url,
            source_item_url,
            raw_text,
            external_id,
            fingerprint,
            metadata,
            scraped_at,
            updated_at
          )
          VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21::jsonb,NOW(),NOW()
          )
          ON CONFLICT (fingerprint) DO UPDATE SET
            title = EXCLUDED.title,
            organization = EXCLUDED.organization,
            location = EXCLUDED.location,
            qualification = EXCLUDED.qualification,
            vacancy_count = EXCLUDED.vacancy_count,
            age_limit = EXCLUDED.age_limit,
            salary_text = EXCLUDED.salary_text,
            application_fee = EXCLUDED.application_fee,
            application_start_date = EXCLUDED.application_start_date,
            application_end_date = EXCLUDED.application_end_date,
            source_posted_at = EXCLUDED.source_posted_at,
            description = EXCLUDED.description,
            summary = EXCLUDED.summary,
            apply_url = EXCLUDED.apply_url,
            notification_url = EXCLUDED.notification_url,
            source_item_url = EXCLUDED.source_item_url,
            raw_text = EXCLUDED.raw_text,
            external_id = EXCLUDED.external_id,
            metadata = EXCLUDED.metadata,
            scraped_at = NOW(),
            updated_at = NOW()
        `,
        [
          sourceId,
          job.title,
          job.organization,
          job.location,
          job.qualification,
          job.vacancyCount,
          job.ageLimit,
          job.salaryText,
          job.applicationFee,
          job.applicationStartDate,
          job.applicationEndDate,
          job.sourcePostedAt,
          job.description,
          job.summary,
          job.applyUrl,
          job.notificationUrl,
          job.sourceItemUrl,
          job.rawText,
          job.externalId,
          job.fingerprint,
          JSON.stringify(job.metadata ?? {}),
        ],
      );

      savedCount += 1;
    }

    return savedCount;
  },
};
