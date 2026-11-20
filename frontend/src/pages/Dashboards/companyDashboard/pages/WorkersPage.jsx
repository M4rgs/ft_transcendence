
import { useEffect, useState } from "react";
import { getWorkerFullProfile , getWorkers } from "../services/workerService";
import {
  Bell,
  Check,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  ExternalLink,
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

function getWorkerMapUrl(worker) {
  if (
    worker.latitude == null ||
    worker.longitude == null ||
    !Number.isFinite(Number(worker.latitude)) ||
    !Number.isFinite(Number(worker.longitude))
  ) {
    return null;
  }

  return `https://www.google.com/maps/search/?api=1&query=${worker.latitude},${worker.longitude}`;
}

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

function WorkerCard({ worker, onViewProfile }) {
  const mapUrl = getWorkerMapUrl(worker);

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
            {worker.experience != null && ` · ${worker.experience} yrs`}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Star size={12} className="fill-amber-400 text-amber-400" />
              {worker.rating ?? "—"}
            </span>

            <span className="text-teal-600">
              {worker.completionRate != null
                ? `${worker.completionRate}%`
                : "— completion"}
            </span>

            <span className="inline-flex items-center gap-1">
              <MapPin size={11} />
              {worker.distance != null
                ? `${worker.distance} km`
                : "Distance unavailable"}
            </span>

            <span>
              {worker.minPrice != null || worker.maxPrice != null
                ? `${worker.minPrice ?? "—"}–${worker.maxPrice ?? "—"} DH`
                : "Price unavailable"}
            </span>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span
              className={`h-2 w-2 rounded-full ${
                worker.available ? "bg-green-500" : "bg-slate-300"
              }`}
            />

            {worker.available ? "Available" : "Unavailable"}

            <span>· {worker.completedJobs ?? 0} jobs completed</span>
          </div>

          {worker.location && (
            <p className="mt-2 truncate text-[11px] text-slate-500">
              <MapPin size={11} className="mr-1 inline" />
              {worker.location}
            </p>
          )}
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
          disabled
          title="Worker assignment is not yet supported by the backend"
          className="cursor-not-allowed rounded-lg bg-violet-300 px-3 py-2 text-xs font-medium text-white"
        >
          + Add to Project
        </button>
      </div>
    </article>
  );
}


function WorkerProfileModal({ worker, onClose }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!worker) return;

    let isMounted = true;

    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");
        setProfile(null);

        const data = await getWorkerFullProfile(worker.id);

        if (isMounted) {
          setProfile(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Unable to load worker profile.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      isMounted = false;
    };
  }, [worker]);

  if (!worker) return null;

  const currentProfile = profile || worker;

  const mapUrl =
    currentProfile.latitude != null &&
    currentProfile.longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${currentProfile.latitude},${currentProfile.longitude}`
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="worker-profile-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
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

        {loading && (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading full profile...
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        {!loading && profile && (
          <>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                {
                  label: "Experience",
                  value: `${profile.experience} years`,
                },
                {
                  label: "Rating",
                  value: `★ ${profile.rating}`,
                },
                {
                  label: "Jobs completed",
                  value: profile.completedJobs,
                },
                {
                  label: "Minimum rate",
                  value: `${profile.minimumRate} DH`,
                },
                {
                  label: "Maximum rate",
                  value: `${profile.maximumRate} DH`,
                },
                {
                  label: "Emergency price",
                  value: `${profile.emergencyPrice} DH`,
                },
              ].map((item) => (
                <div key={item.label} className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {profile.phone && (
              <div className="mt-4">
                <p className="text-xs text-slate-500">Phone</p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {profile.phone}
                </p>
              </div>
            )}

            {profile.primarySkills && (
              <div className="mt-4">
                <p className="text-xs text-slate-500">Primary skills</p>
                <p className="mt-1 text-sm text-slate-800">
                  {profile.primarySkills}
                </p>
              </div>
            )}

            {profile.about && (
              <div className="mt-4">
                <p className="text-xs text-slate-500">About</p>
                <p className="mt-1 text-sm text-slate-800">
                  {profile.about}
                </p>
              </div>
            )}

            {profile.location && (
              <div className="mt-4">
                <p className="text-xs text-slate-500">Location</p>
                <p className="mt-1 text-sm text-slate-800">
                  {profile.location}
                </p>
              </div>
            )}

            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-medium text-violet-700 hover:bg-violet-100"
              >
                <MapPin size={16} />
                View Worker Location
              </a>
            )}

            <div className="mt-5">
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Available Slots
              </p>

              {profile.availableSlots?.length > 0 ? (
                <div className="space-y-2">
                  {profile.availableSlots.map((slot, index) => (
                    <div
                      key={slot.id ?? index}
                      className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700"
                    >
                      {slot.startTime} – {slot.endTime}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No available slots provided.
                </p>
              )}
            </div>

            <div className="mt-5 flex items-center gap-2 rounded-lg border border-slate-100 p-3">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  profile.avaiable ? "bg-green-500" : "bg-slate-300"
                }`}
              />
              <span className="text-sm text-slate-700">
                {profile.avaiable
                  ? "Available for work"
                  : "Currently unavailable"}
              </span>
            </div>
          </>
        )}

        {!loading && !profile && !error && (
          <p className="py-8 text-center text-sm text-slate-500">
            No profile information available.
          </p>
        )}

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

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function fetchWorkers() {
      try {
        setLoading(true);
        setError("");

        const response = await getWorkers();

        if (!Array.isArray(response.content)) {
          throw new Error("Unexpected response format from Worker Service.");
        }

        const formattedWorkers = response.content.map((worker) => ({
          id: worker.id,
          name: `${worker.firstName ?? ""} ${worker.lastName ?? ""}`.trim(),
          profession: worker.profession,
          experience: worker.experience,
          rating: worker.rating,
          completionRate: null,
          distance: null,
          minPrice: worker.minimumRate,
          maxPrice: worker.maximumRate,
          completedJobs: worker.completedJobs,
          available: worker.avaiable === true,
          verified:
            typeof worker.verified === "string"
              ? worker.verified.toUpperCase() === "VERIFIED"
              : worker.verified === true,
          latitude: worker.latitude,
          longitude: worker.longitude,
          location: worker.location,
          primarySkills: worker.primarySkills,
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
      (worker.profession || "").toLowerCase().includes(search) ||
      (worker.location || "").toLowerCase().includes(search) ||
      (worker.primarySkills || "").toLowerCase().includes(search);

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
          <h2 className="font-semibold text-red-700">
            Unable to load workers
          </h2>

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
              ? "Workers will appear here when they register and complete their profiles."
              : "Try another name or profession."}
          </p>

          {workers.length > 0 && (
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
          )}
        </div>
      )}

      <WorkerProfileModal
        worker={selectedWorker}
        onClose={() => setSelectedWorker(null)}
      />
    </div>
  );
}
