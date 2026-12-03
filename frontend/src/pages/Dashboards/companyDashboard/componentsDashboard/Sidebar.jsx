import {
  Building2,
  LayoutDashboard,
  FolderKanban,
  Users,
  CalendarDays,
  FileBarChart,
  ChartNoAxesColumn,
  Settings,
  MessageCircle,
  LogOut,
  X,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  {
    label: "Dashboard",
    id: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Projects",
    id: "Projects",
    icon: FolderKanban,
  },
  {
    label: "Workers",
    id: "Workers",
    icon: Users,
  },
  {
    label: "Bookings",
    id: "Bookings",
    icon: CalendarDays,
    badge: 2,
  },
  {
    label: "Reports",
    id: "Reports",
    icon: FileBarChart,
  },
  {
    label: "Analytics",
    id: "Analytics",
    icon: ChartNoAxesColumn,
  },
  {
    label: "Messages",
    id: "Messages",
    icon: MessageCircle,
  },
  {
    label: "Settings",
    id: "Settings",
    icon: Settings,
  },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose }) {
  const handleNavigate = (id) => {
    onNavigate(id);
    if (onClose) onClose();
  };


  const handleLogout = async () => {

        try {

            const res = await fetch("/api/auth/logout",{
                method: "POST",
                headers:{
                    "Content-Type": "application/json",
                },
                credentials: "include",
            })

            const data = await res.json();

            if (res.ok) {
                window.location.href = '/AuthPage/Welcome';
            } else {
                setError(data.message || "Logout failed");
            }

        } catch (error) {
            console.error(error);
            setError("Failed to connect to the server.");
        }
    }

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-100 bg-white transition-transform duration-300 ease-in-out md:static md:z-auto md:w-40 md:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      {/* Company branding */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white">
            <Building2 size={17} />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-xs font-bold text-slate-900">
              Atlas Construction
            </h2>

            <p className="text-[10px] text-slate-400">
              Company Account
            </p>
          </div>
        </div>

        {/* Close button — mobile only */}
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 md:hidden"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-1.5 py-3">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs transition-colors ${
                activePage === item.id
                  ? "bg-violet-50 font-medium text-violet-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={15} className="shrink-0" />

              <span className="min-w-0 flex-1 truncate text-left">
                {item.label}
              </span>

              {item.badge !== undefined && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-semibold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Company profile */}
      <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 px-2 py-3">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-700">
          AC
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-semibold text-slate-800">
            Atlas Construction
          </p>

          <p className="text-[9px] leading-tight text-slate-400">
            Construction · Casablanca
          </p>
        </div>

        <button
          type="button"
          aria-label="Log out"
          className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
        >
          <LogOut 
            onClick={() => {
                handleLogout();
            }} 
            size={13} 
          />
        </button>
      </div>
    </aside>
  );
}