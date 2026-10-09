const AdminOverview = () => {
    // Mock data — will be replaced with real fetch() in Week 2
    const userStats = [
        { label: "Total Users", value: "12,840", change: "+18%", icon: "👥" },
        { label: "Active Workers", value: "3,412", change: "+12%", icon: "🔧" },
        { label: "Active Customers", value: "8,920", change: "+22%", icon: "🛒" },
        { label: "Companies", value: "508", change: "+8%", icon: "🏢" },
    ];

    const bookingStats = [
        { label: "Total Bookings", value: "24,650", change: "+31% vs last month", icon: "📅" },
        { label: "Completed Jobs", value: "19,240", change: "+28% vs last month", icon: "✅" },
        { label: "Cancellation Rate", value: "6.2%", change: "-0.8% vs last month", icon: "❌" },
        { label: "Platform Revenue", value: "284k DH", change: "+35% vs last month", icon: "💰" },
    ];

    const StatCard = ({ stat }) => (
        <div className="bg-white rounded-xl p-6 shadow-sm">
            <div className="text-2xl mb-2">{stat.icon}</div>
            <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
            <p className="text-xs text-teal-600 mt-2">{stat.change}</p>
        </div>
    );

    return (
        <div className="p-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">Platform Overview</h1>
                <p className="text-slate-500 mt-1">MOQAF Admin Control Center</p>
            </div>

            {/* User stats - 4 cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {userStats.map((stat) => (
                    <StatCard key={stat.label} stat={stat} />
                ))}
            </div>

            {/* Booking stats - 4 cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {bookingStats.map((stat) => (
                    <StatCard key={stat.label} stat={stat} />
                ))}
            </div>
        </div>
    );
};

export default AdminOverview;
