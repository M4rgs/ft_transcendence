const projects = [
  {
    name: "Office Renovation",
    category: "Renovation",
    progress: 75,
  },
  {
    name: "Building Extension",
    category: "Construction",
    progress: 45,
  },
  {
    name: "Electrical Installation",
    category: "Electrical",
    progress: 90,
  },
];

export default function ProjectsProgress() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-slate-900">
          Project Progress
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Track your ongoing projects
        </p>
      </div>

      <div className="space-y-6">
        {projects.map((project) => (
          <div key={project.name}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-800">
                  {project.name}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {project.category}
                </p>
              </div>

              <span className="text-sm font-semibold text-violet-700">
                {project.progress}%
              </span>
            </div>

            <div
              className="h-2 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-label={`${project.name} progress`}
              aria-valuenow={project.progress}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-violet-600 transition-all"
                style={{ width: `${project.progress}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
