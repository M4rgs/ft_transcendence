
import { useEffect, useState } from "react";
import {
  Building2,
  Users,
  Bell,
  Shield,
  CreditCard,
  Check,
  X,
} from "lucide-react";

import { updateMyCompany } from "../../companyDashboard/services/companyService";

const settingsItems = [
  { name: "Company Information", icon: Building2 },
  { name: "Team Members", icon: Users },
  { name: "Notifications", icon: Bell },
  { name: "Security", icon: Shield },
  { name: "Billing", icon: CreditCard },
];

const emptyForm = {
  name: "",
  type: "",
  phone: "",
  location: "",
  size: "",
};

export default function SettingsPage({ company, setCompany }) {
  const [activeSection, setActiveSection] = useState("Company Information");
  const [formData, setFormData] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  const inputClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100";

  const labelClass = "mb-2 block text-xs font-medium text-slate-500";

  return (
    <div className="min-h-full">
      {/* Settings header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your company account and preferences.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Settings navigation */}
        <aside className="w-full shrink-0 lg:w-52">
          <nav className="space-y-1">
            {settingsItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.name;

              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => setActiveSection(item.name)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-teal-50 font-medium text-teal-700"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  <Icon size={17} />
                  <span>{item.name}</span>
                  {active && (
                    <span className="ml-auto text-teal-600">›</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-8 border-t border-slate-200 pt-5">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Danger Zone
            </p>

            <button
              type="button"
              className="text-xs font-medium text-red-500 hover:text-red-700"
            >
              Deactivate Account
            </button>
          </div>
        </aside>

        {/* Settings content */}
        <div className="w-full max-w-2xl">
          {activeSection === "Company Information" ? (
            <form
              onSubmit={handleSave}
              className="overflow-hidden rounded-xl border border-slate-100 bg-white"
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
                <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Check size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <X size={15} />
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="rounded-xl border border-slate-100 bg-white p-6">
              <h2 className="text-sm font-semibold text-slate-900">
                {activeSection}
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                This section will be implemented next.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
