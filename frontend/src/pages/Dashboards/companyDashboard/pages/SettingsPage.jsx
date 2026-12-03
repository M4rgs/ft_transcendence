import { useEffect, useState } from "react";
import {
  Building2,
  Lock,
  Check,
  X,
  Eye,
  EyeOff,
} from "lucide-react";

import { updateMyCompany } from "../../companyDashboard/services/companyService";

const settingsItems = [
  { name: "Company Information", icon: Building2 },
  { name: "Change Password", icon: Lock },
];

const emptyForm = {
  name: "",
  type: "",
  phone: "",
  location: "",
  size: "",
};

const emptyPasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export default function SettingsPage({ company, setCompany }) {
  const [activeSection, setActiveSection] = useState("Company Information");
  const [formData, setFormData] = useState(emptyForm);
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name || "",
        type: company.type || "",
        phone: company.phone || "",
        location: company.location || "",
        size: company.size || "",
      });
    }
  }, [company]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswordForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setFormData({
      name: company?.name || "",
      type: company?.type || "",
      phone: company?.phone || "",
      location: company?.location || "",
      size: company?.size || "",
    });

    setError("");
    setSuccess("");
  };

  const handlePasswordCancel = () => {
    setPasswordForm(emptyPasswordForm);
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setError("");
    setSuccess("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updatedCompany = await updateMyCompany(formData);

      setCompany(updatedCompany);
      setSuccess("Company information updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update company information.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (event) => {
    event.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/auth/company/change-password", {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Failed to change password: ${response.status}`);
      }

      setPasswordForm(emptyPasswordForm);
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setSuccess("Password changed successfully.");
      try {
        const res = await fetch("/api/auth/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
        });

        const data = await res.json();

        if (res.ok) {
          window.location.href = "/AuthPage/Welcome";
        } else {
          console.error("Logout failed:", data.message);
        }
      } catch (error) {
        console.error("Failed to connect to the server:", error);
      }
    } catch (err) {
      setError(err.message || "Failed to change password.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  const labelClass = "mb-2 block text-sm font-medium text-slate-700";

  const passwordInputWrapper = (showPassword, toggleShow, icon) => (
    <div className="relative">
      <input
        type={showPassword ? "text" : "password"}
        className={`${inputClass} pr-12`}
        {...icon}
      />
      <button
        type="button"
        onClick={toggleShow}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );

  return (
    <div className="min-h-full pb-20">
      {/* Settings header */}
      <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your company account and preferences.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Settings navigation */}
        <aside className="w-full shrink-0 lg:w-52">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {settingsItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    setError("");
                    setSuccess("");
                    setActiveSection(item.name);
                  }}
                  className={`flex shrink-0 lg:w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-teal-50 font-medium text-teal-700"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={17} />
                  <span>{item.name}</span>
                  {active && (
                    <span className="ml-auto hidden lg:inline text-teal-600">›</span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Settings content */}
        <div className="w-full max-w-2xl">
          {activeSection === "Company Information" ? (
            <form
              onSubmit={handleSave}
              className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm"
            >
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  Company Profile
                </h2>
              </div>

              <div className="p-5">
                {/* Company logo placeholder */}
                <div className="mb-6 flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-100 text-xl font-bold text-indigo-600">
                    {formData.name?.charAt(0)?.toUpperCase() || "C"}
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      Company Logo
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Logo upload will be implemented separately.
                    </p>
                  </div>
                </div>

                {/* Form fields */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Company Name
                    </label>
                    <input
                      className={inputClass}
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Company Type
                    </label>
                    <select
                      className={inputClass}
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select company type</option>
                      {[
                        "Construction",
                        "Real estate",
                        "Manufacturing",
                        "Services",
                        "Other",
                      ].map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Phone Number
                    </label>
                    <input
                      className={inputClass}
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Email Address
                    </label>
                    <input
                      className={`${inputClass} cursor-not-allowed bg-slate-50`}
                      value="Not available in company profile API"
                      disabled
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>
                      Company Address
                    </label>
                    <input
                      className={inputClass}
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Company Size
                    </label>
                    <select
                      className={inputClass}
                      name="size"
                      value={formData.size}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select company size</option>
                      {["1-10", "11-50", "51-200", "200+"].map((size) => (
                        <option key={size} value={size}>
                          {size} employees
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Feedback */}
                {error && (
                  <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </p>
                )}

                {success && (
                  <p className="mt-5 rounded-lg bg-teal-50 p-3 text-sm text-teal-700">
                    {success}
                  </p>
                )}

                {/* Actions */}
                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 w-full sm:w-auto"
                  >
                    <Check size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 w-full sm:w-auto"
                  >
                    <X size={15} />
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form
              onSubmit={handlePasswordSave}
              className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm"
            >
              <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="text-sm font-semibold text-slate-900">
                  Change Password
                </h2>
              </div>

              <div className="p-5">
                <p className="mb-6 text-sm text-slate-500">
                  Enter your current password and a new password to update your credentials.
                </p>

                <div className="space-y-5">
                  <div>
                    <label className={labelClass}>
                      Current Password
                    </label>
                    {passwordInputWrapper(showCurrentPassword, () => setShowCurrentPassword(!showCurrentPassword), {
                      id: "currentPassword",
                      name: "currentPassword",
                      value: passwordForm.currentPassword,
                      onChange: handlePasswordChange,
                      required: true,
                      autoComplete: "current-password",
                    })}
                  </div>

                  <div>
                    <label className={labelClass}>
                      New Password
                    </label>
                    {passwordInputWrapper(showNewPassword, () => setShowNewPassword(!showNewPassword), {
                      id: "newPassword",
                      name: "newPassword",
                      value: passwordForm.newPassword,
                      onChange: handlePasswordChange,
                      required: true,
                      autoComplete: "new-password",
                      minLength: 8,
                    })}
                    <p className="mt-1 text-xs text-slate-400">Must be at least 8 characters.</p>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Confirm New Password
                    </label>
                    {passwordInputWrapper(showConfirmPassword, () => setShowConfirmPassword(!showConfirmPassword), {
                      id: "confirmPassword",
                      name: "confirmPassword",
                      value: passwordForm.confirmPassword,
                      onChange: handlePasswordChange,
                      required: true,
                      autoComplete: "new-password",
                    })}
                  </div>
                </div>

                {/* Feedback */}
                {error && (
                  <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </p>
                )}

                {success && (
                  <p className="mt-5 rounded-lg bg-teal-50 p-3 text-sm text-teal-700">
                    {success}
                  </p>
                )}

                {/* Actions */}
                <div className="mt-6 flex flex-col sm:flex-row items-center gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-3 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 w-full sm:w-auto"
                  >
                    <Check size={16} />
                    {saving ? "Saving..." : "Change Password"}
                  </button>

                  <button
                    type="button"
                    onClick={handlePasswordCancel}
                    disabled={saving}
                    className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <X size={15} />
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}