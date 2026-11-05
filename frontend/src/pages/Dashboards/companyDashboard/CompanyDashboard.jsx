
import { useState } from "react";

import Sidebar from "../companyDashboard/componentsDashboard/Sidebar";
import DashboardHeader from "../companyDashboard/componentsDashboard/DashboardHeader";
import StatsSection from "../companyDashboard/componentsDashboard/StatsSection";
import SpendingChart from "../companyDashboard/componentsDashboard/SpendingChart";
import ProjectsProgress from "../companyDashboard/componentsDashboard/ProjectsProgress";
import TopWorkers from "../companyDashboard/componentsDashboard/TopWorkers";
import ProjectsPage from "./pages/ProjectsPage";
import WorkersPage from "./pages/WorkersPage";
import BookingsPage from "./pages/BookingsPage";
import ReportsPage from "./pages/ReportsPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";


export default function CompanyDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6">
        {/* Dashboard page */}
        {activePage === "Dashboard" && (
          <>
            <DashboardHeader />

            <StatsSection />

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <SpendingChart />
              <ProjectsProgress />
            </div>

            <TopWorkers />
          </>
        )}

        {/* Projects page */}
        {activePage === "Projects" && <ProjectsPage />}
        {activePage === "Workers" && <WorkersPage />}
        {activePage === "Bookings" && <BookingsPage />}
        {activePage === "Reports" && <ReportsPage />}
        {activePage === "Analytics" && <AnalyticsPage />}
        {activePage === "Settings" && <SettingsPage />}

        {/* Other sidebar pages */}
        {!["Dashboard", "Projects", "Workers", "Bookings", "Reports", "Analytics", "Settings"].includes(activePage) && (
          <h1 className="text-2xl font-bold text-slate-900">
            {activePage}
          </h1>
        )}
      </main>
    </div>
  );
}
