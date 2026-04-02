export type Source = {
  id: number;
  code: string;
  name: string;
  websiteUrl: string;
  listingUrl: string;
};

export type Job = {
  id: number;
  title: string;
  organization: string;
  location: string | null;
  qualification: string | null;
  vacancyCount: number | null;
  ageLimit: string | null;
  salaryText: string | null;
  applicationFee: string | null;
  applicationStartDate: string | null;
  applicationEndDate: string | null;
  sourcePostedAt: string | null;
  description: string | null;
  summary: string | null;
  applyUrl: string | null;
  notificationUrl: string | null;
  sourceItemUrl: string | null;
  rawText: string | null;
  source: Source;
};

export type JobsResponse = {
  data: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
  };
};

export type SourcesResponse = {
  data: Source[];
};

export type JobResponse = {
  data: Job;
};
