import Link from "next/link";
import type { Job } from "@/lib/types";

type JobCardProps = {
  job: Job;
};

const formatDate = (value: string | null) => {
  if (!value) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
};

export function JobCard({ job }: JobCardProps) {
  return (
    <article className="grid gap-4 rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <div className="grid gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-sky-700">
          <span>{job.source.name}</span>
          <span className="text-slate-300">/</span>
          <span>{job.organization}</span>
        </div>

        <div className="grid gap-2">
          <h2 className="text-xl font-semibold text-slate-950">
            <Link href={`/jobs/${job.id}`} className="transition hover:text-sky-700">
              {job.title}
            </Link>
          </h2>
          <p className="text-sm leading-6 text-slate-600">
            {job.summary ?? "Notification extracted and stored successfully."}
          </p>
        </div>
      </div>

      <dl className="grid gap-3 text-sm text-slate-600 md:grid-cols-3">
        <div>
          <dt className="font-medium text-slate-900">Location</dt>
          <dd>{job.location ?? "Not specified"}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-900">Qualification</dt>
          <dd>{job.qualification ?? "Refer notification"}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-900">Last date</dt>
          <dd>{formatDate(job.applicationEndDate)}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-900">Vacancies</dt>
          <dd>{job.vacancyCount ?? "Not extracted"}</dd>
        </div>
        <div>
          <dt className="font-medium text-slate-900">Salary</dt>
          <dd>{job.salaryText ?? "Refer notification"}</dd>
        </div>
      </dl>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/jobs/${job.id}`}
          className="rounded-xl bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-500"
        >
          View details
        </Link>
        {job.notificationUrl ? (
          <a
            href={job.notificationUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-xl border border-black/10 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-sky-300 hover:text-sky-700"
          >
            Notification PDF
          </a>
        ) : null}
      </div>
    </article>
  );
}
