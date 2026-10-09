import { useNavigate, Outlet, useLocation } from "react-router-dom";

const al = [
    { path: "/admin/overview", label: "Overview", icon: "📊" },
    { path: "/admin/users", label: "Users", icon: "👥" },
    { path: "/admin/workers", label: "Workers", icon: "🔧" },
    { path: "/admin/customers", label: "Customers", icon: "🛒" },
    { path: "/admin/companies", label: "Companies", icon: "🏢" },
    { path: "/admin/bookings", label: "Bookings", icon: "📅" },
    { path: "/admin/verification", label: "Verification", icon: "✅" },
    { path: "/admin/reviews", label: "Reviews", icon: "⭐" },
    { path: "/admin/disputes", label: "Disputes", icon: "⚠️" },
    { path: "/admin/reports", label: "Reports", icon: "📊" },
    { path: "/admin/platform", label: "Platform", icon: "🌐" },
    { path: "/admin/settings", label: "Settings", icon: "⚙️" },
];

const AdminLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen bg-slate-50">

            {/* SIDEBAR */}
            <aside className="w-64 bg-slate-900 text-white flex flex-col">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-2xl font-bold">MOQAF</h1>
                    <p className="text-xs text-slate-400">Admin Portal</p>
                </div>

                    <nav className="flex-1 px-3 py-4 space-y-1">
                        {al.map((item) => (
                            <div
                                key={item.path}
                                onClick={() => navigate(item.path)}
                                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm cursor-pointer
                                    ${location.pathname === item.path
                                        ? "bg-teal-600 text-white"
                                        : "text-slate-300 hover:bg-slate-800"
                                    }`}
                            >
                                <span>{item.icon}</span>
                                <span>{item.label}</span>
                            </div>
                        ))}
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
            <main className="flex-1 overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout;
