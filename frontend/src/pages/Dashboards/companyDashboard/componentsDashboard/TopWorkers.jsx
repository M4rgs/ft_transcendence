import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getPlatformWorkers } from "../services/companyService";

export default function TopWorkers() {
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchWorkers = async () => {
      try {
        const data = await getPlatformWorkers();

        const topWorkers = data
          .filter((worker) => worker.rating > 0)
          .sort((a, b) => {
            if (b.rating !== a.rating) {
              return b.rating - a.rating;
            }

            return b.completedJobs - a.completedJobs;
          })
          .slice(0, 5);

        setWorkers(topWorkers);
      } catch (err) {
        setError(err.message || "Failed to load top workers.");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkers();
  }, []);

  const getInitials = (firstName, lastName) => {
    return `${firstName?.charAt(0) || ""}${lastName?.charAt(0) || ""}`
      .toUpperCase();
  };

  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-900">
          Top Workers
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Highest-rated verified workers on Moqaf
        </p>
      </div>

      {loading ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Loading top workers...
        </p>
      ) : error ? (
        <p className="py-6 text-center text-sm text-red-600">
          {error}
        </p>
      ) : workers.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          No rated verified workers found.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-400">
                <th className="px-3 py-3 font-medium">Worker</th>
                <th className="px-3 py-3 font-medium">Rating</th>
                <th className="px-3 py-3 font-medium">Completed Jobs</th>
                <th className="px-3 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              {workers.map((worker) => (
                <tr
                  key={worker.id}
                  className="border-b border-slate-50 last:border-0 hover:bg-slate-50"
                >
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      {worker.avatar ? (
                        <img
                          src={`/api/worker/profile/avatar/${encodeURIComponent(worker.avatar)}`}
                          alt={`${worker.firstName} ${worker.lastName}`}
                          className="h-9 w-9 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
                          {getInitials(worker.firstName, worker.lastName)}
                        </div>
                      )}

                      <div>
                        <p className="text-sm font-medium text-slate-800">
                          {worker.firstName} {worker.lastName}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {worker.profession || "Worker"}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-4">
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                      <Star
                        size={14}
                        className="fill-amber-400 text-amber-400"
                      />
                      {worker.rating.toFixed(1)}
                    </span>
                  </td>

                  <td className="px-3 py-4 text-sm text-slate-600">
                    {worker.completedJobs}
                  </td>

                  <td className="px-3 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        worker.available
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {worker.available ? "Available" : "Unavailable"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}