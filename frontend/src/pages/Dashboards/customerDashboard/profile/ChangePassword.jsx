
import { useState } from "react";
import { LockKeyhole, Eye, EyeOff, ShieldCheck, KeyRound, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import authService from "../../services/authService";

export default function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (form.newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setError("Your new password must be different from your current password.");
      return;
    }

    if (typeof onChangePassword !== "function") {
      setError("Password change service is not configured yet.");
      return;
    }

    try {
      setLoading(true);

      await onChangePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setSuccess("Your password has been changed successfully.");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to change your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordField = (
    label,
    name,
    visibilityKey,
    placeholder
  ) => (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type={showPasswords[visibilityKey] ? "text" : "password"}
          name={name}
          value={form[name]}
          onChange={handleChange}
          placeholder={placeholder}
          autoComplete="off"
          disabled={loading}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 disabled:opacity-60"
        />

        <button
          type="button"
          onClick={() => togglePassword(visibilityKey)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
          aria-label={showPasswords[visibilityKey] ? "Hide password" : "Show password"}
        >
          {showPasswords[visibilityKey] ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ShieldCheck size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Security
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Manage your account password
            </p>
          </div>
        </div>

        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:flex">
          <ShieldCheck size={14} />
          Protected
        </span>
      </div>

      {/* Content */}
      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        <div className="flex items-start gap-3 rounded-xl bg-indigo-50/70 p-4">
          <KeyRound size={19} className="mt-0.5 shrink-0 text-indigo-600" />

          <p className="text-sm leading-relaxed text-slate-600">
            Choose a strong password to keep your account secure.
            Your current password is required to confirm this change.
          </p>
        </div>

        {passwordField(
          "Current Password",
          "currentPassword",
          "current",
          "Enter your current password"
        )}

        <div className="border-t border-slate-100 pt-5">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-800">
              Create a new password
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Use at least 8 characters.
            </p>
          </div>

          <div className="space-y-4">
            {passwordField(
              "New Password",
              "newPassword",
              "new",
              "Enter your new password"
            )}

            {passwordField(
              "Confirm New Password",
              "confirmPassword",
              "confirm",
              "Re-enter your new password"
            )}
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Submit */}
        <div className="flex justify-end border-t border-slate-100 pt-5">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Updating Password...
              </>
            ) : (
              <>
                <LockKeyhole size={17} />
                Change Password
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
