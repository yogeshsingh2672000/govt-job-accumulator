import { closeDatabase, query } from "./client.js";

const run = async () => {
  await query("DROP TABLE IF EXISTS scrape_runs CASCADE");
  await query("DROP TABLE IF EXISTS jobs CASCADE");
  await query("DROP TABLE IF EXISTS sources CASCADE");
  console.log("Database tables dropped.");
};

run()
  .catch(async (error) => {
    console.error("Database reset failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
