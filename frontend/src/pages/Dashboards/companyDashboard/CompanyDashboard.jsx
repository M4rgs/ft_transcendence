
import { useState } from "react";

import Sidebar from "../companyDashboard/componentsDashboard/Sidebar";
import DashboardHeader from "../companyDashboard/componentsDashboard/DashboardHeader";
import StatsSection from "../companyDashboard/componentsDashboard/StatsSection";
import SpendingChart from "../companyDashboard/componentsDashboard/SpendingChart";
import ProjectsProgress from "../companyDashboard/componentsDashboard/ProjectsProgress";
import TopWorkers from "../companyDashboard/componentsDashboard/TopWorkers";
import ProjectsPage from "./pages/ProjectsPage";


export default function CompanyDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");


  const filteredProjects = projectdata.filter((project) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      project.name.toLowerCase().includes(search) ||
      project.location.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="min-w-0 flex-1 overflow-y-auto p-6">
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

        {/* Other sidebar pages */}
        {!["Dashboard", "Projects"].includes(activePage) && (
          <h1 className="text-2xl font-bold text-slate-900">
            {activePage}
          </h1>
        )}
      </main>
    </div>
  );
}
