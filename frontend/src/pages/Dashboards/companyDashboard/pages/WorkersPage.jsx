
import { useEffect, useState } from "react";
import {
  getPlatformWorkers,
  getMyProjects,
  assignWorkerToProject,
} from "../services/companyService";
import {
  Bell,
  Check,
  Search,
  SlidersHorizontal,
  Star,
} from "lucide-react";

const professions = [
  "All",
  "Electrician",
  "Plumber",
  "Painter",
  "Mason",
  "Carpenter",
  "Available now",
];

function getWorkerInitials(name) {
  return (
    name
      ?.split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "W"
  );
}

function WorkerCard({ worker, onViewProfile, onAssign }) {
  return (
    <article className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-violet-200">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-violet-100 text-sm font-semibold text-violet-700">
          {worker.avatar ? (
            <img
              src={worker.avatar}
              alt={`${worker.name} avatar`}
              className="h-full w-full object-cover"
            />
          ) : (
            getWorkerInitials(worker.name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="text-sm font-semibold text-slate-900">
              {worker.name || "Unnamed worker"}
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
            {worker.profession || "Profession not specified"}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {worker.rating ?? "—"}
            </span>
            <span>{worker.completedJobs ?? 0} jobs completed</span>
          </div>

          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                worker.available ? "bg-green-500" : "bg-slate-300"
              }`}
            />
            {worker.available ? "Available" : "Unavailable"}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onViewProfile(worker)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
        >
          View Profile
        </button>

        <button
          type="button"
          onClick={() => onAssign(worker)}
          className="rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-violet-700"
        >
          + Add to Project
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
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2
              id="worker-profile-title"
              className="text-lg font-bold text-slate-900"
            >
              {worker.name}
            </h2>
            <p className="mt-1 text-sm text-teal-600">
              {worker.profession}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close worker profile"
            className="rounded-lg px-3 py-1 text-xl text-slate-400 hover:bg-slate-100"
          >
            ×
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Rating</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              ★ {worker.rating ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Jobs completed</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {worker.completedJobs ?? 0}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Verification</p>
            <p className="mt-1 text-sm font-semibold text-teal-700">
              Verified
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 p-3">
            <p className="text-xs text-slate-500">Availability</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {worker.available ? "Available" : "Unavailable"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
        >
          Close Profile
        </button>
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

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchWorkers() {
      try {
        setLoading(true);
        setError("");

        const firstPage = await getPlatformWorkers(0, 100);

        if (!Array.isArray(firstPage.content)) {
          throw new Error("Unexpected response format from Company Service.");
        }

        const allWorkers = [...firstPage.content];

        for (let page = 1; page < (firstPage.totalPages ?? 1); page += 1) {
          const nextPage = await getPlatformWorkers(page, 100);
          allWorkers.push(...(nextPage.content ?? []));
        }

        const formattedWorkers = allWorkers.map((worker) => ({
          id: worker.id,
          name: `${worker.firstName ?? ""} ${worker.lastName ?? ""}`.trim(),
          profession: worker.profession,
          rating: worker.rating,
          completedJobs: worker.completedJobs,
          available: worker.avaiable === true,
          verified: true,
          avatar: worker.avatar,
        }));

        if (isMounted) {
          setWorkers(formattedWorkers);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load workers.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchWorkers();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    getMyProjects()
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .catch((err) =>
        setAssignmentError(err.message || "Unable to load projects.")
      );
  }, []);

  const handleAssignWorker = async (event) => {
    event.preventDefault();

    if (!workerToAssign || !selectedProjectId) return;

    try {
      setAssigning(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      await assignWorkerToProject(selectedProjectId, workerToAssign.id);

      setAssignmentSuccess(
        `${workerToAssign.name} was added to the project.`
      );

      setWorkerToAssign(null);
      setSelectedProjectId("");
    } catch (err) {
      setAssignmentError(err.message || "Unable to assign worker.");
    } finally {
      setAssigning(false);
    }
  };

  const filteredWorkers = workers.filter((worker) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      worker.name.toLowerCase().includes(search) ||
      (worker.profession || "").toLowerCase().includes(search);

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

      <p className="mb-3 text-xs text-slate-500">
        {loading
          ? "Loading workers..."
          : `Showing ${filteredWorkers.length} of ${workers.length} workers`}
      </p>

      {loading && (
        <div className="rounded-xl border border-slate-100 bg-white px-6 py-12 text-center">
          <p className="text-sm text-slate-500">Loading workers...</p>
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-6 py-8 text-center"
        >
          <h2 className="font-semibold text-red-700">Unable to load workers</h2>
          <p className="mt-2 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 text-xs font-semibold text-red-700 underline"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredWorkers.length > 0 && (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {filteredWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onViewProfile={setSelectedWorker}
              onAssign={(selected) => {
                setAssignmentError("");
                setAssignmentSuccess("");
                setWorkerToAssign(selected);
              }}
            />
          ))}
        </div>
      )}

      {!loading && !error && filteredWorkers.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="font-semibold text-slate-700">
            {workers.length === 0 ? "No workers available yet" : "No workers found"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {workers.length === 0
              ? "Verified workers will appear here when available."
              : "Try another name or profession."}
          </p>
        </div>
      )}

      {assignmentSuccess && (
        <p
          role="status"
          className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {assignmentSuccess}
        </p>
      )}

      {workerToAssign && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAssignWorker}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6"
          >
            <h2 className="text-lg font-bold text-slate-900">
              Add worker to project
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Choose a project for {workerToAssign.name}.
            </p>

            <label
              htmlFor="assignment-project"
              className="mt-5 block text-sm font-medium text-slate-700"
            >
              Project
            </label>

            <select
              id="assignment-project"
              value={selectedProjectId}
              onChange={(event) => setSelectedProjectId(event.target.value)}
              required
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            {assignmentError && (
              <p role="alert" className="mt-3 text-sm text-red-600">
                {assignmentError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setWorkerToAssign(null);
                  setAssignmentError("");
                }}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  assigning || !selectedProjectId || projects.length === 0
                }
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
              >
                {assigning ? "Adding..." : "Add to Project"}
              </button>
            </div>

            {projects.length === 0 && (
              <p className="mt-3 text-xs text-slate-500">
                Create a project before assigning workers.
              </p>
            )}
          </form>
        </div>
      )}

      <WorkerProfileModal
        worker={selectedWorker}
        onClose={() => setSelectedWorker(null)}
      />
    </div>
  );
}