import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { useEffect, useMemo, useState } from "react";
import { FolderKanban, Plus, X } from "lucide-react";
import ProjectCard from "../componentsDashboard/ProjectCard";

import {
  getMyProjects,
  createProject,
  MAX_PROJECT_DESCRIPTION_LENGTH,
  MAX_PROJECT_BUDGET,
  MAX_PROJECT_BUDGET_MESSAGE,
  getProjectWorkers,
  getProjectExpenseTotal,
} from "../services/companyService";

const emptyForm = {
  name: "",
  location: "",
  category: "",
  budget: "",
  description: "",
};

const statusLabels = {
  IN_PROGRESS: "In Progress",
  PLANNING: "Planning",
  COMPLETED: "Completed",
};

const normalizeProject = (project) => ({
  ...project,
  status: statusLabels[project.status] ?? project.status,
  completion: Number(project.progress) || 0,
  budget: Number(project.budget) || 0,
  workers: 0,
  spent: 0,
});

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

export default function ProjectsPage({ onOpenProject, onBookWorkers }) {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch projects, assigned workers, and actual project expenses.
  const fetchProjects = async () => {
    try {
      setError("");

      const data = await getMyProjects();

      if (!Array.isArray(data)) {
        throw new Error("Unexpected projects response.");
      }

      const projectsWithDetails = await Promise.all(
        data.map(async (project) => {
          const [workersResult, spendingResult] =
            await Promise.allSettled([
              getProjectWorkers(project.id),
              getProjectExpenseTotal(project.id),
            ]);

          let assignedWorkers = [];
          let spent = 0;

          if (workersResult.status === "fulfilled") {
            assignedWorkers = Array.isArray(workersResult.value)
              ? workersResult.value
              : [];
          } else {
            console.error(
              `Failed to load workers for project ${project.id}:`,
              workersResult.reason
            );
          }

          if (spendingResult.status === "fulfilled") {
            spent = Number(spendingResult.value) || 0;
          } else {
            console.error(
              `Failed to load expenses for project ${project.id}:`,
              spendingResult.reason
            );
          }

          return {
            ...normalizeProject(project),
            workers: assignedWorkers.length,
            spent,
          };
        })
      );

      setProjects(projectsWithDetails);
    } catch (err) {
      console.error("Failed to load projects:", err);
      setError(err.message || "Failed to load projects.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Search and status filtering
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        project.name?.toLowerCase().includes(search) ||
        project.location?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchTerm, statusFilter]);

  // Create project form
  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const closeForm = () => {
    if (submitting) return;

    setShowForm(false);
    setFormData(emptyForm);
    setError("");
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = formData.name.trim();
    const location = formData.location.trim();
    const category = formData.category;
    const budget = Number(formData.budget);
    const description = formData.description.trim();

    if (!name || !location || !category || !formData.budget) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!Number.isFinite(budget) || budget < 0) {
      setError("Budget must be a valid non-negative number.");
      return;
    }

    if (budget > MAX_PROJECT_BUDGET) {
      setError(MAX_PROJECT_BUDGET_MESSAGE);
      return;
    }

    if (description.length > MAX_PROJECT_DESCRIPTION_LENGTH) {
      setError(`Description cannot exceed ${MAX_PROJECT_DESCRIPTION_LENGTH} characters.`);
      return;
    }

    const projectData = {
      name,
      location,
      category,
      description,
      status: "PLANNING",
      budget,
      progress: 0,
    };

    try {
      setSubmitting(true);

      await createProject(projectData);
      await fetchProjects();

      setFormData(emptyForm);
      setShowForm(false);
      setSuccess("Project created successfully.");
    } catch (err) {
      setError(err.message || "Failed to create project.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Page heading */}
      <CompanyPageHeader title="Projects" subtitle="Manage and track your company projects." icon={FolderKanban} className="mb-6">
        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
        >
          <Plus size={17} />
          <span>New Project</span>
        </button>
      </CompanyPageHeader>

      {/* Create project form */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 md:relative md:inset-auto md:z-auto md:bg-transparent md:p-0 md:flex-col md:items-stretch"
          onClick={closeForm}
        >
          <form
            onSubmit={handleCreateProject}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-5 shadow-xl md:shadow-none md:rounded-xl md:border md:border-slate-200"
          >
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4 md:border-0 md:pb-0">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Create New Project
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the information for your new project.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 md:hidden"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Project Name *
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleInputChange}
                    maxLength={100}
                    required
                    placeholder="e.g. Residential Building"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="location" className={labelClass}>
                    Location *
                  </label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    value={formData.location}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Casablanca"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="category" className={labelClass}>
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select category</option>
                    <option value="CONSTRUCTION">Construction</option>
                    <option value="PLUMBING">Plumbing</option>
                    <option value="ELECTRICITY">Electricity</option>
                    <option value="PAINTING">Painting</option>
                    <option value="RENOVATION">Renovation</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="budget" className={labelClass}>
                    Budget (MAD) *
                  </label>
                  <input
                    id="budget"
                    name="budget"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.budget}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. 300000"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="description" className={labelClass}>
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  maxLength={MAX_PROJECT_DESCRIPTION_LENGTH}
                  aria-describedby="project-description-count"
                  rows={3}
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Describe your project..."
                  className={`${inputClass} resize-y`}
                />
                <p id="project-description-count" className="mt-1 text-right text-xs tabular-nums text-slate-500">
                  {formData.description.length} / {MAX_PROJECT_DESCRIPTION_LENGTH} characters
                </p>
              </div>

              {error && (
                <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50 w-full sm:w-auto"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-violet-600 px-4 py-3 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 w-full sm:w-auto"
                >
                  {submitting ? "Creating..." : "Create Project"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Success message */}
      {success && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {success}
        </p>
      )}

      {/* Search and filter */}
      <div className="flex flex-col gap-3">
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by project name or location..."
          className={inputClass}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className={inputClass}
        >
          <option value="All">All statuses</option>
          <option value="Planning">Planning</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {/* Project count */}
      <p className="text-sm text-slate-500">
        Showing {filteredProjects.length} of {projects.length} projects
      </p>

      {/* Loading */}
      {loading && (
        <p className="py-10 text-center text-sm text-slate-500">
          Loading projects...
        </p>
      )}

      {/* Fetch error */}
      {!loading && error && !showForm && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            type="button"
            onClick={fetchProjects}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && filteredProjects.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
          <h3 className="font-semibold text-slate-800">
            No projects found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {projects.length === 0
              ? "Create your first project to get started."
              : "Try changing your search or status filter."}
          </p>
        </div>
      )}

      {/* Project cards */}
      {!loading && filteredProjects.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:gap-5">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={() => onOpenProject?.(project.id)}
              onBookWorkers={onBookWorkers}
            />
          ))}
        </div>
      )}
    </div>
  );
}