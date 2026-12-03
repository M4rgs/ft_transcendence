
import { useEffect, useMemo, useState } from "react";
import { Plus, X, Check, Star } from "lucide-react";
import ProjectCard from "../componentsDashboard/ProjectCard";

import {
  getMyProjects,
  createProject,
  getPlatformWorkers,
  assignWorkerToProject,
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

const getWorkerInitials = (name) =>
  name
    ?.split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "W";

export default function ProjectsPage({ onOpenProject }) {
  const [projects, setProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Worker assignment state
  const [selectedProject, setSelectedProject] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [workersLoading, setWorkersLoading] = useState(false);
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [assigningWorker, setAssigningWorker] = useState(false);
  const [assignmentError, setAssignmentError] = useState("");
  const [assignmentSuccess, setAssignmentSuccess] = useState("");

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

  // Open worker selection for a specific project.
  const openAddWorkers = async (project) => {
    setSelectedProject(project);
    setSelectedWorkerId("");
    setAssignmentError("");
    setAssignmentSuccess("");
    setWorkers([]);
    setWorkersLoading(true);

    try {
      const firstPage = await getPlatformWorkers(0, 100);

      if (!Array.isArray(firstPage.content)) {
        throw new Error("Unexpected workers response.");
      }

      const allWorkers = [...firstPage.content];

      for (
        let page = 1;
        page < (firstPage.totalPages ?? 1);
        page += 1
      ) {
        const nextPage = await getPlatformWorkers(page, 100);
        allWorkers.push(...(nextPage.content ?? []));
      }

      const formattedWorkers = allWorkers.map((worker) => ({
        id: worker.id,
        name: `${worker.firstName ?? ""} ${worker.lastName ?? ""}`.trim(),
        profession: worker.profession,
        rating: worker.rating,
        completedJobs: worker.completedJobs,
        available: worker.avaiable === true,
        avatar: worker.avatar,
      }));

      setWorkers(formattedWorkers);
    } catch (err) {
      setAssignmentError(err.message || "Unable to load workers.");
    } finally {
      setWorkersLoading(false);
    }
  };

  const closeAddWorkers = () => {
    if (assigningWorker) return;

    setSelectedProject(null);
    setSelectedWorkerId("");
    setAssignmentError("");
  };

  // Assign selected worker directly to selected project.
  const handleAssignWorker = async (event) => {
    event.preventDefault();

    if (!selectedProject || !selectedWorkerId) return;

    const worker = workers.find(
      (item) => String(item.id) === String(selectedWorkerId)
    );

    try {
      setAssigningWorker(true);
      setAssignmentError("");
      setAssignmentSuccess("");

      await assignWorkerToProject(
        selectedProject.id,
        Number(selectedWorkerId)
      );

      await fetchProjects();

      setAssignmentSuccess(
        `${worker?.name || "Worker"} was added to ${selectedProject.name}.`
      );

      setSelectedProject(null);
      setSelectedWorkerId("");
    } catch (err) {
      setAssignmentError(err.message || "Unable to assign worker.");
    } finally {
      setAssigningWorker(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and track your company projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setError("");
            setSuccess("");
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
        >
          <Plus size={17} />
          New Project
        </button>
      </div>

      {/* Create project form */}
      {showForm && (
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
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
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close form"
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleCreateProject} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label
                  htmlFor="location"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label
                  htmlFor="category"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Category *
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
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
                <label
                  htmlFor="budget"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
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
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-1 block text-sm font-medium text-slate-700"
              >
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your project..."
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-violet-500"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Creating..." : "Create Project"}
              </button>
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

      {/* Assignment success */}
      {assignmentSuccess && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
        >
          {assignmentSuccess}
        </p>
      )}

      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search by project name or location..."
          className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500"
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
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={() => onOpenProject?.(project.id)}
              onAddWorkers={openAddWorkers}
            />
          ))}
        </div>
      )}

      {/* Add worker modal */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={closeAddWorkers}
        >
          <form
            onSubmit={handleAssignWorker}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Add Worker
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Select a worker for {selectedProject.name}.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddWorkers}
                disabled={assigningWorker}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {workersLoading ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Loading verified workers...
              </p>
            ) : workers.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No verified workers available.
              </p>
            ) : (
              <div className="mt-5 max-h-72 space-y-2 overflow-y-auto">
                {workers.map((worker) => (
                  <label
                    key={worker.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                      String(selectedWorkerId) === String(worker.id)
                        ? "border-violet-500 bg-violet-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="worker"
                      value={worker.id}
                      checked={
                        String(selectedWorkerId) === String(worker.id)
                      }
                      onChange={(event) =>
                        setSelectedWorkerId(event.target.value)
                      }
                      className="accent-violet-600"
                    />

                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
                      {worker.avatar ? (
                        <img
                          src={worker.avatar}
                          alt={worker.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getWorkerInitials(worker.name)
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900">
                        {worker.name || "Unnamed worker"}
                        <Check
                          size={13}
                          className="ml-1 inline text-teal-600"
                        />
                      </p>

                      <p className="text-xs text-slate-500">
                        {worker.profession || "Profession not specified"}
                        {" · "}
                        <Star
                          size={11}
                          className="inline text-amber-500"
                        />
                        {" "}
                        {worker.rating ?? 0}
                      </p>

                      <p className="text-xs text-slate-400">
                        {worker.completedJobs ?? 0} jobs completed
                        {" · "}
                        {worker.available ? "Available" : "Unavailable"}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}

            {assignmentError && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
              >
                {assignmentError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={closeAddWorkers}
                disabled={assigningWorker}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  workersLoading ||
                  assigningWorker ||
                  !selectedWorkerId
                }
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {assigningWorker ? "Adding..." : "Add to Project"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
