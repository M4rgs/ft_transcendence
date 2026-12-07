import {
  LayoutDashboard,
  FolderKanban,
  Users,
  CalendarDays,
  ChartNoAxesColumn,
  Settings,
  MessageCircle,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useState, useRef, useEffect } from "react";
import { Logo } from "../../../../Home/LandingPage";
import CompanyLogo from "./CompanyLogo";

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

  const handleBrandClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    handleNavigate("Dashboard");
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
      <header className="fixed top-0 right-0 left-0 z-50 flex h-14 items-center justify-between border-b border-slate-100 bg-white px-4 md:hidden">
        <div>
          <Logo color="violet" href="/CompanyDashboard" onClick={handleBrandClick} label="MOQAF company dashboard" />
          <p className="ml-0.5 text-xs leading-none text-slate-400">Company Portal</p>
        </div>

        {/* Profile avatar on top right - click to show dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            type="button"
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="inline-flex items-center gap-1 rounded-xl p-1 hover:bg-slate-50"
            aria-label="Profile menu"
            aria-expanded={showProfileMenu}
            aria-haspopup="true"
          >
            <CompanyLogo className="h-8 w-8" />
            <ChevronDown size={12} className="text-violet-600" />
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
        className={`hidden md:flex fixed md:static inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-slate-100 bg-white transition-transform duration-300 ease-in-out md:z-auto md:w-56 xl:w-60 md:translate-x-0`}
      >
        <div className="shrink-0 border-b border-slate-100 px-5 py-5">
          <Logo color="violet" href="/CompanyDashboard" onClick={handleBrandClick} label="MOQAF company dashboard" />
          <p className="ml-0.5 mt-1 text-xs text-slate-400">Company Portal</p>
        </div>

        {/* Navigation - Desktop */}
        <nav aria-label="Company dashboard" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={activePage === item.id ? "page" : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  activePage === item.id
                    ? "bg-violet-50 font-medium text-violet-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {activePage === item.id && (
                  <span aria-hidden="true" className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-violet-600" />
                )}
                <Icon size={16} className="shrink-0" />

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
        <div className="flex shrink-0 items-center gap-2.5 border-t border-slate-100 p-3">
          <CompanyLogo className="h-8 w-8 shrink-0" />

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-800">
              {company?.name || "Company"}
            </p>

            <p className="truncate text-[10px] leading-tight text-slate-500">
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

      {/* Mobile Bottom Navigation */}
      <nav aria-label="Company dashboard" className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-slate-100 bg-white px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
        {mobileNav.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 px-0.5 py-2.5 transition-colors ${
                isActive
                  ? "text-violet-600"
                  : "text-slate-400 active:text-slate-600"
              }`}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={19} className="shrink-0" />
              <span className="text-[9px] font-semibold leading-none">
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
