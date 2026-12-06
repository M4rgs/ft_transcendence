
import { Users, MapPin, ArrowUpRight, CalendarDays } from "lucide-react";

const statusStyles = {
  "In Progress": "bg-blue-100 text-blue-700",
  Planning: "bg-slate-100 text-slate-700",
  Completed: "bg-green-100 text-green-700",
  Archived: "bg-slate-100 text-slate-700",
};

const formatNumber = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number.toLocaleString("en-US")
    : "—";
};

export default function ProjectCard({ project, onClick, onBookWorkers }) {
  const completion = Math.min(
    100,
    Math.max(0, Number(project.completion) || 0)
  );

  const budget = Number(project.budget) || 0;
  const spent = Number(project.spent);

  const spendingPercentage =
    Number.isFinite(spent) && budget > 0
      ? Math.min(100, Math.max(0, (spent / budget) * 100))
      : null;

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick?.();
    }
  };

  return (
    <article
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md ${
        onClick ? "cursor-pointer hover:border-violet-200" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {project.name}
          </h3>

          <div className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin size={15} />
            <span>{project.location || "Location not specified"}</span>
          </div>
        </div>

        <ArrowUpRight size={20} className="shrink-0 text-slate-400" />
      </div>

      <div className="mt-4">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            statusStyles[project.status] ?? statusStyles.Planning
          }`}
        >
          {project.status || "Planning"}
        </span>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium text-slate-600">Project Progress</span>
          <span className="font-semibold text-slate-800">{completion}%</span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-violet-600"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Workers */}
      <div className="mt-6 border-t border-slate-100 pt-5">
        <div className="flex items-center gap-2">
          <Users size={17} className="text-slate-400" />
          <div>
            <p className="text-xs text-slate-400">Booked workers</p>
            <p className="text-sm font-semibold text-slate-800">
              {project.workers == null ? "—" : formatNumber(project.workers)}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex justify-between text-sm">
          <span className="text-slate-500">Budget</span>
          <span className="font-semibold text-slate-800">
            {formatNumber(project.budget)} MAD
          </span>
        </div>

        {spendingPercentage !== null && (
          <>
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{ width: `${spendingPercentage}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-slate-400">
              Spent: {formatNumber(spent)} MAD
            </p>
          </>
        )}
      </div>

      <div className="mt-5 flex gap-3 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onClick?.();
          }}
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          View Jobs
        </button>

        {!project.archivedAt && project.status !== "Completed" && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onBookWorkers?.(project);
            }}
            className="flex-1 rounded-lg bg-violet-50 px-3 py-2 text-sm font-medium text-violet-700 hover:bg-violet-100 flex items-center justify-center gap-2"
          >
            <CalendarDays size={14} />
            <span>Book workers</span>
          </button>
        )}
      </div>
    </article>
  );
}
