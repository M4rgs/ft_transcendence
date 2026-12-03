import { useState, useEffect } from "react";

import {
  getMyCompany,
  getDashboardStats,
} from "../companyDashboard/services/companyService";

import ProjectDetailsPage from "./pages/ProjectDetailsPage";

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
import MessagesPage from "./pages/MessagesPage";

import { Menu, X } from "lucide-react";

export default function CompanyDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [company, setCompany] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");

  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load company profile once.
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const companyData = await getMyCompany();
        setCompany(companyData);
      } catch (err) {
        setError(err.message || "Failed to load company profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, []);

  // Refresh statistics whenever the Dashboard becomes active.
  useEffect(() => {
    if (activePage !== "Dashboard") return;

    let cancelled = false;

    const fetchStats = async () => {
      try {
        const statsData = await getDashboardStats();

        if (!cancelled) {
          setDashboardStats(statsData);
          setStatsError("");
        }
      } catch (err) {
        if (!cancelled) {
          setStatsError(
            err.message || "Failed to load dashboard statistics."
          );
        }
      }
    };

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, [activePage]);

  const handleNavigate = (page) => {
    setActivePage(page);
    setIsSidebarOpen(false);
  };

  if (loading) {
    return <div className="p-6">Loading company dashboard...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6">
        {/* Mobile hamburger header */}
        <div className="mb-4 flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <h1 className="text-lg font-bold text-slate-900">
            {activePage}
          </h1>
        </div>

        {activePage === "Dashboard" && (
          <>
            <DashboardHeader company={company} onNewBooking={() => setActivePage("Bookings")} />

            {statsError && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {statsError}
                <button
                  type="button"
                  onClick={() => setActivePage("Projects")}
                  className="ml-2 font-semibold underline"
                >
                  View Projects
                </button>
              </div>
            )}

            <StatsSection stats={dashboardStats ?? {}} />

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
              <SpendingChart
                monthlySpending={
                  dashboardStats?.monthlySpending ?? []
                }
              />

              <ProjectsProgress />
            </div>

            <TopWorkers />
          </>
        )}

        {activePage === "Projects" && (
          selectedProjectId ? (
            <ProjectDetailsPage
              projectId={selectedProjectId}
              onBack={() => setSelectedProjectId(null)}
            />
          ) : (
            <ProjectsPage
              onOpenProject={(projectId) =>
                setSelectedProjectId(projectId)
              }
            />
          )
        )}

        {activePage === "Workers" && <WorkersPage />}
        {activePage === "Bookings" && <BookingsPage />}
        {activePage === "Reports" && <ReportsPage />}
        {activePage === "Messages" && <MessagesPage />}
        {activePage === "Analytics" && <AnalyticsPage />}

        {activePage === "Settings" && (
          <SettingsPage
            company={company}
            setCompany={setCompany}
          />
        )}

        {![
          "Dashboard",
          "Projects",
          "Workers",
          "Bookings",
          "Reports",
          "Analytics",
          "Messages",
          "Settings"
        ].includes(activePage) && (
          <h1 className="text-2xl font-bold text-slate-900">
            {activePage}
          </h1>
        )}
      </main>
    </div>
  );
}