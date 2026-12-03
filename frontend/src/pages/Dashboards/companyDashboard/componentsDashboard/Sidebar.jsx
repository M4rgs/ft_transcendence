import {
  Building2,
  LayoutDashboard,
  FolderKanban,
  Users,
  CalendarDays,
  ChartNoAxesColumn,
  Settings,
  MessageCircle,
  LogOut,
  ChevronDown,
  X,
} from "lucide-react";

import { useState, useRef, useEffect } from "react";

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

// Mobile bottom nav - 6 main items (not Instagram style anymore)
const mobileNav = [
  { label: "Dashboard", id: "Dashboard", icon: LayoutDashboard },
  { label: "Projects", id: "Projects", icon: FolderKanban },
  { label: "Workers", id: "Workers", icon: Users },
  { label: "Bookings", id: "Bookings", icon: CalendarDays },
  { label: "Analytics", id: "Analytics", icon: ChartNoAxesColumn },
  { label: "Messages", id: "Messages", icon: MessageCircle },
];

export default function Sidebar({ activePage, onNavigate, isOpen, onClose, company }) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileMenuRef = useRef(null);

  const handleNavigate = (id) => {
    onNavigate(id);
    if (onClose) onClose();
    setShowProfileMenu(false);
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        window.location.href = "/AuthPage/Welcome";
      } else {
        console.error("Logout failed:", data.message);
      }
    } catch (error) {
      console.error("Failed to connect to the server:", error);
    }
  };

  // Close profile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    }

    if (showProfileMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showProfileMenu]);

  return (
    <>
      {/* Mobile Top Header - Fixed top, shows company logo left, profile right */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-white border-b border-slate-100 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavigate("Dashboard")}
          className="flex items-center gap-2 hover:opacity-70 transition-opacity"
          aria-label="Go to Dashboard"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white">
            <Building2 size={18} />
          </div>
          <h2 className="truncate text-sm font-bold text-slate-900">
            {company?.name || "Company"}
          </h2>
        </button>

        {/* Profile avatar on top right - click to show dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-700"
            aria-label="Profile menu"
            aria-expanded={showProfileMenu}
            aria-haspopup="true"
          >
            <div className="flex items-center gap-1">
              {company?.name?.charAt(0)?.toUpperCase() || "C"}
              <ChevronDown size={12} className="text-violet-600" />
            </div>
          </button>

          {/* Profile Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-slate-200 bg-white shadow-lg py-1 z-50 animate-in fade-in-0 zoom-in-95">
              <button
                type="button"
                onClick={() => handleNavigate("Settings")}
                className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
              >
                <Settings size={16} className="text-slate-400" />
                <span>Settings</span>
              </button>
              <hr className="my-1 border-slate-100" />
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <LogOut size={16} />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex fixed md:static inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-100 bg-white transition-transform duration-300 ease-in-out md:z-auto md:w-40 md:translate-x-0`}
      >
        {/* Company branding - Desktop only */}
        <button
          type="button"
          onClick={() => handleNavigate("Dashboard")}
          className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-3 hover:bg-slate-50 transition-colors"
          aria-label="Go to Dashboard"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white">
              <Building2 size={17} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-xs font-bold text-slate-900">
                {company?.name || "Company"}
              </h2>

              <p className="text-[10px] text-slate-400">
                Company Account
              </p>
            </div>
          </div>
        </button>

        {/* Navigation - Desktop */}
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

        {/* Company profile - Desktop bottom */}
        <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 px-2 py-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-[10px] font-bold text-violet-700">
            {company?.name?.charAt(0)?.toUpperCase() || "C"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-semibold text-slate-800">
              {company?.name || "Company"}
            </p>

            <p className="text-[9px] leading-tight text-slate-400">
              {company?.type || "Construction"} · {company?.location || "Casablanca"}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Log out"
            className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-700"
          >
            <LogOut size={13} />
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation - Instagram style (fixed bottom, icons only) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-14 bg-white border-t border-slate-100 flex items-center justify-around">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center gap-1 px-2 py-1.5 transition-colors ${
                isActive
                  ? "text-violet-600"
                  : "text-slate-400 active:text-slate-600"
              }`}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={22} className="shrink-0" />
              <span className="text-[9px] font-medium leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Mobile backdrop when sidebar would be open (kept for compatibility) */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
    </>
  );
}