import { FilterBar } from "@/components/filter-bar";
import { JobCard } from "@/components/job-card";
import { getJobsSafe, getSourcesSafe } from "@/lib/api";

export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams: Promise<{
    search?: string | string[];
    source?: string | string[];
    page?: string | string[];
  }>;
};

const readFirst = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] ?? "" : value ?? "";

export default async function Home({ searchParams }: HomePageProps) {
  const resolvedSearchParams = await searchParams;
  const search = readFirst(resolvedSearchParams.search);
  const sourceCode = readFirst(resolvedSearchParams.source);
  const page = readFirst(resolvedSearchParams.page);

  const [jobsResponse, sourcesResponse] = await Promise.all([
    getJobsSafe({ search, source: sourceCode, page }),
    getSourcesSafe(),
  ]);

  console.log("something", jobsResponse, sourcesResponse);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-8 px-4 py-8 md:px-6">
      <section className="grid gap-4 rounded-[28px] bg-slate-950 px-6 py-8 text-white shadow-xl">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-sky-300">
          Phase 1
        </p>
        <div className="grid gap-3">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight">
            Indian government job notifications, scraped and stored in one place.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-300">
            This minimal interface reads jobs from the backend API, shows the latest
            extracted notifications, and keeps the UI intentionally simple for the first phase.
          </p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm text-slate-300">
          <span>{jobsResponse.pagination.total} jobs in database</span>
          <span>{sourcesResponse.data.length} configured sources</span>
        </div>
      </section>

      <FilterBar search={search} sourceCode={sourceCode} sources={sourcesResponse.data} />

      {sourcesResponse.data.length === 0 ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Backend API is not reachable yet or no sources are configured. Start the backend services and refresh.
        </div>
      ) : null}

      <section className="grid gap-4">
        {jobsResponse.data.length > 0 ? (
          jobsResponse.data.map((job) => <JobCard key={job.id} job={job} />)
        ) : (
          <div className="rounded-2xl border border-dashed border-black/15 bg-white/80 p-8 text-center text-slate-600">
            No jobs found yet. Run the ingestion service and refresh this page.
          </div>
        )}
      </section>
    </main>
  );
}
