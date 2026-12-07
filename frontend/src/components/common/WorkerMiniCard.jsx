import defaultAvatar from "../../assets/images/default.jpg";
import { Trash2 } from "lucide-react";
import Button from "./Button";

export default function WorkerMiniCard({ worker, onOpen, onRemove }) {
  if (!worker) return null;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={worker.avatar || worker.photo || defaultAvatar}
            alt={worker.name || "Worker"}
            onError={(event) => {
              if (event.currentTarget.getAttribute("src") !== defaultAvatar) {
                event.currentTarget.src = defaultAvatar;
              }
            }}
            className="h-12 w-12 rounded-xl object-cover"
          />
          <span
            className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white ${
              worker.available ? "bg-emerald-500" : "bg-slate-300"
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-slate-800">
            {worker.name || "Worker"}
          </div>
          <div className="text-xs font-semibold text-teal-700">
            {worker.profession || "Professional"}
          </div>
          <div className="mt-1 flex flex-wrap gap-3 text-[10px] text-slate-500">
            <span>★ {Number(worker.rating || 0).toFixed(1)}</span>
            {worker.reliability != null && <span>{worker.reliability}% reliable</span>}
            {worker.distance != null && <span>{worker.distance} km</span>}
          </div>
        </div>
      </div>
      <div className="mt-3 flex gap-2 border-t border-slate-50 pt-3">
        <Button onClick={() => onOpen?.(worker)} className="flex-1">
          View Profile
        </Button>
        {onRemove ? (
          <Button onClick={() => onRemove(worker)} danger>
            <Trash2 size={13} />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
