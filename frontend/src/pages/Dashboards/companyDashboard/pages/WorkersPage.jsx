import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { useEffect, useRef, useState } from "react";
import CompanyWorkerProfile from "../componentsDashboard/CompanyWorkerProfile";
import { getWorkerFullProfile } from "../services/workerService";
import {
  getPlatformWorkers,
} from "../services/companyService";
import {
  Check,
  Search,
  Star,
  X,
  Users,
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

function WorkerCard({ worker, onViewProfile, onBook }) {
  return (
    <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition hover:border-violet-200">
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

      <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onViewProfile(worker)}
          className="flex-1 whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-medium !text-slate-700 hover:bg-slate-50"
        >
          View Profile
        </button>
        <button
          type="button"
          onClick={() => onBook(worker.id)}
          className="flex-1 whitespace-nowrap rounded-lg bg-violet-700 px-3 py-2.5 text-xs font-semibold !text-white hover:bg-violet-800"
        >
          Book Worker
        </button>
      </div>
    </article>
  );
}

function WorkerProfileModal({ workerId, onClose, onMessageWorker }) {
  const dialog = useRef(null);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    let active = true;
    getWorkerFullProfile(workerId)
      .then((data) => { if (active) setProfile(data); })
      .catch((cause) => { if (active) setError(cause.message || "Unable to load the worker profile."); });
    return () => { active = false; };
  }, [workerId, attempt]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="company-worker-profile-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl overflow-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/55"
    >
      {profile ? <CompanyWorkerProfile profile={profile} onBack={onClose} onChat={() => onMessageWorker(workerId)} /> : (
        <div className="space-y-3 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="company-worker-profile-title" className="text-lg font-bold">Worker profile</h2>
            <button type="button" onClick={onClose} aria-label="Close worker profile" className="rounded-lg p-2 hover:bg-slate-100"><X size={18} /></button>
          </div>
          {error ? (
            <>
              <p role="alert" className="text-sm text-red-700">{error}</p>
              <button type="button" onClick={() => { setError(""); setAttempt((previous) => previous + 1); }} className="text-sm font-semibold !text-violet-700 underline">Retry</button>
            </>
          ) : <p role="status" className="text-sm text-slate-600">Loading worker profile…</p>}
        </div>
      )}
    </dialog>
  );
}

export default function WorkersPage({ onBookWorker, onMessageWorker }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedWorker, setSelectedWorker] = useState(null);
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
    <div className="min-h-full bg-slate-50 pb-20">
      <CompanyPageHeader title="Workers" subtitle="Search and manage your workforce." icon={Users} className="mb-6" />

      <section className="mb-4 rounded-xl border border-slate-100 bg-white p-4">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 focus-within:border-violet-500">
          <Search size={18} className="shrink-0 text-slate-400" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search workers"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by profession or name..."
            className="w-full min-w-0 py-3 text-sm outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {professions.map((profession) => (
            <button
              key={profession}
              type="button"
              aria-pressed={activeFilter === profession}
              onClick={() => setActiveFilter(profession)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                activeFilter === profession
                  ? "bg-violet-100 text-violet-700"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}>
              {profession}
            </button>
          ))}
          {(activeFilter !== "All" || searchTerm) && (
            <button
              type="button"
              onClick={() => {
                setActiveFilter("All");
                setSearchTerm("");
              }}
              className="rounded-full px-3 py-1.5 text-sm font-medium !text-violet-700 hover:bg-violet-50"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      <p className="mb-3 text-sm text-slate-500">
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
            className="mt-4 text-sm font-semibold text-red-700 underline"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && filteredWorkers.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredWorkers.map((worker) => (
            <WorkerCard
              key={worker.id}
              worker={worker}
              onViewProfile={setSelectedWorker}
              onBook={onBookWorker}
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

      {selectedWorker && (
        <WorkerProfileModal
          key={selectedWorker.id}
          workerId={selectedWorker.id}
          onMessageWorker={onMessageWorker}
          onClose={() => setSelectedWorker(null)}
        />
      )}
    </div>
  );
}