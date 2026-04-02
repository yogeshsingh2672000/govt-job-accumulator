import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closeDatabase, query } from "./client.js";

const directoryName = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.resolve(directoryName, "./migrations");

const run = async () => {
  const files = (await readdir(migrationsDirectory))
    .filter((file) => file.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = await readFile(path.join(migrationsDirectory, file), "utf8");
    console.log(`Running migration ${file}`);
    await query(sql);
  }

  console.log("All migrations completed.");
};

run()
  .catch(async (error) => {
    console.error("Migration failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
