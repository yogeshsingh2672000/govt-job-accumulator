import * as cheerio from "cheerio";
import {
  absoluteUrl,
  extractAgeLimit,
  buildJobFingerprint,
  extractApplicationDates,
  extractApplicationFee,
  extractQualificationSnippet,
  extractSalaryText,
  extractVacancyCount,
  normalizeWhitespace,
  safeDate,
  takeExcerpt,
} from "#shared";
import { fetchHtml, fetchPdfText } from "../services/http.js";

const readField = ($row, fieldConfig, baseUrl) => {
  if (!fieldConfig) {
    return null;
  }

  const cell = $row.find(fieldConfig.selector).first();

  if (!cell.length) {
    return fieldConfig.optional ? null : "";
  }

  if (fieldConfig.attr) {
    return absoluteUrl(baseUrl, cell.attr(fieldConfig.attr));
  }

  return normalizeWhitespace(cell.text());
};

export const scrapeGenericTableSource = async (source) => {
  const html = await fetchHtml(source.listingUrl);
  const $ = cheerio.load(html);
  const rows = $(source.config.rowSelector);
  const jobs = [];

  for (const row of rows.toArray()) {
    const $row = $(row);
    const title = readField($row, source.config.fields.title, source.config.baseUrl);

    if (!title) {
      continue;
    }

    const postedAtText = readField($row, source.config.fields.postedAt, source.config.baseUrl);
    const notificationUrl = readField($row, source.config.fields.notificationUrl, source.config.baseUrl);
    const applyUrl = readField($row, source.config.fields.applyUrl, source.config.baseUrl);

    let rawText = "";

    if (source.config.parsePdfText && notificationUrl) {
      try {
        rawText = await fetchPdfText(notificationUrl);
      } catch (error) {
        console.warn(`PDF parsing failed for ${notificationUrl}`, error);
      }
    }

    const applicationDates = extractApplicationDates(rawText);
    const description = rawText ? takeExcerpt(rawText, 900) : title;
    const qualification = extractQualificationSnippet(rawText);
    const vacancyCount = extractVacancyCount(rawText);
    const ageLimit = extractAgeLimit(rawText);
    const salaryText = extractSalaryText(rawText);
    const applicationFee = extractApplicationFee(rawText);
    const sourcePostedAt = safeDate(postedAtText);
    const sourceItemUrl =
      source.config.sourceItemUrlFrom === "notificationUrl" ? notificationUrl : source.listingUrl;

    jobs.push({
      title,
      organization: source.config.organization ?? source.name,
      location: source.config.location ?? null,
      qualification,
      vacancyCount,
      ageLimit,
      salaryText,
      applicationFee,
      applicationStartDate: applicationDates.startDate,
      applicationEndDate: applicationDates.endDate,
      sourcePostedAt,
      description,
      summary: description,
      applyUrl,
      notificationUrl,
      sourceItemUrl,
      rawText,
      externalId: notificationUrl ?? `${source.code}:${title}`,
      fingerprint: buildJobFingerprint({
        sourceCode: source.code,
        title,
        organization: source.config.organization ?? source.name,
        notificationUrl,
        applyUrl,
        sourcePostedAt,
      }),
      metadata: {
        strategy: source.strategy,
        scrapedFrom: source.listingUrl,
      },
    });
  }

  return jobs;
};
