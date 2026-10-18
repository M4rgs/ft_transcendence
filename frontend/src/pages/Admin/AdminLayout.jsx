import { useNavigate, Outlet, useLocation } from "react-router-dom";
import { Users, Wrench, ShoppingBag, Building, Calendar, CheckCircle, Bell, Search, LayoutDashboard, Star, AlertTriangle, BarChart, Globe, Settings, ChevronDown } from "lucide-react";
const al = [
    { path: "/admin/overview", label: "Overview", Icon: LayoutDashboard },
    { path: "/admin/users", label: "Users", Icon: Users },
    { path: "/admin/workers", label: "Workers", Icon: Wrench },
    { path: "/admin/customers", label: "Customers", Icon: ShoppingBag },
    { path: "/admin/companies", label: "Companies", Icon: Building },
    { path: "/admin/bookings", label: "Bookings", Icon: Calendar },
    { path: "/admin/verification", label: "Verification", Icon: CheckCircle },
    { path: "/admin/reviews", label: "Reviews", Icon: Star },
    { path: "/admin/disputes", label: "Disputes", Icon: AlertTriangle },
    { path: "/admin/reports", label: "Reports", Icon: BarChart },
    { path: "/admin/platform", label: "Platform", Icon: Globe },
    { path: "/admin/settings", label: "Settings", Icon: Settings },
];

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen bg-slate-50">

            {/* SIDEBAR */}
            <aside className="w-56 bg-slate-900 text-white flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-2xl font-bold">MOQAF</h1>
                    <p className="text-xs text-slate-400">Admin Portal</p>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1">
                    {al.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <div
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer border-l-4 transition-colors
                                    ${isActive
                                        ? "bg-slate-800 text-teal-400 border-teal-500 font-semibold"
                                        : "text-slate-400 hover:bg-slate-800 hover:text-slate-200 font-medium border-transparent"
                                    }`}
                            >
                                <item.Icon size={18} />
                                <span className="text-[14px]">{item.label}</span>
                            </div>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-600 flex items-center justify-center font-bold">
                            AD
                        </div>
                        <div>
                            <p className="text-sm font-semibold">Admin</p>
                            <p className="text-xs text-slate-400">Super Admin</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="flex-1 flex flex-col">
                {/* STICKY HEADER */}
                <header className="sticky top-0 z-10 bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3 bg-slate-100 rounded-lg px-3 py-2 w-80">
                        <Search size={16} className="text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search anything..."
                            className="bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none w-full"
                        />
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="relative p-2 rounded-lg hover:bg-slate-100 transition-colors">
                            <Bell size={20} className="text-slate-500" />
                            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white" />
                        </button>
                        <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
                            <div className="w-9 h-9 rounded-full bg-teal-600 flex items-center justify-center text-white text-sm font-bold">
                                AD
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-semibold text-slate-800 leading-tight">Admin</p>
                                <p className="text-xs text-slate-400 leading-tight">Super Admin</p>
                            </div>
                            <ChevronDown size={14} className="text-slate-400" />
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
