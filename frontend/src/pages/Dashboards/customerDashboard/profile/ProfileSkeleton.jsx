import React from "react";

export default function ProfileSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      {/* Page Header Skeleton */}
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

      {/* Profile Header Banner (Slate-900 with Teal accent) */}
      <div className="flex flex-col gap-5 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
        {/* Avatar Skeleton */}
        <div className="relative">
          <div className="h-24 w-24 rounded-full border-4 border-slate-700 bg-slate-800" />
          <div className="absolute bottom-0 right-0 h-7 w-7 rounded-full bg-teal-600/60" />
        </div>

        {/* Name and Meta Skeleton */}
        <div className="flex-1 space-y-3">
          <div className="flex items-center gap-2">
            <div className="h-6 w-48 rounded-lg bg-slate-800" />
            <div className="h-5 w-5 rounded-full bg-teal-500/40" />
          </div>
          <div className="h-4 w-56 rounded-md bg-slate-800/80" />
          <div className="flex flex-wrap gap-4 pt-1">
            <div className="h-4 w-28 rounded bg-slate-800/60" />
            <div className="h-4 w-36 rounded bg-slate-800/60" />
            <div className="h-4 w-24 rounded bg-emerald-500/20" />
          </div>
        </div>

        {/* Completion Bar Skeleton */}
        <div className="w-full sm:w-52 space-y-2">
          <div className="flex justify-between">
            <div className="h-3 w-28 rounded bg-slate-800" />
            <div className="h-3 w-8 rounded bg-teal-400/40" />
          </div>
          <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-teal-500/50" />
          </div>
          <div className="h-2.5 w-44 rounded bg-slate-800/50" />
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid gap-5 xl:grid-cols-3">
        {/* Left Column (Span 2) */}
        <div className="space-y-5 xl:col-span-2">
          {/* Personal Information Skeleton */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-4">
            <div className="h-5 w-40 rounded-lg bg-slate-200" />
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3.5 w-24 rounded bg-slate-100" />
                  <div className="h-10 rounded-xl bg-slate-50 border border-slate-100" />
                </div>
              ))}
            </div>
          </div>

          {/* Addresses Skeleton */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-5 w-32 rounded-lg bg-slate-200" />
              <div className="h-8 w-24 rounded-xl bg-slate-100" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <div className="h-28 rounded-xl bg-slate-50 border border-slate-100" />
              <div className="h-28 rounded-xl bg-slate-50 border border-slate-100" />
            </div>
          </div>
        </div>

        {/* Right Column (Span 1) */}
        <div className="space-y-5">
          {/* Stats Skeleton */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-4">
            <div className="h-5 w-28 rounded-lg bg-slate-200" />
            <div className="grid grid-cols-2 gap-3 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 rounded-xl bg-slate-50 border border-slate-100" />
              ))}
            </div>
          </div>

          {/* Preferences Skeleton */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 space-y-4">
            <div className="h-5 w-36 rounded-lg bg-slate-200" />
            <div className="space-y-3 pt-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center justify-between py-1">
                  <div className="h-4 w-36 rounded bg-slate-100" />
                  <div className="h-5 w-9 rounded-full bg-slate-200" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
