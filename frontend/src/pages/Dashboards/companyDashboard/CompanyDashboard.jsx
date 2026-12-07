import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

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
import AnalyticsPage from "./pages/AnalyticsPage";
import SettingsPage from "./pages/SettingsPage";
import MessagesPage from "./pages/MessagesPage";
import BookingCalendar from "./componentsDashboard/BookingCalendar";

import { getCompanyBookings } from "./services/companyService";

export default function CompanyDashboard() {
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState("Dashboard");

  const [company, setCompany] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");

  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [bookingDraft, setBookingDraft] = useState(null);
  const [bookingCreated, setBookingCreated] = useState(false);
  const [chatWorkerId, setChatWorkerId] = useState(null);


// Inside CompanyDashboard:
  const [activeBookings, setActiveBookings] = useState(0);

  // Refresh bookings when returning to Dashboard
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const bookings = await getCompanyBookings();

        const active = bookings.filter(
          (booking) =>
            booking.status === "NEW-REQUEST" ||
            booking.status === "IN-PROGRESS"
        );

        setActiveBookings(active.length);
      } catch (error) {
        console.error("Failed to load active bookings:", error);
      }
    };

    if (company && activePage === "Dashboard") {
      fetchBookings();
    }
  }, [activePage, company]);
  // Load company profile once.
  useEffect(() => {
    let active = true;

    const fetchCompany = async () => {
      try {
        const companyData = await getMyCompany();
        if (active) setCompany(companyData);
      } catch (err) {
        if (!active) return;

        if (err.status === 404) {
          await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
          }).catch(() => {});
          if (active) navigate("/AuthPage/Welcome", { replace: true });
          return;
        }

        setError(err.message || "Failed to load company profile.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchCompany();
    return () => { active = false; };
  }, [navigate]);

  // Refresh statistics whenever the Dashboard becomes active.
  useEffect(() => {
    if (!company || activePage !== "Dashboard") return;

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
  }, [activePage, company]);

  const handleNavigate = (page) => {
    if (page !== "Bookings") setBookingCreated(false);
    if (page !== "Messages") setChatWorkerId(null);
    // Refresh dashboard data when navigating to Dashboard (including logo click)
    if (page === "Dashboard") {
      setActivePage("Dashboard");
      // Force refresh of dashboard stats
      setDashboardStats(null);
    } else {
      setActivePage(page);
    }
  };

  const handleMessageWorker = (workerId) => {
    setBookingDraft(null);
    setChatWorkerId(workerId);
    setActivePage("Messages");
  };

  if (loading) {
    return <div className="p-6">Loading company dashboard...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-50">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        company={company}
      />

      <main className="min-w-0 flex-1 overflow-y-auto px-4 pb-[calc(4.5rem+env(safe-area-inset-bottom))] pt-18 md:p-6">

        {activePage === "Dashboard" && (
          <>
            <DashboardHeader company={company} onNewBooking={() => setBookingDraft({})} />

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

            <StatsSection stats={dashboardStats ?? {}}
                          activeBookings={activeBookings ?? 0} />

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
              key={selectedProjectId}
              projectId={selectedProjectId}
              onBack={() => setSelectedProjectId(null)}
              onBookWorkers={() => setBookingDraft({ projectId: selectedProjectId })}
            />
          ) : (
            <ProjectsPage
              onOpenProject={(projectId) =>
                setSelectedProjectId(projectId)
              }
              onBookWorkers={(project) => setBookingDraft({ projectId: project.id })}
            />
          )
        )}

        {activePage === "Workers" && (
          <WorkersPage
            onBookWorker={(workerId) => setBookingDraft({ workerId })}
            onMessageWorker={handleMessageWorker}
          />
        )}
        {activePage === "Bookings" && <BookingsPage bookingCreated={bookingCreated} />}
        {activePage === "Messages" && <MessagesPage initialWorkerId={chatWorkerId} />}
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
          "Analytics",
          "Messages",
          "Settings"
        ].includes(activePage) && (
          <h1 className="text-2xl font-bold text-slate-900">
            {activePage}
          </h1>
        )}
      </main>
      {bookingDraft && (
        <BookingCalendar
          initialProjectId={bookingDraft.projectId}
          initialWorkerId={bookingDraft.workerId}
          onClose={() => setBookingDraft(null)}
          onCreated={() => {
            setBookingDraft(null);
            setBookingCreated(true);
            setActivePage("Bookings");
          }}
        />
      )}
    </div>
  );
}
