
import { useState } from "react";

import Sidebar from "../companyDashboard/componentsDashboard/Sidebar";
import DashboardHeader from "../companyDashboard/componentsDashboard/DashboardHeader";
import StatsSection from "../companyDashboard/componentsDashboard/StatsSection";
import SpendingChart from "../companyDashboard/componentsDashboard/SpendingChart";
import ProjectsProgress from "../companyDashboard/componentsDashboard/ProjectsProgress";
import TopWorkers from "../companyDashboard/componentsDashboard/TopWorkers";
import ProjectCard from "../companyDashboard/componentsDashboard/ProjectCard";

const projectdata = [
  {
    name: "Residential Building",
    location: "Casablanca",
    status: "In Progress",
    completion: 65,
    workers: 12,
    jobs: 8,
    budget: 500000,
    spent: 250000,
  },
  {
    name: "Stasist Building",
    location: "Maarif",
    status: "In Progress",
    completion: 55,
    workers: 18,
    jobs: 5,
    budget: 300000,
    spent: 280000,
  },
  {
    name: "Office Renovation",
    location: "Rabat",
    status: "Planning",
    completion: 10,
    workers: 4,
    jobs: 3,
    budget: 200000,
    spent: 15000,
  },
  {
    name: "Commercial Complex",
    location: "Marrakech",
    status: "Completed",
    completion: 100,
    workers: 25,
    jobs: 12,
    budget: 800000,
    spent: 760000,
  },
];

export default function CompanyDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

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
        {activePage === "Projects" && (
          <div>
            {/* Page header */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  Projects
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage your active and upcoming projects.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  alert("The New Project form will be implemented next.")
                }
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
              >
                + New Project
              </button>
            </div>

            {/* Search and status filter */}
            <div className="mb-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                placeholder="Search by project name or location..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-violet-500 sm:flex-1"
              />

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500"
              >
                <option value="All">All statuses</option>
                <option value="In Progress">In Progress</option>
                <option value="Planning">Planning</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

            {/* Results count */}
            <p className="mb-4 text-sm text-slate-500">
              Showing {filteredProjects.length} of {projectdata.length} projects
            </p>

            {/* Project cards */}
            {filteredProjects.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.name}
                    project={project}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <h2 className="font-semibold text-slate-700">
                  No projects found
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Try another search term or choose a different status.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("All");
                  }}
                  className="mt-4 text-sm font-medium text-violet-600 hover:text-violet-700"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        )}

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
