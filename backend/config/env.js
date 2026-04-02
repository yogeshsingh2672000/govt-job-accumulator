const parsePositiveInteger = (value, fallback) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const parseCommaSeparated = (value) =>
  (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

export const getEnv = () => {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required.");
  }

  return {
    databaseUrl: process.env.DATABASE_URL,
    apiHost: process.env.API_HOST ?? "0.0.0.0",
    apiPort: parsePositiveInteger(process.env.API_PORT, 4000),
    appOrigin: process.env.APP_ORIGIN ?? "http://localhost:3000",
    scrapeIntervalMinutes: parsePositiveInteger(process.env.SCRAPE_INTERVAL_MINUTES, 0),
    scrapeSourceCodes: parseCommaSeparated(process.env.SCRAPE_SOURCE_CODES),
    requestTimeoutMs: parsePositiveInteger(process.env.REQUEST_TIMEOUT_MS, 30000),
  };
};
