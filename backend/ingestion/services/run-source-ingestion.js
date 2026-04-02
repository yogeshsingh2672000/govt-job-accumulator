import {
  jobRepository,
  scrapeRunRepository,
  sourceRepository,
} from "#database";
import { scrapeSource } from "#scraping";

export const runSourceIngestion = async (sources) => {
  for (const source of sources) {
    const run = await scrapeRunRepository.startRun(source.id);

    try {
      console.log(`Scraping ${source.name} (${source.code})`);
      const scrapedJobs = await scrapeSource(source);
      const savedCount = await jobRepository.upsertJobs(source.id, scrapedJobs);
      await sourceRepository.touchSource(source.id);
      await scrapeRunRepository.finishRun(run.id, {
        status: "success",
        jobsFound: scrapedJobs.length,
        jobsSaved: savedCount,
      });
      console.log(`Saved ${savedCount} jobs from ${source.code}`);
    } catch (error) {
      await scrapeRunRepository.finishRun(run.id, {
        status: "failed",
        jobsFound: 0,
        jobsSaved: 0,
        errorMessage: error instanceof Error ? error.message : "Unknown error",
      });
      console.error(`Source ${source.code} failed.`, error);
    }
  }
};
