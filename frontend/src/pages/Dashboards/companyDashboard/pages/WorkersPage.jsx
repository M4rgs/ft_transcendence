
import { useState } from "react";
import { Bell, Check, MapPin, Search, SlidersHorizontal, Star } from "lucide-react";

const workersData = [
  {
    id: 1,
    name: "Ahmed El Armani",
    profession: "Electrician",
    experience: 8,
    rating: 4.9,
    completionRate: 97,
    distance: 1.2,
    minPrice: 150,
    maxPrice: 300,
    completedJobs: 237,
    available: true,
    verified: true,
  },
  {
    id: 2,
    name: "Omar Benchrif",
    profession: "Painter",
    experience: 6,
    rating: 4.8,
    completionRate: 94,
    distance: 2.1,
    minPrice: 200,
    maxPrice: 500,
    completedJobs: 184,
    available: true,
    verified: true,
  },
  {
    id: 3,
    name: "Youssef Rahimi",
    profession: "Plumber",
    experience: 5,
    rating: 4.7,
    completionRate: 91,
    distance: 0.8,
    minPrice: 120,
    maxPrice: 250,
    completedJobs: 156,
    available: false,
    verified: true,
  },
  {
    id: 4,
    name: "Khalid Tazi",
    profession: "Mason",
    experience: 12,
    rating: 4.6,
    completionRate: 89,
    distance: 3.4,
    minPrice: 300,
    maxPrice: 800,
    completedJobs: 98,
    available: true,
    verified: false,
  },
  {
    id: 5,
    name: "Hassan Mouhib",
    profession: "Carpenter",
    experience: 15,
    rating: 4.9,
    completionRate: 98,
    distance: 1.8,
    minPrice: 250,
    maxPrice: 600,
    completedJobs: 312,
    available: true,
    verified: true,
  },
  {
    id: 6,
    name: "Rachid Alaoui",
    profession: "AC Technician",
    experience: 7,
    rating: 4.7,
    completionRate: 93,
    distance: 2.6,
    minPrice: 180,
    maxPrice: 400,
    completedJobs: 142,
    available: true,
    verified: true,
  },
  {
    id: 7,
    name: "Mehdi Fassi",
    profession: "Welder",
    experience: 9,
    rating: 4.8,
    completionRate: 95,
    distance: 4.1,
    minPrice: 200,
    maxPrice: 500,
    completedJobs: 89,
    available: false,
    verified: true,
  },
];


const availableProjects = [
  { id: 1, name: "Residential Building", location: "Casablanca" },
  { id: 2, name: "Stasist Building", location: "Maarif" },
  { id: 3, name: "Office Renovation", location: "Rabat" },
  { id: 4, name: "Commercial Complex", location: "Marrakech" },
];

const professions = [
  "All",
  "Electrician",
  "Plumber",
  "Painter",
  "Mason",
  "Carpenter",
  "Available now",
];

function WorkerCard({ worker , onViewProfile, onAddToProject}) {
  return (
    <article className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-violet-200">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-sm font-semibold text-violet-700">
          {worker.name
            .split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="text-sm font-semibold text-slate-900">
              {worker.name}
            </h2>
            {worker.verified && (
              <Check
                size={13}
                className="rounded-full bg-teal-50 text-teal-600"
                aria-label="Verified worker"
              />
            )}
          </div>

          <p className="mt-0.5 text-xs font-medium text-teal-600">
            {worker.profession} · {worker.experience} yrs
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {worker.rating}
            </span>

            <span className="text-teal-600">
              {worker.completionRate}%
            </span>

            <span className="inline-flex items-center gap-1">
              <MapPin size={11} />
              {worker.distance} km
            </span>

            <span>
              {worker.minPrice}–{worker.maxPrice} DH
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                worker.available ? "bg-green-500" : "bg-slate-300"
              }`}
            />
            {worker.completedJobs} jobs completed
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onViewProfile(worker)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <span>
           View Profile
          </span>
        </button>

        <button
          type="button"
          onClick={() => onAddToProject(worker)}
          className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium transition hover:bg-violet-700"
        >
          <span className="text-white">
            + Add to Project
          </span>
        </button>
      </div>
    </article>
  );
}


function WorkerProfileModal({ worker, onClose }) {
  if (!worker) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="worker-profile-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-violet-100 text-lg font-semibold text-violet-700">
              {worker.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h2
                  id="worker-profile-title"
                  className="text-lg font-bold text-slate-900"
                >
                  {worker.name}
                </h2>
                {worker.verified && (
                  <span className="text-teal-600" title="Verified worker">
                    ✓
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-teal-600">
                {worker.profession}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close worker profile"
            className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: "Experience", value: `${worker.experience} years` },
            { label: "Rating", value: `★ ${worker.rating} / 5` },
            { label: "Completion rate", value: `${worker.completionRate}%` },
            { label: "Jobs completed", value: worker.completedJobs },
            { label: "Distance", value: `${worker.distance} km` },
            {
              label: "Price range",
              value: `${worker.minPrice}–${worker.maxPrice} DH`,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-slate-50 p-3"
            >
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-lg border border-slate-100 p-3">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              worker.available ? "bg-green-500" : "bg-slate-300"
            }`}
          />
          <span className="text-sm text-slate-700">
            {worker.available ? "Available for work" : "Currently unavailable"}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
        >
          <span className="text-white">
            Close Profile
          </span>
        </button>
      </section>
    </div>
  );
}


function AddToProjectModal({
  worker,
  projects,
  assignedProjectIds,
  onClose,
  onConfirm,
}) {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [error, setError] = useState("");

  if (!worker) return null;

  const selectedProject = projects.find(
    (project) => String(project.id) === selectedProjectId
  );

  function handleSubmit(event) {
    event.preventDefault();

    if (!selectedProject) {
      setError("Please select a project.");
      return;
    }

    if (assignedProjectIds.includes(selectedProject.id)) {
      setError("This worker is already assigned to that project.");
      return;
    }

    onConfirm(worker, selectedProject);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-worker-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="assign-worker-title"
              className="text-lg font-bold text-slate-900"
            >
              Add Worker to Project
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Select a project for {worker.name}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close assignment modal"
            className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6">
          <label
            htmlFor="project-select"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Choose Project
          </label>

          <select
            id="project-select"
            value={selectedProjectId}
            onChange={(event) => {
              setSelectedProjectId(event.target.value);
              setError("");
            }}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
          >
            <option value="">Select a project...</option>

            {projects.map((project) => {
              const alreadyAssigned = assignedProjectIds.includes(project.id);

              return (
                <option
                  key={project.id}
                  value={project.id}
                  disabled={alreadyAssigned}
                >
                  {project.name} — {project.location}
                  {alreadyAssigned ? " (Already assigned)" : ""}
                </option>
              );
            })}
          </select>

          {error && (
            <p role="alert" className="mt-2 text-sm text-red-600">
              {error}
            </p>
          )}

          {selectedProject && (
            <div className="mt-4 rounded-lg bg-violet-50 p-3">
              <p className="text-xs text-violet-600">Selected worker</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {worker.name}
              </p>
              <p className="mt-2 text-xs text-violet-600">
                Selected project
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {selectedProject.name}
              </p>
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
            >
            <span className="text-white">
              Confirm Assignment
            </span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function WorkersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [workerToAssign, setWorkerToAssign] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [assignmentMessage, setAssignmentMessage] = useState("");

  function handleAssignWorker(worker, project) {
    setAssignments((previous) => [
      ...previous,
      {
        workerId: worker.id,
        projectId: project.id,
        workerName: worker.name,
        projectName: project.name,
      },
    ]);
  
    setAssignmentMessage(
      `${worker.name} was added to ${project.name}.`
    );
  }
  const filteredWorkers = workersData.filter((worker) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      worker.name.toLowerCase().includes(search) ||
      worker.profession.toLowerCase().includes(search);

    const matchesFilter =
      activeFilter === "All" ||
      (activeFilter === "Available now"
        ? worker.available
        : worker.profession === activeFilter);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-full bg-slate-50">
      <header className="mb-5 flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Workers</h1>
          <p className="mt-1 text-xs text-slate-500">
            Search and manage your workforce
          </p>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-white"
        >
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
        </button>
      </header>

      <section className="mb-4 rounded-xl border border-slate-100 bg-white p-3">
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3">
            <Search size={15} className="shrink-0 text-slate-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by profession or name..."
              className="w-full min-w-0 py-2 text-xs outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((previous) => !previous)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {professions.map((profession) => (
            <button
              key={profession}
              type="button"
              onClick={() => setActiveFilter(profession)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition ${
                activeFilter === profession
                  ? "bg-violet-100 text-violet-700"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {profession}
            </button>
          ))}
        </div>

        {showFilters && (
          <div className="mt-3 border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              Choose a profession above or select Available now to show
              workers who are currently available.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("All");
                setSearchTerm("");
              }}
              className="mt-2 text-xs font-medium text-violet-600 hover:text-violet-700"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
        {assignmentMessage && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {assignmentMessage}
            <button
              type="button"
              onClick={() => setAssignmentMessage("")}
              className="ml-3 font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}
      <p className="mb-3 text-xs text-slate-500">
        Showing {filteredWorkers.length} of {workersData.length} workers
      </p>

      {filteredWorkers.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            {filteredWorkers.map((worker) => (
              <WorkerCard
                key={worker.id}
                worker={worker}
                onViewProfile={setSelectedWorker}
                onAddToProject={(selectedWorker) => {
                  setAssignmentMessage("");
                  setWorkerToAssign(selectedWorker);
                }}
              />
            ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="font-semibold text-slate-700">
            No workers found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Try another name or profession.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setActiveFilter("All");
            }}
            className="mt-4 text-xs font-medium text-violet-600 hover:text-violet-700"
          >
            Clear search
          </button>
        </div>
      )}
        <WorkerProfileModal
      worker={selectedWorker}
      onClose={() => setSelectedWorker(null)}
    />
        <AddToProjectModal
      worker={workerToAssign}
      projects={availableProjects}
      assignedProjectIds={assignments
        .filter((assignment) => assignment.workerId === workerToAssign?.id)
        .map((assignment) => assignment.projectId)}
      onClose={() => setWorkerToAssign(null)}
      onConfirm={handleAssignWorker}
    />
    </div>
  );
}
