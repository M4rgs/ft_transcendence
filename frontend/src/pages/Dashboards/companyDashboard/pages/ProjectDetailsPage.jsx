import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import ProjectFormDialog from "../componentsDashboard/ProjectFormDialog";
import { budgetSpentPercentage } from "../projectBudget";
import BudgetBalance from "../componentsDashboard/BudgetBalance";
import { useEffect, useState } from "react";
import {
  Archive,
  ArrowLeft,
  Pencil,
  Plus,
  Trash2,
  Save,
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
  archiveProject,
  canBookProject,
  getBookedWorkersByProject,
  getProjectExpenses,
  createProjectExpense,
  updateProjectExpense,
  deleteProjectExpense,
} from "../services/companyService";

const backButtonClass = "inline-flex w-fit items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600";

const projectInputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50";
const projectLabelClass = "mb-1.5 block text-sm font-semibold text-slate-700";

const deleteButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-3 py-2 text-sm font-semibold !text-white hover:bg-red-800 disabled:opacity-45";

const statusLabels = {
  PLANNING: "Planning",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
};

const statusStyles = {
  PLANNING: "bg-slate-100 text-slate-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  COMPLETED: "bg-green-100 text-green-700",
  ARCHIVED: "bg-slate-100 text-slate-700",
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

export default function ProjectDetailsPage({ projectId, onBack, onBookWorkers }) {
  const [project, setProject] = useState(null);
  const [formData, setFormData] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [showArchivedExpenses, setShowArchivedExpenses] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [bookedWorkers, setBookedWorkers] = useState([]);
  const [workersLoading, setWorkersLoading] = useState(true);
  const [workersError, setWorkersError] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [expensesLoading, setExpensesLoading] = useState(false);
  const [expenseError, setExpenseError] = useState("");
  const [expenseMessage, setExpenseMessage] = useState("");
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

  useEffect(() => {
    let active = true;
    getBookedWorkersByProject()
      .then((workersByProject) => {
        if (active) setBookedWorkers([...workersByProject.get(String(projectId))?.values() ?? []]);
      })
      .catch((cause) => {
        if (active) setWorkersError(cause.message || "Failed to load booked workers.");
      })
      .finally(() => { if (active) setWorkersLoading(false); });
    return () => { active = false; };
  }, [projectId]);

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
      const [items, latestProject] = await Promise.all([
        getProjectExpenses(projectId),
        getProjectById(projectId),
      ]);
      setExpenses(Array.isArray(items) ? items : []);
      setProject((current) => ({
        ...current,
        status: latestProject.status,
        spent: latestProject.spent,
        bookingSpent: latestProject.bookingSpent,
        remainingBudget: latestProject.remainingBudget,
      }));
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

  const handleExpenseSubmit = async () => {
    if (expenseSaving || expensesLoading) return;

    try {
      setExpenseSaving(true);
      setExpenseError("");
      setExpenseMessage("");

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

      if (payload.amount >= 10_000_000_000 || Number(payload.amount.toFixed(2)) !== payload.amount) {
        throw new Error("Amount must have at most 10 integer digits and 2 decimal places.");
      }

      if (!payload.expenseDate) {
        throw new Error("Expense date is required.");
      }

      if (payload.expenseDate > new Date().toISOString().slice(0, 10)) {
        throw new Error("Expense date cannot be in the future.");
      }

      const wasEditing = editingExpenseId !== null;
      if (wasEditing) {
        await updateProjectExpense(editingExpenseId, payload);
      } else {
        await createProjectExpense(projectId, payload);
      }

      resetExpenseForm();
      await fetchExpenses();

      setExpenseMessage(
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
    setExpenseError("");
    setExpenseMessage("");
    setEditingExpenseId(expense.id);
    setExpenseForm({
      description: expense.description || "",
      amount: String(expense.amount ?? ""),
      expenseDate: expense.expenseDate || "",
    });
  };

  const handleDeleteExpense = async (expenseId) => {
    if (expenseSaving || expensesLoading) return;
    if (!window.confirm("Delete this expense?")) return;
    try {
      setExpenseSaving(true);
      setExpenseError("");
      setExpenseMessage("");
      await deleteProjectExpense(expenseId);
      if (editingExpenseId === expenseId) resetExpenseForm();
      await fetchExpenses();
      setExpenseMessage("Expense deleted successfully.");
    } catch (err) {
      setExpenseError(err.message || "Unable to delete expense.");
    } finally {
      setExpenseSaving(false);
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
    setExpenseMessage("");
    fetchExpenses();
  };

  const handleCancelEdit = () => {
    if (saving) return;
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
    if (saving) return;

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
  // Archive project
  // -----------------------------------------

  const handleArchive = async () => {
    const confirmed = window.confirm(
      "Archive this project? Expenses and booking history will be kept. Existing bookings can still be completed or cancelled."
    );

    if (!confirmed) return;

    try {
      setArchiving(true);
      setError("");

      await archiveProject(projectId);
      onBack?.();
    } catch (err) {
      setError(err.message || "Failed to archive project.");
    } finally {
      setArchiving(false);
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

  const archived = Boolean(project.archivedAt);
  const status = archived ? "ARCHIVED" : project.status ?? "PLANNING";
  const spendingPercentage = budgetSpentPercentage(project);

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
          {canBookProject(project) && (
            <button
              type="button"
              onClick={onBookWorkers}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold !text-violet-800 hover:bg-violet-100"
            >
              <CalendarDays size={15} aria-hidden="true" />
              Book Workers
            </button>
          )}
          {!archived && (
            <>
              <button type="button" onClick={handleEdit} disabled={archiving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-violet-700 disabled:opacity-45">
                <Pencil size={15} aria-hidden="true" />
                Edit Project
              </button>
              <button type="button" onClick={handleArchive} disabled={archiving} className={`${deleteButtonClass} px-4 py-2.5`}>
                <Archive size={15} aria-hidden="true" />
                {archiving ? "Archiving…" : "Archive Project"}
              </button>
            </>
          )}
        </CompanyPageHeader>
      </div>

      {error && !isEditing && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {isEditing && (
        <ProjectFormDialog
          title="Edit Project"
          subtitle={project.name}
          error={error}
          saving={saving}
          onClose={handleCancelEdit}
          onSubmit={handleSave}
          submitLabel="Save Changes"
          pendingLabel="Saving…"
          submitIcon={Save}
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="project-edit-name" className={projectLabelClass}>
                Project name *
              </label>

              <input
                id="project-edit-name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                maxLength={100}
                className={projectInputClass}
              />
            </div>

            <div>
              <label htmlFor="project-edit-location" className={projectLabelClass}>
                Location
              </label>

              <input
                id="project-edit-location"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className={projectInputClass}
              />
            </div>

            <div>
              <label htmlFor="project-edit-category" className={projectLabelClass}>
                Category *
              </label>

              <input
                id="project-edit-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className={projectInputClass}
              />
            </div>

            <div>
              <label htmlFor="project-edit-status" className={projectLabelClass}>
                Status *
              </label>

              <select
                id="project-edit-status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className={projectInputClass}
              >
                <option value="PLANNING">Planning</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>

            <div>
              <label htmlFor="project-edit-budget" className={projectLabelClass}>
                Original budget (MAD)
              </label>

              <input
                id="project-edit-budget"
                name="budget"
                type="number"
                min="0"
                max={MAX_PROJECT_BUDGET}
                step="0.01"
                value={formData.budget}
                readOnly
                className={projectInputClass}
              />
            </div>

            <div>
              <label htmlFor="project-edit-progress" className={projectLabelClass}>
                Work progress (%) *
              </label>

              <input
                id="project-edit-progress"
                name="progress"
                type="number"
                min="0"
                max="100"
                step="1"
                value={formData.progress}
                onChange={handleChange}
                required
                className={projectInputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="project-edit-description" className={projectLabelClass}>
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
                className={`${projectInputClass} resize-y`}
              />
              <p id="project-edit-description-count" className="mt-1 text-right text-xs tabular-nums text-slate-500">
                {formData.description.length} / {MAX_PROJECT_DESCRIPTION_LENGTH} characters
              </p>
            </div>
          </div>

          <section aria-labelledby="project-expenses-title" className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-violet-100 p-2.5 text-violet-700">
                  <Wallet size={18} aria-hidden="true" />
                </span>
                <h3 id="project-expenses-title" className="text-base font-bold text-slate-900">Project Expenses</h3>
              </div>
              <dl className="flex flex-wrap gap-4 rounded-xl bg-violet-50 px-3 py-2 text-violet-800">
                <div>
                  <dt className="text-xs font-medium">Total spent</dt>
                  <dd className="text-sm font-bold tabular-nums">{formatMoney(project.spent)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium">Completed bookings</dt>
                  <dd className="text-sm font-bold tabular-nums">{formatMoney(project.bookingSpent ?? 0)}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-xs font-medium">Budget balance</dt>
                  <dd><BudgetBalance value={project.remainingBudget} /></dd>
                </div>
              </dl>
            </div>

            <div className="space-y-4 p-4 sm:p-5">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                <h4 className="mb-3 text-sm font-semibold text-slate-900">
                  {editingExpenseId === null ? "Add an expense" : "Edit expense"}
                </h4>
                <fieldset disabled={expenseSaving || expensesLoading} className="grid gap-3 sm:grid-cols-2">
                  <label className="min-w-0 sm:col-span-2">
                    <span className={projectLabelClass}>Description</span>
                    <input
                      value={expenseForm.description}
                      onChange={(event) => setExpenseForm((current) => ({ ...current, description: event.target.value }))}
                      placeholder="e.g. Site materials"
                      maxLength={255}
                      className={projectInputClass}
                    />
                  </label>
                  <label className="min-w-0">
                    <span className={projectLabelClass}>Amount (MAD)</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      step="0.01"
                      value={expenseForm.amount}
                      onChange={(event) => setExpenseForm((current) => ({ ...current, amount: event.target.value }))}
                      placeholder="0.00"
                      className={projectInputClass}
                    />
                  </label>
                  <label className="min-w-0">
                    <span className={projectLabelClass}>Expense date</span>
                    <input
                      type="date"
                      max={new Date().toISOString().slice(0, 10)}
                      value={expenseForm.expenseDate}
                      onChange={(event) => setExpenseForm((current) => ({ ...current, expenseDate: event.target.value }))}
                      className={projectInputClass}
                    />
                  </label>
                </fieldset>
                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  {editingExpenseId !== null && (
                    <button
                      type="button"
                      onClick={resetExpenseForm}
                      disabled={expenseSaving}
                      className={deleteButtonClass}
                    >
                      Cancel edit
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleExpenseSubmit}
                    disabled={expenseSaving || expensesLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-3 py-2 text-sm font-semibold !text-white hover:bg-violet-800 disabled:opacity-45"
                  >
                    {editingExpenseId === null ? <Plus size={15} aria-hidden="true" /> : <Save size={15} aria-hidden="true" />}
                    {expenseSaving ? "Saving…" : editingExpenseId === null ? "Add Expense" : "Update Expense"}
                  </button>
                </div>
              </div>

              {expenseError && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{expenseError}</p>}
              {expenseMessage && <p role="status" className="rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">{expenseMessage}</p>}

              {expensesLoading ? (
                <p role="status" className="py-2 text-sm text-slate-500">Loading expenses…</p>
              ) : expenses.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-500">
                  No expenses recorded for this project yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
                  {expenses.map((expense) => (
                    <li
                      key={expense.id}
                      className={`flex flex-wrap items-center justify-between gap-3 p-3 ${editingExpenseId === expense.id ? "bg-violet-50/60" : "bg-white"}`}
                    >
                      <div className="min-w-0 flex-1 basis-36">
                        <p className="break-words text-sm font-semibold text-slate-900">{expense.description}</p>
                        <p className="mt-1 text-xs text-slate-500">{formatDate(expense.expenseDate)}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="mr-1 text-sm font-bold tabular-nums text-slate-900">{formatMoney(expense.amount)}</span>
                        <button
                          type="button"
                          onClick={() => handleEditExpense(expense)}
                          disabled={expenseSaving}
                          aria-label={`Edit expense ${expense.description}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-3 py-2 text-sm font-semibold !text-violet-700 hover:bg-violet-50 disabled:opacity-45"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteExpense(expense.id)}
                          disabled={expenseSaving}
                          aria-label={`Delete expense ${expense.description}`}
                          className={deleteButtonClass}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </ProjectFormDialog>
      )}

      {/* Project Information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 wrap-anywhere">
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

          <div className="shrink-0 rounded-xl bg-violet-50 p-4">
            <FolderKanban className="text-violet-600" size={26} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 shrink-0 text-slate-400" size={18} />

            <div className="min-w-0 wrap-anywhere">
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
              {spendingPercentage == null ? "No budget set" : `${spendingPercentage}% of budget spent`}
            </span>
          </div>

          <p className="mb-3 text-sm text-slate-500">
            Project status:{" "}
            <span className="font-semibold text-violet-600">
              {statusLabels[status] ?? status}
            </span>
          </p>

          <div
            className="h-2.5 overflow-hidden rounded-full bg-slate-100"
            role="progressbar"
            aria-label="Project budget spent"
            aria-valuenow={spendingPercentage == null ? undefined : Math.min(spendingPercentage, 100)}
            aria-valuetext={spendingPercentage == null ? "No budget set" : `${spendingPercentage}% of budget spent`}
          >
            <div
              className={`h-full rounded-full transition-all ${project.remainingBudget < 0 ? "bg-red-600" : "bg-violet-600"}`}
              style={{
                width: `${Math.min(spendingPercentage ?? 0, 100)}%`,
              }}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <div>
              <span>Total spent <strong className="ml-1 font-semibold tabular-nums text-slate-900">{formatMoney(project.spent)}</strong></span>
              {Number(project.bookingSpent) > 0 && (
                <p className="mt-1 text-xs text-slate-500">Includes {formatMoney(project.bookingSpent)} in completed bookings</p>
              )}
            </div>
            <BudgetBalance value={project.remainingBudget} />
          </div>
        </div>
      </div>

      <section aria-labelledby="project-booked-workers-title" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 id="project-booked-workers-title" className="text-lg font-semibold text-slate-900">Booked Workers</h3>
          {!workersLoading && !workersError && (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-violet-700">
              <Users size={17} aria-hidden="true" />
              {bookedWorkers.length}
            </span>
          )}
        </div>

        {workersLoading ? (
          <p role="status" className="py-4 text-sm text-slate-500">Loading booked workers…</p>
        ) : workersError ? (
          <p role="alert" className="text-sm text-red-700">{workersError}</p>
        ) : bookedWorkers.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No workers booked for this project yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {bookedWorkers.map((worker) => (
              <li key={worker.id} className="flex items-center gap-3 py-3">
                {worker.avatar ? (
                  <img src={worker.avatar} alt="" className="h-9 w-9 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-xs font-semibold text-violet-700">
                    {`${worker.firstName?.[0] ?? "W"}${worker.lastName?.[0] ?? ""}`.toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-slate-900">
                    {[worker.firstName, worker.lastName].filter(Boolean).join(" ") || `Worker #${worker.id}`}
                  </p>
                  {worker.profession && <p className="text-xs text-slate-500">{worker.profession}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {archived && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="archived-expenses-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 id="archived-expenses-title" className="text-lg font-semibold text-slate-900">Project Expenses</h3>
            <button type="button" className={backButtonClass} aria-expanded={showArchivedExpenses} onClick={() => {
              setShowArchivedExpenses(!showArchivedExpenses);
              if (!showArchivedExpenses) fetchExpenses();
            }}>
              {showArchivedExpenses ? "Hide expenses" : "View expenses"}
            </button>
          </div>
          {showArchivedExpenses && (
            <div className="mt-3 text-sm">
              {expensesLoading ? <p role="status" className="text-slate-500">Loading expenses…</p>
                : expenseError ? <p role="alert" className="text-red-700">{expenseError}</p>
                : <>
                    <p className="mb-2 font-semibold text-violet-800">Total spent {formatMoney(project.spent)}</p>
                    {expenses.length ? (
                      <ul className="divide-y divide-slate-100">
                        {expenses.map((expense) => (
                          <li key={expense.id} className="flex flex-wrap justify-between gap-2 py-2 text-slate-700">
                            <span>{expense.description} · {formatDate(expense.expenseDate)}</span>
                            <span className="font-medium">{formatMoney(expense.amount)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-slate-500">No expenses were recorded.</p>}
                  </>}
            </div>
          )}
        </section>
      )}

      {/* Description */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">
          Description
        </h3>

        <p className="mt-3 whitespace-pre-wrap wrap-anywhere text-sm leading-7 text-slate-600">
          {project.description || "No description provided."}
        </p>
      </div>

      <div className="text-xs text-slate-400">
        Last updated: {formatDate(project.updatedAt)}
      </div>
    </div>
  );
}
