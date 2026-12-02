import { useState } from "react";
import { Search, Filter, Heart } from "lucide-react";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import WorkerMiniCard from "../../../../components/common/WorkerMiniCard";
import { normalizeWorker } from "../services/workerService";
import { customerService } from "../services/customerService";



export default function FavoritesWorkers({ onOpenWorker, favoritesWorkers }) {
  const [favoriteRecords, setFavoriteRecords] = useState(
    favoritesWorkers.favorites
  );

  const [sort, setSort] = useState("Nearest");
  const [search, setSearch] = useState("");

  const favoriteWorkers = favoriteRecords
    .map((favorite) => {
      const worker = favorite.worker;
      return worker ? normalizeWorker(worker) : null;
    })
    .filter(Boolean)
    .filter(
      (worker) =>
        worker.name.toLowerCase().includes(search.toLowerCase()) ||
        worker.profession.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      switch (sort) {
        case "Nearest":
          return a.distance - b.distance;
        case "Highest Rated":
          return b.rating - a.rating;
        case "Most Reliable":
          return b.reliability - a.reliability;
        case "Lowest Starting Price":
          return a.Minimumprice - b.Minimumprice;
        case "Available Now":
          return Number(b.available) - Number(a.available);
        default:
          return 0;
      }
    });

    
    const removeFavorite = async (workerId) => {
        try {
          await customerService.removeFavorite(workerId);

            setFavoriteRecords((current) =>
              current.filter((favorite) => favorite.workerId !== workerId)
            );
        } catch (error) {
          console.error("Failed to remove favorite:", error);
        }
    };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Favorite Workers"
        subtitle="Quickly reconnect with professionals you trust."
      />

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-64 flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search favorites"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400"
          />
        </div>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600"
        >
          {[
            "Nearest",
            "Highest Rated",
            "Most Reliable",
            "Lowest Starting Price",
            "Available Now",
          ].map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {favoriteWorkers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favoriteWorkers.map((worker) => (
            <WorkerMiniCard
              key={worker.id}
              worker={worker}
              onOpen={() => onOpenWorker(worker)}
              onRemove={() => removeFavorite(worker.id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center">
          <Heart size={32} className="mx-auto text-slate-300" />

          <div className="mt-3 font-bold">
            {search ? "No matching workers found" : "No favorite workers yet"}
          </div>

          <p className="mt-1 text-xs text-slate-400">
            {search
              ? "Try searching with another name or profession."
              : "Save trusted professionals from worker profiles."}
          </p>
        </div>
      )}
    </div>
  );
}