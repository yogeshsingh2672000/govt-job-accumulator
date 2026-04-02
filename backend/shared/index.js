import crypto from "node:crypto";

export const normalizeWhitespace = (value) =>
  (value ?? "").replace(/\s+/g, " ").trim();

export const absoluteUrl = (baseUrl, value) => {
  if (!value) {
    return null;
  }

  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return value;
  }
};

const datePatterns = [
  /(\d{2})[-/.](\d{2})[-/.](\d{4})/,
  /(\d{4})[-/.](\d{2})[-/.](\d{2})/,
];

export const safeDate = (value) => {
  const normalized = normalizeWhitespace(value);

  if (!normalized) {
    return null;
  }

  for (const pattern of datePatterns) {
    const match = normalized.match(pattern);
    if (!match) {
      continue;
    }

    if (match[1].length === 4) {
      return `${match[1]}-${match[2]}-${match[3]}`;
    }

    return `${match[3]}-${match[2]}-${match[1]}`;
  }

  const parsed = new Date(normalized);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString().slice(0, 10);
};

export const takeExcerpt = (value, maxLength) => {
  const normalized = normalizeWhitespace(value);

  if (normalized.length <= maxLength) {
    return normalized;
  }

  return `${normalized.slice(0, maxLength).trimEnd()}...`;
};

export const buildJobFingerprint = ({
  sourceCode,
  title,
  organization,
  notificationUrl,
  applyUrl,
  sourcePostedAt,
}) => {
  const raw = [
    sourceCode,
    normalizeWhitespace(title).toLowerCase(),
    normalizeWhitespace(organization).toLowerCase(),
    notificationUrl ?? "",
    applyUrl ?? "",
    sourcePostedAt ?? "",
  ].join("|");

  return crypto.createHash("sha256").update(raw).digest("hex");
};

const dateRegex = /(?:\b(?:last|closing|start|opening|apply|application)\b[^.\n]{0,50}?)(\d{2}[-/.]\d{2}[-/.]\d{4})/gi;

export const extractApplicationDates = (value) => {
  const normalized = normalizeWhitespace(value);
  const startMatch = normalized.match(
    /(?:start(?:ing)?|opening|online application(?:s)? begin(?:s)?|commence(?:ment)?)[^.\n]{0,60}?(\d{2}[-/.]\d{2}[-/.]\d{4})/i,
  );
  const endMatch = normalized.match(
    /(?:last date|closing date|last(?: date)? for receipt|apply(?: online)?(?: before| till)?|closing)[^.\n]{0,60}?(\d{2}[-/.]\d{2}[-/.]\d{4})/i,
  );
  const fallbackMatches = [...(value ?? "").matchAll(dateRegex)].map((match) => safeDate(match[1]));

  return {
    startDate: safeDate(startMatch?.[1]) ?? fallbackMatches[1] ?? null,
    endDate: safeDate(endMatch?.[1]) ?? fallbackMatches[0] ?? null,
  };
};

export const extractVacancyCount = (rawText) => {
  const normalized = normalizeWhitespace(rawText);
  const match = normalized.match(
    /(?:(?:total\s+)?vacanc(?:y|ies)|number of posts|total posts)[^0-9]{0,20}(\d{1,5})/i,
  );

  if (!match) {
    return null;
  }

  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : null;
};

export const extractAgeLimit = (rawText) => {
  const normalized = normalizeWhitespace(rawText);
  const match = normalized.match(
    /(age limit[^.:]{0,20}[:.]?\s*.{10,120}|(?:minimum|maximum) age[^.:]{0,20}[:.]?\s*.{5,120})/i,
  );

  return match ? takeExcerpt(match[1], 120) : null;
};

export const extractSalaryText = (rawText) => {
  const normalized = normalizeWhitespace(rawText);
  const match = normalized.match(
    /((?:pay level|pay scale|salary|remuneration|monthly emoluments)[^.:]{0,20}[:.]?\s*.{10,160})/i,
  );

  return match ? takeExcerpt(match[1], 140) : null;
};

export const extractApplicationFee = (rawText) => {
  const normalized = normalizeWhitespace(rawText);
  const match = normalized.match(
    /((?:application fee|examination fee|fee payable)[^.:]{0,20}[:.]?\s*.{10,160})/i,
  );

  return match ? takeExcerpt(match[1], 140) : null;
};

export const extractQualificationSnippet = (rawText) => {
  const normalized = normalizeWhitespace(rawText);

  if (!normalized) {
    return null;
  }

  const qualificationMatch = normalized.match(
    /(essential qualification|educational qualification|qualification)[^.:]{0,20}[:.]?\s*(.{20,240})/i,
  );

  if (qualificationMatch) {
    return takeExcerpt(qualificationMatch[2], 220);
  }

  const keywordMatches = [
    "10th",
    "12th",
    "graduate",
    "graduation",
    "bachelor",
    "master",
    "degree",
    "diploma",
    "iti",
    "engineering",
  ].filter((keyword) => normalized.toLowerCase().includes(keyword));

  return keywordMatches.length > 0 ? keywordMatches.join(", ") : null;
};
