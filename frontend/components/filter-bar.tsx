import type { Source } from "@/lib/types";

type FilterBarProps = {
  search: string;
  sourceCode: string;
  sources: Source[];
};

export function FilterBar({ search, sourceCode, sources }: FilterBarProps) {
  return (
    <form className="grid gap-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm md:grid-cols-[1fr_220px_auto]">
      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700">Search</span>
        <input
          className="h-11 rounded-xl border border-black/10 bg-slate-50 px-3 text-sm outline-none transition focus:border-sky-500 focus:bg-white"
          type="search"
          name="search"
          defaultValue={search}
          placeholder="Job title, qualification, organization"
        />
      </label>

      <label className="grid gap-1 text-sm">
        <span className="font-medium text-slate-700">Source</span>
        <select
          className="h-11 rounded-xl border border-black/10 bg-slate-50 px-3 text-sm outline-none transition focus:border-sky-500 focus:bg-white"
          name="source"
          defaultValue={sourceCode}
        >
          <option value="">All sources</option>
          {sources.map((source) => (
            <option key={source.id} value={source.code}>
              {source.name}
            </option>
          ))}
        </select>
      </label>

      <div className="flex items-end gap-3">
        <button
          className="h-11 rounded-xl bg-slate-950 px-4 text-sm font-medium text-white transition hover:bg-slate-800"
          type="submit"
        >
          Apply
        </button>
      </div>
    </form>
  );
}
