
export default function ProjectsPage({ project }) {
  const statusStyles = {
    "In Progress": "bg-blue-50 text-blue-700",
    Completed: "bg-green-50 text-green-700",
    Planning: "bg-slate-100 text-slate-600",
  };

  const completionColor = {
    "In Progress": "bg-blue-500",
    Completed: "bg-green-500",
    Planning: "bg-slate-300",
  };

  const spentPercentage =
    project.budget > 0
      ? Math.min((project.spent / project.budget) * 100, 100)
      : 0;

  return (
    <article className="rounded-xl border border-slate-100 bg-white p-4">
      {/* Project name and status */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            {project.name} — {project.location}
          </h2>

          <span
            className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
              statusStyles[project.status] ?? statusStyles.Planning
            }`}
          >
            {project.status}
          </span>
        </div>

        <span className="text-slate-400">›</span>
      </div>

      {/* Completion progress */}
      <div className="mt-4">
        <div className="flex justify-between text-xs text-slate-500">
          <span>Completion</span>
          <span className="font-semibold text-slate-700">
            {project.completion}%
          </span>
        </div>

        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${
              completionColor[project.status] ?? "bg-slate-300"
            }`}
            style={{ width: `${project.completion}%` }}
          />
        </div>
      </div>

      {/* Project statistics */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { value: project.workers, label: "Workers" },
          { value: project.jobs, label: "Jobs" },
          {
            value: `${project.budget.toLocaleString("en-US")} DH`,
            label: "Budget",
          },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg bg-slate-50 p-3">
            <p className="text-sm font-semibold text-slate-900">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Spending progress */}
      <div className="mt-4">
        <div className="flex justify-between gap-2 text-xs text-slate-400">
          <span>Spent: {project.spent.toLocaleString("en-US")} DH</span>
          <span>of {project.budget.toLocaleString("en-US")} DH</span>
        </div>

        <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-amber-400"
            style={{ width: `${spentPercentage}%` }}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-medium text-indigo-600 hover:bg-indigo-100"
        >
          View Jobs
        </button>

        <button
          type="button"
          className="rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100"
        >
          Add Workers
        </button>
      </div>
    </article>
  );
}
