import { useId, useState } from "react";
import { Eye, EyeOff, Loader2, LockKeyhole } from "lucide-react";
import { getApiErrorMessage } from "../../../../services/apiError";

const emptyForm = { currentPassword: "", newPassword: "", confirmPassword: "" };
const fields = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
];
const specialCharacter = /[!@#$%^&*()_+\-/=]/;

export default function ChangePassword() {
  const formId = useId();
  const [form, setForm] = useState(emptyForm);
  const [visible, setVisible] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({
      ...current,
      [name]: undefined,
      ...(name === "newPassword" ? { confirmPassword: undefined } : {}),
    }));
    setError("");
    setSuccess(false);
  }

  async function submitPassword(event) {
    event.preventDefault();
    if (saving) return;

    setError("");
    setSuccess(false);

    const { currentPassword, newPassword, confirmPassword } = form;
    const errors = {};
    if (!currentPassword) errors.currentPassword = "Enter your current password.";
    if (newPassword.length < 8 || newPassword.length > 15 || !specialCharacter.test(newPassword)) {
      errors.newPassword = "Use 8 to 15 characters and include a supported special character.";
    } else if (newPassword === currentPassword) {
      errors.newPassword = "Choose a password different from your current one.";
    }
    if (newPassword !== confirmPassword || !confirmPassword) {
      errors.confirmPassword = "Enter the same new password again.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;

    setSaving(true);
    try {
      const response = await fetch("/api/auth/customer/change-password", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!response.ok) {
        const message = await getApiErrorMessage(response, "Couldn’t change your password. Please try again.");
        if (response.status === 422) {
          setFieldErrors({ currentPassword: message });
          return;
        }
        setError(message);
        return;
      }

      setForm(emptyForm);
      setVisible({});
      setSuccess(true);
    } catch {
      setError("Couldn’t reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby={`${formId}-title`} className="rounded-2xl border border-slate-100 bg-white p-5">
      <header className="flex items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <LockKeyhole size={18} aria-hidden="true" />
        </div>
        <h2 id={`${formId}-title`} className="text-sm font-bold text-slate-900">Change password</h2>
      </header>

      <form className="mt-5 grid gap-4 md:grid-cols-3" onSubmit={submitPassword} noValidate>
        {fields.map(({ name, label, autoComplete }) => {
          const inputId = `${formId}-${name}`;
          const fieldError = fieldErrors[name];
          const hasHint = name === "newPassword";
          const description = [hasHint && `${inputId}-hint`, fieldError && `${inputId}-error`]
            .filter(Boolean).join(" ");

          return (
            <div key={name}>
              <label htmlFor={inputId} className="text-xs font-semibold text-slate-700">{label}</label>
              <div className="relative mt-1.5">
                <input
                  id={inputId}
                  name={name}
                  type={visible[name] ? "text" : "password"}
                  value={form[name]}
                  onChange={updateField}
                  autoComplete={autoComplete}
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={description || undefined}
                  disabled={saving}
                  required
                  className={`w-full rounded-xl border bg-white py-2.5 pl-3 pr-10 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-teal-600/20 ${
                    fieldError ? "border-red-300" : "border-slate-200 focus:border-teal-600"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setVisible((current) => ({ ...current, [name]: !current[name] }))}
                  aria-label={`${visible[name] ? "Hide" : "Show"} ${label.toLowerCase()}`}
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-xl text-slate-500 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  {visible[name] ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                </button>
              </div>
              {hasHint && (
                <p id={`${inputId}-hint`} className="mt-1 text-xs leading-5 text-slate-500">
                  8–15 characters, including one of ! @ # $ % ^ &amp; * ( ) _ + - / =
                </p>
              )}
              {fieldError && <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs text-red-700">{fieldError}</p>}
            </div>
          );
        })}

        {error && <p role="alert" className="col-span-full rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
        {success && <p role="status" className="col-span-full rounded-xl bg-teal-50 p-3 text-xs text-teal-800">Your password has been changed.</p>}

        <div className="col-span-full flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 sm:w-auto"
          >
            {saving && <Loader2 size={15} aria-hidden="true" className="animate-spin" />}
            {saving ? "Saving…" : "Change password"}
          </button>
        </div>
      </form>
    </section>
  );
}
