export default function ProfileSkeleton() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="space-y-2">
          <div className="h-7 w-44 rounded-xl bg-slate-200" />
          <div className="h-4 w-72 rounded-lg bg-slate-100" />
        </div>
        <div className="flex gap-2">
          <div className="h-9 w-28 rounded-xl bg-slate-200" />
          <div className="h-9 w-36 rounded-xl bg-slate-200" />
        </div>
      </div>
      <div className="flex flex-col gap-5 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
        <div className="h-24 w-24 rounded-full border-4 border-slate-700 bg-slate-800" />
        <div className="flex-1 space-y-3">
          <div className="h-6 w-48 rounded-lg bg-slate-800" />
          <div className="h-4 w-56 rounded-md bg-slate-800/80" />
          <div className="h-4 w-40 rounded bg-slate-800/60" />
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="h-5 w-40 rounded-lg bg-slate-200" />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-12 rounded-xl border border-slate-100 bg-slate-50"
                />
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="h-5 w-28 rounded-lg bg-slate-200" />
          <div className="mt-4 h-32 rounded-xl bg-slate-50" />
        </div>
      </div>
    </div>
  );
}
