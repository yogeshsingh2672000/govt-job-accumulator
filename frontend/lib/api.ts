import type { JobResponse, JobsResponse, SourcesResponse } from "./types";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

const buildUrl = (path: string, searchParams?: URLSearchParams) => {
  const url = new URL(path, apiBaseUrl);

  if (searchParams) {
    url.search = searchParams.toString();
  }

  return url.toString();
};

async function fetchJson<T>(path: string, searchParams?: URLSearchParams) {
  const response = await fetch(buildUrl(path, searchParams), {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Request failed for ${path} with status ${response.status}`);
  }

  return (await response.json()) as T;
}

async function fetchJsonOrNull<T>(path: string, searchParams?: URLSearchParams) {
  const response = await fetch(buildUrl(path, searchParams), {
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Request failed for ${path} with status ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getJobsSafe(filters: {
  search?: string;
  source?: string;
  page?: string;
}) {
  try {
    return await getJobs(filters);
  } catch (error) {
    console.error(error);
    return {
      data: [],
      pagination: {
        page: Number.parseInt(filters.page ?? "1", 10) || 1,
        limit: 20,
        total: 0,
      },
    };
  }
}

export async function getSourcesSafe() {
  try {
    return await getSources();
  } catch (error) {
    console.error(error);
    return { data: [] };
  }
}

export async function getJobs(filters: {
  search?: string;
  source?: string;
  page?: string;
}) {
  const searchParams = new URLSearchParams();

  if (filters.search) {
    searchParams.set("search", filters.search);
  }

  if (filters.source) {
    searchParams.set("source", filters.source);
  }

  if (filters.page) {
    searchParams.set("page", filters.page);
  }

  return fetchJson<JobsResponse>("/api/v1/jobs", searchParams);
}

export async function getJob(id: string) {
  return fetchJson<JobResponse>(`/api/v1/jobs/${id}`);
}

export async function getJobOrNull(id: string) {
  return fetchJsonOrNull<JobResponse>(`/api/v1/jobs/${id}`);
}

export async function getSources() {
  return fetchJson<SourcesResponse>("/api/v1/sources");
}
