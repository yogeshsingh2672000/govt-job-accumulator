import Link from "next/link";
import { notFound } from "next/navigation";
import { getJobOrNull } from "@/lib/api";

export const dynamic = "force-dynamic";

type JobDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const formatDate = (value: string | null) => {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
};

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const response = await getJobOrNull(id);

  if (!response) {
    notFound();
  }

  const job = response.data;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 px-4 py-8 md:px-6">
      <Link href="/" className="text-sm font-medium text-sky-700 transition hover:text-sky-600">
        Back to jobs
      </Link>

      <section className="grid gap-4 rounded-[28px] bg-white p-6 shadow-sm">
        <div className="grid gap-2">
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-sky-700">
            {job.source.name}
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
            {job.title}
          </h1>
          <p className="text-base leading-7 text-slate-600">{job.organization}</p>
        </div>

        <dl className="grid gap-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700 md:grid-cols-2">
          <div>
            <dt className="font-medium text-slate-950">Location</dt>
            <dd>{job.location ?? "Not specified"}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Qualification</dt>
            <dd>{job.qualification ?? "Refer notification"}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Vacancies</dt>
            <dd>{job.vacancyCount ?? "Not extracted"}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Age limit</dt>
            <dd>{job.ageLimit ?? "Refer notification"}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Salary</dt>
            <dd>{job.salaryText ?? "Refer notification"}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Application fee</dt>
            <dd>{job.applicationFee ?? "Refer notification"}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Posted date</dt>
            <dd>{formatDate(job.sourcePostedAt)}</dd>
          </div>
          <div>
            <dt className="font-medium text-slate-950">Last date</dt>
            <dd>{formatDate(job.applicationEndDate)}</dd>
          </div>
        </dl>

        <div className="flex flex-wrap gap-3">
          {job.notificationUrl ? (
            <a
              href={job.notificationUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500"
            >
              Open notification PDF
            </a>
          ) : null}
          {job.applyUrl ? (
            <a
              href={job.applyUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-black/10 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-sky-300 hover:text-sky-700"
            >
              Apply link
            </a>
          ) : null}
        </div>
      </section>

      <section className="grid gap-4 rounded-[28px] bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-950">Extracted summary</h2>
        <p className="text-base leading-8 text-slate-700">
          {job.description ?? "No extracted description is available yet."}
        </p>
      </section>

      <section className="grid gap-4 rounded-[28px] bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-950">Raw text</h2>
        <pre className="overflow-x-auto whitespace-pre-wrap rounded-2xl bg-slate-950 p-4 text-sm leading-7 text-slate-100">
          {job.rawText ?? "No raw text extracted yet."}
        </pre>
      </section>
    </main>
  );
}
