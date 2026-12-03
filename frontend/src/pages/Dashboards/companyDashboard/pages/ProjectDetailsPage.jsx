import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Save,
  X,
  MapPin,
  CalendarDays,
  Wallet,
  FolderKanban,
  Users,
} from "lucide-react";

import {
  getProjectById,
  updateProject,
  MAX_PROJECT_DESCRIPTION_LENGTH,
  MAX_PROJECT_BUDGET,
  MAX_PROJECT_BUDGET_MESSAGE,
  deleteProject,
  getProjectWorkers,
  removeWorkerFromProject,
  getProjectExpenses,
  getProjectExpenseTotal,
  createProjectExpense,
  updateProjectExpense,
  deleteProjectExpense,
} from "../services/companyService";

const backButtonClass = "inline-flex w-fit items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600";

const statusLabels = {
  PLANNING: "Planning",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};

const statusStyles = {
  PLANNING: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatMoney = (value) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return `${amount.toLocaleString("en-US")} MAD`;
};

const getStatusFromProgress = (progress) => {
  const value = Number(progress);

  if (value === 0) return "PLANNING";
  if (value === 100) return "COMPLETED";

  return "IN_PROGRESS";
};

export default function ProjectDetailsPage({ projectId, onBack }) {
  const [project, setProject] = useState(null);
  const [formData, setFormData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [assignedWorkers, setAssignedWorkers] = useState([]);
  const [workersLoading, setWorkersLoading] = useState(false);
  const [workersError, setWorkersError] = useState("");
  const [removingWorkerId, setRemovingWorkerId] = useState(null);

  const [expenses, setExpenses] = useState([]);
  const [expenseTotal, setExpenseTotal] = useState(0);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expenseError, setExpenseError] = useState("");
  const [expenseSaving, setExpenseSaving] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [expenseForm, setExpenseForm] = useState({
    description: "", amount: "", expenseDate: new Date().toISOString().slice(0, 10),
  });

  // -----------------------------------------
  // Load project
  // -----------------------------------------

  const fetchProject = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjectById(projectId);

      setProject(data);

      setFormData({
        name: data.name ?? "",
        location: data.location ?? "",
        category: data.category ?? "",
        description: data.description ?? "",
        status: data.status ?? "PLANNING",
        budget: data.budget ?? 0,
        progress: data.progress ?? 0,
      });
    } catch (err) {
      setError(err.message || "Failed to load project.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [projectId]);

  // -----------------------------------------
  // Load assigned workers
  // -----------------------------------------

  const fetchAssignedWorkers = async () => {
    try {
      setWorkersLoading(true);
      setWorkersError("");

      const assignments = await getProjectWorkers(projectId);

      setAssignedWorkers(assignments);
    } catch (err) {
      setWorkersError(err.message || "Failed to load assigned workers.");
    } finally {
      setWorkersLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedWorkers();
  }, [projectId]);

  // -----------------------------------------
  // Remove assigned worker
  // -----------------------------------------

  const handleRemoveWorker = async (workerId) => {
    if (!window.confirm("Remove this worker from the project?")) {
      return;
    }

    try {
      setRemovingWorkerId(workerId);
      setWorkersError("");

      await removeWorkerFromProject(projectId, workerId);

      setAssignedWorkers((current) =>
        current.filter((worker) => worker.workerId !== workerId)
      );
    } catch (err) {
      setWorkersError(err.message || "Unable to remove worker.");
    } finally {
      setRemovingWorkerId(null);
    }
  };

  // -----------------------------------------
  // Edit project
  // -----------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const fetchExpenses = async () => {
    try {
      setExpensesLoading(true);
      setExpenseError("");
      const [items, total] = await Promise.all([
        getProjectExpenses(projectId),
        getProjectExpenseTotal(projectId),
      ]);
      setExpenses(Array.isArray(items) ? items : []);
      setExpenseTotal(Number(total) || 0);
    } catch (err) {
      setExpenseError(err.message || "Failed to load project expenses.");
    } finally {
      setExpensesLoading(false);
    }
  };

  const resetExpenseForm = () => {
    setEditingExpenseId(null);
    setExpenseForm({ description: "", amount: "", expenseDate: new Date().toISOString().slice(0, 10) });
  };

  const handleExpenseSubmit = async (event) => {
  event?.preventDefault();

  try {
    setExpenseSaving(true);
    setExpenseError("");
    setSuccess("");

    const payload = {
        description: expenseForm.description.trim(),
        amount: Number(expenseForm.amount),
        expenseDate: expenseForm.expenseDate,
      };

      if (!payload.description) {
        throw new Error("Expense description is required.");
      }

      if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
        throw new Error("Amount must be greater than zero.");
      }

      if (!payload.expenseDate) {
        throw new Error("Expense date is required.");
      }

      const wasEditing = editingExpenseId !== null;

      if (wasEditing) {
        await updateProjectExpense(editingExpenseId, payload);
      } else {
        await createProjectExpense(projectId, payload);
      }

      resetExpenseForm();
      await fetchExpenses();

      setSuccess(
        wasEditing
          ? "Expense updated successfully."
          : "Expense added successfully."
      );
    } catch (err) {
      setExpenseError(err.message || "Unable to save expense.");
    } finally {
      setExpenseSaving(false);
    }
  };

  const handleEditExpense = (expense) => {
    setEditingExpenseId(expense.id);
    setExpenseForm({
      description: expense.description || "",
      amount: String(expense.amount ?? ""),
      expenseDate: expense.expenseDate || "",
    });
  };

  const handleDeleteExpense = async (expenseId) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      setExpenseError("");
      await deleteProjectExpense(expenseId);
      if (editingExpenseId === expenseId) resetExpenseForm();
      await fetchExpenses();
      setSuccess("Expense deleted successfully.");
    } catch (err) {
      setExpenseError(err.message || "Unable to delete expense.");
    }
  };

  const handleEdit = () => {
    setSuccess("");
    setError("");

    setFormData({
      name: project.name ?? "",
      location: project.location ?? "",
      category: project.category ?? "",
      description: project.description ?? "",
      status: project.status ?? "PLANNING",
      budget: project.budget ?? 0,
      progress: project.progress ?? 0,
    });

    setIsEditing(true);
    fetchExpenses();
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setError("");

    setFormData({
      name: project.name ?? "",
      location: project.location ?? "",
      category: project.category ?? "",
      description: project.description ?? "",
      status: project.status ?? "PLANNING",
      budget: project.budget ?? 0,
      progress: project.progress ?? 0,
    });
  };

  const handleSave = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const projectData = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        category: formData.category.trim(),
        description: formData.description.trim(),
        status: getStatusFromProgress(formData.progress),
        budget: Number(formData.budget),
        progress: Number(formData.progress),
      };

      if (!projectData.name || !projectData.category) {
        throw new Error("Project name and category are required.");
      }

      if (
        !Number.isFinite(projectData.budget) ||
        projectData.budget < 0
      ) {
        throw new Error("Budget must be a valid non-negative number.");
      }

      if (projectData.budget > MAX_PROJECT_BUDGET) {
        throw new Error(MAX_PROJECT_BUDGET_MESSAGE);
      }

      if (projectData.description.length > MAX_PROJECT_DESCRIPTION_LENGTH) {
        throw new Error(`Description cannot exceed ${MAX_PROJECT_DESCRIPTION_LENGTH} characters.`);
      }

      if (
        !Number.isInteger(projectData.progress) ||
        projectData.progress < 0 ||
        projectData.progress > 100
      ) {
        throw new Error(
          "Progress must be a whole number between 0 and 100."
        );
      }

      const updatedProject = await updateProject(projectId, projectData);

      setProject(updatedProject);

      setFormData({
        name: updatedProject.name ?? "",
        location: updatedProject.location ?? "",
        category: updatedProject.category ?? "",
        description: updatedProject.description ?? "",
        status: updatedProject.status ?? "PLANNING",
        budget: updatedProject.budget ?? 0,
        progress: updatedProject.progress ?? 0,
      });

      setIsEditing(false);
      setSuccess("Project updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update project.");
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------------------
  // Delete project
  // -----------------------------------------

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      await deleteProject(projectId);

      onBack();
    } catch (err) {
      setError(err.message || "Failed to delete project.");
      setDeleting(false);
    }
  };

  // -----------------------------------------
  // Loading and error states
  // -----------------------------------------

  if (loading) {
    return (
      <div className="p-6 text-slate-600">
        Loading project details...
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="p-6">
        <button
          type="button"
          onClick={onBack}
          className={`mb-4 ${backButtonClass}`}
        >
          <ArrowLeft size={18} />
          Back to Projects
        </button>

        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </p>
      </div>
    );
  }

  if (!project || !formData) return null;

  const status = project.status ?? "PLANNING";
  const progress = Number(project.progress) || 0;

  // -----------------------------------------
  // UI
  // -----------------------------------------

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="space-y-3">
        <button type="button" onClick={onBack} className={backButtonClass}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Projects
        </button>

        <CompanyPageHeader title="Project Details" subtitle="View and manage your project information." icon={FolderKanban}>
          {!isEditing && (
            <>
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                <Pencil size={15} aria-hidden="true" />
                Edit Project
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50"
              >
                <Trash2 size={15} aria-hidden="true" />
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </>
          )}
        </CompanyPageHeader>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {isEditing ? (
        /* Edit Form */
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">
              Edit Project
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Update the information below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Project Name *
              </label>

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                maxLength={100}
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Location
              </label>

              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Category *
              </label>

              <input
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Status *
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
              >
                <option value="PLANNING">Planning</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Budget (MAD) *
              </label>

              <input
                name="budget"
                type="number"
                min="0"
                step="0.01"
                value={formData.budget}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Progress (%)
              </label>

              <input
                name="progress"
                type="number"
                min="0"
                max="100"
                step="1"
                value={formData.progress}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="project-edit-description" className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <textarea
                id="project-edit-description"
                name="description"
                maxLength={MAX_PROJECT_DESCRIPTION_LENGTH}
                aria-describedby="project-edit-description-count"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full resize-y rounded-lg border border-slate-200 px-4 py-3 outline-none focus:border-violet-500"
              />
              <p id="project-edit-description-count" className="mt-1 text-right text-xs tabular-nums text-slate-500">
                {formData.description.length} / {MAX_PROJECT_DESCRIPTION_LENGTH} characters
              </p>
            </div>
          </div>

          {/* Project Expenses */}
          <section className="mt-8 border-t border-slate-100 pt-6">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Project Expenses
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Record and manage expenses for this project.
                </p>
              </div>

              <div className="rounded-xl bg-violet-50 px-4 py-3">
                <p className="text-xs text-violet-600">Total spent</p>
                <p className="text-lg font-bold text-violet-700">
                  {formatMoney(expenseTotal)}
                </p>
              </div>
            </div>

            {expenseError && (
              <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {expenseError}
              </p>
            )}

            {/* Expense inputs — div, NOT a nested form */}
            <div className="mb-5 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 md:grid-cols-4">
              <input
                value={expenseForm.description}
                onChange={(e) =>
                  setExpenseForm((v) => ({ ...v, description: e.target.value }))
                }
                placeholder="Expense description"
                maxLength={255}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500 md:col-span-2"
              />

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={expenseForm.amount}
                onChange={(e) =>
                  setExpenseForm((v) => ({ ...v, amount: e.target.value }))
                }
                placeholder="Amount (MAD)"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />

              <input
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                value={expenseForm.expenseDate}
                onChange={(e) =>
                  setExpenseForm((v) => ({ ...v, expenseDate: e.target.value }))
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />

              <div className="flex gap-2 md:col-span-4 md:justify-end">
                {editingExpenseId !== null && (
                  <button
                    type="button"
                    onClick={resetExpenseForm}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600"
                  >
                    Cancel edit
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleExpenseSubmit()}
                  disabled={expenseSaving}
                  className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50"
                >
                  {expenseSaving
                    ? "Saving..."
                    : editingExpenseId !== null
                      ? "Update Expense"
                      : "+ Add Expense"}
                </button>
              </div>
            </div>
                  
            {expensesLoading ? (
              <p className="py-4 text-sm text-slate-500">
                Loading expenses...
              </p>
            ) : expenses.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                No expenses recorded for this project yet.
              </p>
            ) : (
              <div className="overflow-hidden rounded-xl border border-slate-200">
                {expenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 last:border-b-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {expense.description}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatDate(expense.expenseDate)}
                      </p>
                    </div>
                
                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <span className="text-sm font-bold text-slate-900">
                        {formatMoney(expense.amount)}
                      </span>
                
                      <button
                        type="button"
                        onClick={() => handleEditExpense(expense)}
                        className="text-sm font-medium text-violet-600 hover:text-violet-800"
                      >
                        Edit
                      </button>
                
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(expense.id)}
                        className="text-sm font-medium text-red-600 hover:text-red-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <X size={16} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      ) : (
        <>
          {/* Project Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      statusStyles[status] ?? statusStyles.PLANNING
                    }`}
                  >
                    {statusLabels[status] ?? status}
                  </span>

                  <span className="text-xs text-slate-400">
                    Project #{project.id}
                  </span>
                </div>

                <h2 className="text-2xl font-bold text-slate-900">
                  {project.name}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  {project.category}
                </p>
              </div>

              <div className="rounded-xl bg-violet-50 p-4">
                <FolderKanban className="text-violet-600" size={26} />
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 text-slate-400" size={18} />

                <div>
                  <p className="text-xs text-slate-400">Location</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {project.location || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Wallet className="mt-1 text-slate-400" size={18} />

                <div>
                  <p className="text-xs text-slate-400">Budget</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatMoney(project.budget)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarDays className="mt-1 text-slate-400" size={18} />

                <div>
                  <p className="text-xs text-slate-400">Created</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(project.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Progress */}
            <div className="mt-8">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">
                  Project Progress
                </h3>

                <span className="text-sm font-semibold text-violet-600">
                  {progress}%
                </span>
              </div>

              <p className="mb-3 text-sm text-slate-500">
                Project status:{" "}
                <span className="font-semibold text-violet-600">
                  {statusLabels[status] ?? status}
                </span>
              </p>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-600 transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, progress))}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Assigned Workers */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Assigned Workers
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Workers assigned to this project
                </p>
              </div>

              <div className="flex items-center gap-2 text-sm font-semibold text-violet-700">
                <Users size={17} />
                {assignedWorkers.length}
              </div>
            </div>

            {workersLoading ? (
              <p className="py-5 text-sm text-slate-500">
                Loading assigned workers...
              </p>
            ) : workersError ? (
              <p role="alert" className="py-3 text-sm text-red-600">
                {workersError}
              </p>
            ) : assignedWorkers.length === 0 ? (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
                No workers assigned to this project yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {assignedWorkers.map((worker) => {
                  const workerId = worker.workerId;

                  return (
                    <div
                      key={workerId}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
                          {`${worker.firstName?.[0] ?? "W"}${
                            worker.lastName?.[0] ?? ""
                          }`.toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {worker.firstName ?? "Worker"}{" "}
                            {worker.lastName ?? `#${workerId}`}
                          </p>

                          <p className="text-xs text-slate-500">
                            {worker.profession || "Worker"} ·{" "}
                            {worker.rating ?? "—"} ★ ·{" "}
                            {worker.completedJobs ?? 0} jobs
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveWorker(workerId)}
                        disabled={removingWorkerId === workerId}
                        className="shrink-0 text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-50"
                      >
                        {removingWorkerId === workerId
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Description
            </h3>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {project.description || "No description provided."}
            </p>
          </div>

          <div className="text-xs text-slate-400">
            Last updated: {formatDate(project.updatedAt)}
          </div>
        </>
      )}
    </div>
  );
}