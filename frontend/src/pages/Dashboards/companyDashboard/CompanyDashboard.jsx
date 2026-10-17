
import Sidebar from "../companyDashboard/componentsDashboard/Sidebar";
import DashboardHeader from "../companyDashboard/componentsDashboard/DashboardHeader";
import StatsSection from "../companyDashboard/componentsDashboard/StatsSection";
import SpendingChart from "../companyDashboard/componentsDashboard/SpendingChart";
import ProjectsProgress from "../companyDashboard/componentsDashboard/ProjectsProgress";
import TopWorkers from "../companyDashboard/componentsDashboard/TopWorkers";

export default function CompanyDashboard() {
  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6">
        {/* Dashboard content */}
        <DashboardHeader />
        <StatsSection />
        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
          <SpendingChart />
          <ProjectsProgress />
        </div>
          <TopWorkers />
      </main>
    </div>
  );
}
