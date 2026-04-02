import { getEnv } from "#config";
import { closeDatabase, sourceRepository } from "#database";
import { runSourceIngestion } from "./services/run-source-ingestion.js";
import { defaultSources } from "./sources/default-sources.js";

const env = getEnv();
const runOnce = process.argv.includes("--once") || env.scrapeIntervalMinutes <= 0;

const executeRun = async () => {
  await sourceRepository.upsertSources(defaultSources);
  const selectedSources = await sourceRepository.listActiveSources(env.scrapeSourceCodes);
  await runSourceIngestion(selectedSources);
};

const start = async () => {
  await executeRun();

  if (runOnce) {
    await closeDatabase();
    return;
  }

  console.log(`Ingestion service will rerun every ${env.scrapeIntervalMinutes} minute(s).`);

  setInterval(async () => {
    try {
      await executeRun();
    } catch (error) {
      console.error("Scheduled ingestion run failed.", error);
    }
  }, env.scrapeIntervalMinutes * 60 * 1000);
};

start()
  .catch(async (error) => {
    console.error("Ingestion service failed to start.", error);
    await closeDatabase();
    process.exit(1);
  });
