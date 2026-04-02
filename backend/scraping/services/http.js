import pdf from "pdf-parse";
import { getEnv } from "#config";

const defaultHeaders = {
  "user-agent":
    "GovtJobAccumulatorBot/1.0 (+https://example.local/phase1)",
};

export const fetchHtml = async (url) => {
  const env = getEnv();
  const response = await fetch(url, {
    headers: defaultHeaders,
    signal: AbortSignal.timeout(env.requestTimeoutMs),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
};

export const fetchPdfText = async (url) => {
  const env = getEnv();
  const response = await fetch(url, {
    headers: defaultHeaders,
    signal: AbortSignal.timeout(env.requestTimeoutMs),
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch PDF ${url}: ${response.status}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const parsed = await pdf(buffer);
  return parsed.text ?? "";
};
