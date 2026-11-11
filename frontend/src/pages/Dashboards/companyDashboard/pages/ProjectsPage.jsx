
import { useState } from "react";
import { Bell, Plus } from "lucide-react";
import ProjectCard from "../componentsDashboard/ProjectCard";

const initialProjects = [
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

const emptyForm = {
  name: "",
  location: "",
  budget: "",
  startDate: "",
  description: "",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState(initialProjects);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");

  const filteredProjects = projects.filter((project) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      project.name.toLowerCase().includes(search) ||
      project.location.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function handleCreateProject(event) {
    event.preventDefault();

    const name = formData.name.trim();
    const location = formData.location.trim();
    const budget = Number(formData.budget);

    if (!name || !location || formData.budget === "") {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(budget) || budget <= 0) {
      setError("Budget must be a number greater than zero.");
      return;
    }

    const newProject = {
      id: crypto.randomUUID(),
      name,
      location,
      status: "Planning",
      completion: 0,
      workers: 0,
      jobs: 0,
      budget,
      spent: 0,
      startDate: formData.startDate,
      description: formData.description.trim(),
    };

    setProjects((previous) => [newProject, ...previous]);
    setSearchTerm("");
    setStatusFilter("All");
    setFormData(emptyForm);
    setError("");
    setShowForm(false);
  }

  function handleCancel() {
    setShowForm(false);
    setFormData(emptyForm);
    setError("");
  }

  return (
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

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="relative rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
          >
            <Bell size={19} />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-600" />
          </button>

          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700"
          >
            <Plus size={17} color={"#fff"}/>
            <span className="text-[#fff]">
              New Project
            </span>
          </button>
        </div>
      </div>

      {/* Create project form */}
      {showForm && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Create New Project
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the details of your new project.
            </p>
          </div>

          <form onSubmit={handleCreateProject}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Project name */}
              <div>
                <label
                  htmlFor="project-name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Project Name *
                </label>
                <input
                  id="project-name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Residential Building"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Location */}
              <div>
                <label
                  htmlFor="project-location"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Location *
                </label>
                <input
                  id="project-location"
                  name="location"
                  type="text"
                  required
                  maxLength={150}
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Casablanca"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Budget */}
              <div>
                <label
                  htmlFor="project-budget"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Budget (DH) *
                </label>
                <input
                  id="project-budget"
                  name="budget"
                  type="number"
                  required
                  min="0.01"
                  step="0.01"
                  value={formData.budget}
                  onChange={handleChange}
                  placeholder="e.g. 250000"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Start date */}
              <div>
                <label
                  htmlFor="project-start-date"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Start Date
                </label>
                <input
                  id="project-start-date"
                  name="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>

              {/* Description */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="project-description"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="project-description"
                  name="description"
                  rows={3}
                  maxLength={1000}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the project (optional)"
                  className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                />
              </div>
            </div>

            {/* Validation error */}
            {error && (
              <p role="alert" className="mt-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Form actions */}
            <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
              >
                Create Project
              </button>
            </div>
          </form>
        </div>
      )}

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
        Showing {filteredProjects.length} of {projects.length} projects
      </p>

      {/* Project cards */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id ?? project.name}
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
  );
}
