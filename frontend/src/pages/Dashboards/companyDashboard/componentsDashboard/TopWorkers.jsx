import { Star } from "lucide-react";

const workers = [
  {
    id: 1,
    name: "Youssef Amrani",
    profession: "Electrician",
    rating: 4.9,
    jobs: 32,
    status: "Available",
    initials: "YA",
  },
  {
    id: 2,
    name: "Hamza Bennani",
    profession: "Plumber",
    rating: 4.8,
    jobs: 27,
    status: "Busy",
    initials: "HB",
  },
  {
    id: 3,
    name: "Omar Alaoui",
    profession: "Painter",
    rating: 4.7,
    jobs: 21,
    status: "Available",
    initials: "OA",
  },
  {
    id: 4,
    name: "Mehdi Idrissi",
    profession: "Carpenter",
    rating: 4.6,
    jobs: 18,
    status: "Available",
    initials: "MI",
  },
];

export default function TopWorkers() {
  return (
    <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-slate-900">
          Top Workers
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Your highest-rated workers
        </p>
      </div>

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
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
                      {worker.initials}
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {worker.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {worker.profession}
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
                    {worker.rating}
                  </span>
                </td>

                <td className="px-3 py-4 text-sm text-slate-600">
                  {worker.jobs}
                </td>

                <td className="px-3 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      worker.status === "Available"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {worker.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
