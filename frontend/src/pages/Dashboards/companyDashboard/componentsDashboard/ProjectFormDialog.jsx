import { useEffect, useRef } from "react";
import { FolderKanban, X } from "lucide-react";

export default function ProjectFormDialog({
  title,
  subtitle,
  error,
  saving,
  onClose,
  onSubmit,
  submitLabel,
  pendingLabel,
  submitIcon: SubmitIcon,
  children,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-form-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-2xl overflow-auto rounded-3xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55"
    >
      <form onSubmit={onSubmit}>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="rounded-xl bg-violet-100 p-2.5 text-violet-700">
              <FolderKanban size={21} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 id="project-form-title" className="text-lg font-bold sm:text-xl">{title}</h2>
              {subtitle && <p className="truncate text-sm text-slate-500">{subtitle}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-200 bg-white p-2 !text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Close project form"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <fieldset disabled={saving} className="min-w-0 space-y-5 bg-slate-50/70 p-4 sm:p-6">
          {children}
        </fieldset>

        <div className="sticky bottom-0 space-y-2 border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">* Required fields</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-red-800 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-violet-800 disabled:opacity-45"
              >
                <SubmitIcon size={16} aria-hidden="true" />
                {saving ? pendingLabel : submitLabel}
              </button>
            </div>
          </div>
        </div>
      </form>
    </dialog>
  );
}
