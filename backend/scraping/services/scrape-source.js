import { scrapeGenericTableSource } from "../adapters/generic-table.js";

const strategyMap = {
  "generic-table": scrapeGenericTableSource,
};

export const scrapeSource = async (source) => {
  const strategy = strategyMap[source.strategy];

  if (!strategy) {
    throw new Error(`No scraper strategy registered for ${source.strategy}`);
  }

  return strategy(source);
};
