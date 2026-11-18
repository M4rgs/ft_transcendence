import { useEffect, useRef, useState } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { Users, Wrench, ShoppingBag, Building, Calendar, CheckCircle, Bell, LayoutDashboard, Star, AlertTriangle, BarChart, Globe, ChevronDown, LogOut } from "lucide-react";
import moqafLogo from "../../assets/images/moqaf-logo.svg";

const adminNavigation = [
    { path: "/admin/overview", label: "Overview", title: "Platform Overview", Icon: LayoutDashboard },
    { path: "/admin/users", label: "Users", title: "Users", Icon: Users },
    { path: "/admin/workers", label: "Workers", title: "Workers", Icon: Wrench },
    { path: "/admin/customers", label: "Customers", title: "Customers", Icon: ShoppingBag },
    { path: "/admin/companies", label: "Companies", title: "Companies", Icon: Building },
    { path: "/admin/bookings", label: "Bookings", title: "Bookings", Icon: Calendar },
    { path: "/admin/verification", label: "Verification", title: "Worker Verification", Icon: CheckCircle },
    { path: "/admin/reviews", label: "Reviews", title: "Review Moderation", Icon: Star },
    { path: "/admin/disputes", label: "Disputes", title: "Disputes", Icon: AlertTriangle },
    { path: "/admin/reports", label: "Reports", title: "Platform Reports", Icon: BarChart },
    { path: "/admin/platform", label: "Platform", title: "Platform", Icon: Globe },
];

const mobileNavigation = adminNavigation.filter((item) =>
    [
        "/admin/overview",
        "/admin/users",
        "/admin/workers",
        "/admin/verification",
        "/admin/reports",
    ].includes(item.path)
);

const mobileMenuNavigation = adminNavigation.filter(
    (item) => !mobileNavigation.some((mobileItem) => mobileItem.path === item.path)
);

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");
    const mobileMenuRef = useRef(null);
    const currentPage = adminNavigation.find((item) => item.path === location.pathname);

    useEffect(() => {
        const closeMenu = (event) => {
            if (
                mobileMenuRef.current &&
                !mobileMenuRef.current.contains(event.target)
            ) {
                setIsMobileMenuOpen(false);
            }
        };

        const closeMenuWithEscape = (event) => {
            if (event.key === "Escape") {
                setIsMobileMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", closeMenu);
        document.addEventListener("keydown", closeMenuWithEscape);

        return () => {
            document.removeEventListener("mousedown", closeMenu);
            document.removeEventListener("keydown", closeMenuWithEscape);
        };
    }, []);

    const navigateTo = (path) => {
        navigate(path);
        setIsMobileMenuOpen(false);
    };

    const handleLogout = async () => {
        if (isLoggingOut) {
            return;
        }

        setIsLoggingOut(true);
        setLogoutError("");

        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                throw new Error("Logout failed. Please try again.");
            }

            window.location.href = "/AuthPage/login";
        } catch (error) {
            setLogoutError(error.message || "Logout failed. Please try again.");
        } finally {
            setIsLoggingOut(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">

            {/* SIDEBAR */}
            <aside className="sticky top-0 hidden h-screen w-56 shrink-0 self-start bg-slate-900 text-white lg:flex lg:flex-col">
                <div className="border-b border-slate-800 p-5">
                    <button
                        type="button"
                        onClick={() => navigateTo("/admin/overview")}
                        className="flex items-center gap-3 rounded-xl text-left transition-opacity hover:opacity-80"
                        aria-label="Go to Admin overview"
                    >
                        <img src={moqafLogo} alt="MOQAF" className="h-10 w-10" />
                        <div>
                            <h1 className="text-lg font-bold leading-tight">MOQAF</h1>
                            <p className="text-xs text-slate-400">Admin Portal</p>
                        </div>
                    </button>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
                    {adminNavigation.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <button
                                key={item.path}
                                type="button"
                                onClick={() => navigateTo(item.path)}
                                aria-current={isActive ? "page" : undefined}
                                className={`flex w-full items-center gap-3 rounded-lg border-l-4 px-3 py-2.5 text-left transition-colors
                                    ${isActive
                                        ? "bg-teal-500/15 text-teal-300 border-teal-400 font-semibold"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-medium border-transparent"
                                    }`}
                            >
                                <item.Icon size={18} />
                                <span className="text-[14px]">{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="border-t border-slate-800 p-4">
                    <div className="flex items-center gap-3">
                        <img src={moqafLogo} alt="Admin" className="h-10 w-10 shrink-0" />
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">Admin</p>
                            <p className="text-xs text-slate-400">Super Admin</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            aria-label="Log out"
                            title="Log out"
                            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                    {logoutError && (
                        <p className="mt-2 text-xs leading-relaxed text-red-400" role="alert">
                            {logoutError}
                        </p>
                    )}
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex min-w-0 flex-1 flex-col">
                {/* STICKY HEADER */}
                <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-6">
                    <button
                        type="button"
                        onClick={() => navigateTo("/admin/overview")}
                        className="flex min-w-0 items-center gap-2.5 rounded-xl text-left transition-opacity hover:opacity-80 lg:hidden"
                        aria-label="Go to Admin overview"
                    >
                        <img src={moqafLogo} alt="MOQAF" className="h-9 w-9 shrink-0" />
                        <div className="min-w-0">
                            <p className="truncate text-base font-extrabold tracking-tight text-slate-900">MOQAF</p>
                            <p className="truncate text-[10px] font-medium text-slate-400">Admin Portal</p>
                        </div>
                    </button>

                    <div className="hidden min-w-0 lg:block">
                        <h1 className="truncate text-xl font-bold tracking-tight text-slate-900">
                            {currentPage?.title ?? "Admin Portal"}
                        </h1>
                        <p className="truncate text-xs font-medium text-slate-400">
                            MOQAF Admin Control Center
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            type="button"
                            aria-label="Notifications"
                            className="relative rounded-lg p-2 transition-colors hover:bg-slate-100"
                        >
                            <Bell size={20} className="text-slate-500" />
                        </button>

                        <div ref={mobileMenuRef} className="relative lg:hidden">
                            <button
                                type="button"
                                aria-label="Open admin navigation"
                                aria-expanded={isMobileMenuOpen}
                                onClick={() => setIsMobileMenuOpen((open) => !open)}
                                className="flex items-center gap-1 rounded-xl p-1 transition-colors hover:bg-slate-100"
                            >
                                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-600 text-sm font-bold text-white">
                                    AD
                                </div>
                                <ChevronDown
                                    size={14}
                                    className={`text-slate-400 transition-transform ${isMobileMenuOpen ? "rotate-180" : ""}`}
                                />
                            </button>

                            {isMobileMenuOpen && (
                                <div className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                                    <div className="border-b border-slate-100 px-4 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-600 font-bold text-white">
                                                AD
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-semibold text-slate-900">Admin</p>
                                                <p className="text-xs text-slate-400">Super Admin</p>
                                            </div>
                                        </div>
                                    </div>

                                    <nav className="max-h-[65vh] space-y-1 overflow-y-auto p-2">
                                        {mobileMenuNavigation.map((item) => {
                                            const isActive = location.pathname === item.path;

                                            return (
                                                <button
                                                    key={item.path}
                                                    type="button"
                                                    onClick={() => navigateTo(item.path)}
                                                    className={`flex w-full items-center gap-3 border-l-4 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                                                        isActive
                                                            ? "border-teal-500 bg-teal-50 text-teal-700"
                                                            : "border-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                                                    }`}
                                                >
                                                    <item.Icon size={18} />
                                                    <span>{item.label}</span>
                                                </button>
                                            );
                                        })}
                                    </nav>

                                    <div className="border-t border-slate-100 p-2">
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            disabled={isLoggingOut}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <LogOut size={18} />
                                            <span>{isLoggingOut ? "Logging out..." : "Log out"}</span>
                                        </button>
                                        {logoutError && (
                                            <p className="px-3 pb-2 text-xs leading-relaxed text-red-600" role="alert">
                                                {logoutError}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto pb-20 lg:pb-0">
                    <Outlet />
                </div>
            </main>

            <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white px-1 pb-[max(0.35rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-8px_24px_-18px_rgba(15,23,42,0.65)] lg:hidden">
                {mobileNavigation.map((item) => {
                    const isActive = location.pathname === item.path;

                    return (
                        <button
                            key={item.path}
                            type="button"
                            onClick={() => navigateTo(item.path)}
                            className={`relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors ${
                                isActive
                                    ? "bg-teal-50 text-teal-700"
                                    : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                            }`}
                        >
                            {isActive && (
                                <span className="absolute -top-1.5 h-1 w-8 rounded-full bg-teal-500" />
                            )}
                            <span
                                className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                                    isActive ? "bg-teal-100" : ""
                                }`}
                            >
                                <item.Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                            </span>
                            <span className={`w-full truncate text-center text-[10px] ${isActive ? "font-bold" : "font-semibold"}`}>
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};

export default AdminLayout;
