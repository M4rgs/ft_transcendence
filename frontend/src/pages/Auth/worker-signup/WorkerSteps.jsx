export const uploadCertificate = (file, onProgress) => {
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append("file", file);

        const xhr = new XMLHttpRequest();

        xhr.open("POST", "/api/auth/worker/certificate");
        xhr.withCredentials = true;

        xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
                const progress = Math.round(
                    (event.loaded / event.total) * 100
                );

                onProgress(progress);
            }
        };

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                resolve(xhr.responseText);
            } else {
                reject(new Error(xhr.responseText || "Upload failed"));
            }
        };

        xhr.onerror = () => reject(new Error("Upload failed"));

        xhr.send(formData);
    });
};

export const steps = [
  {
    title: "Your Profession And Skills",
    desc: "What is your main trade?",
    fields: [
      { name: "profession", label: "Profession", required: true },
      { name: "primarySkills", label: "Primary skills", required: true },
    ]
  },
  {
    title: "Experience",
    desc: "Tell customers about your background.",
    fields: [
      {
        name: "experience",
        label: "Years of experience",
        type: "number",
        required: true
      },
    ]
  },
  {
    title: "Pricing",
    desc: "Set your rates in MAD.",
    fields: [
      {
        name: "minimumRate",
        label: "Minimum rate (MAD)",
        type: "number",
        required: true
      },
      {
        name: "maximumRate",
        label: "Maximum rate (MAD)",
        type: "number",
        required: true
      },
      { name: "pricingModel", label: "Pricing model", required: true }
    ]
  },
  {
    title: "Verification",
    desc: "Build trust with customers.",
    fields: [
        {
            name: "nationalId",
            label: "National ID number",
            required: true
        },
        {
            name: "certificate",
            label: "Professional certificate (PDF)",
            type: "file",
            accept: ".pdf,application/pdf",
            required: true
        }
    ]
  }
];

export function WorkerSteps({ step, data, setData, onNext, onBack, loading, error, uploadProgress }) {

  const current = steps[step];
  
  function updateField(name, value) {
    setData(previous => ({
      ...previous,
      [name]: value
    }));
  }

  function handleNext(event) {
    event.preventDefault();

    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    onNext();
  }

  return (
    <div className="w-full max-w-lg fade-in">
      <div className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            Step {step + 1} of {steps.length}
          </span>
          <span className="text-xs text-slate-400">
            {Math.round(((step + 1) / steps.length) * 100)}% complete
          </span>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100">
          <div
            className="h-2 rounded-full bg-teal-600 transition-all duration-500"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>

        <div className="mt-3 flex gap-1">
          {steps.map((item, index) => (
            <div
              key={item.title}
              className={`h-1 flex-1 rounded-full ${
                index <= step ? "bg-teal-600" : "bg-slate-100"
              }`}
            />
          ))}
        </div>
      </div>

      <h2 className="mb-1 text-2xl font-bold text-slate-900">
        {current.title}
      </h2>
      <p className="mb-6 text-sm text-slate-500">{current.desc}</p>

      <form onSubmit={handleNext}>
        <div className="mb-8 flex flex-col gap-4">
          {current.fields.map(field => (
            <div key={field.name}>
              <label
                htmlFor={field.name}
                className="mb-2 block text-sm font-medium text-slate-600"
              >
                {field.label}
                {field.required && (
                  <span className="text-red-500"> *</span>
                )}
              </label>

              {field.name === "profession" ? (
                <select
                  id={field.name}
                  required={field.required}
                  value={data[field.name] ?? ""}
                  onChange={event =>
                    updateField(field.name, event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600"
                >
                  <option value="">Select...</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Plumber">Plumber</option>
                  <option value="Painter">Painter</option>
                  <option value="Mason">Mason</option>
                  <option value="Carpenter">Carpenter</option>
                  <option value="Welder">Welder</option>
                  <option value="Other">Other</option>
                </select>
              ) : field.name === "pricingModel" ? (
                <select
                  id={field.name}
                  required={field.required}
                  value={data[field.name] ?? ""}
                  onChange={event =>
                    updateField(field.name, event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600"
                >
                  <option value="">Select...</option>
                  <option value="HOURLY">Hourly</option>
                  <option value="FIXED">Fixed price</option>
                  <option value="NEGOTIABLE">Negotiable</option>
                </select>
              ) : field.type === "file" ? (
                  <input
                      id={field.name}
                      type="file"
                      accept=".pdf,application/pdf"
                      required={field.required}
                      onChange={e => updateField(field.name, e.target.files[0] || null)}
                      className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                  />
              ) : (
                <input
                  id={field.name}
                  type={field.type || "text"}
                  required={field.required}
                  min={field.type === "number" ? 0 : undefined}
                  value={data[field.name] ?? ""}
                  placeholder={field.placeholder || ""}
                  onChange={event =>
                    updateField(field.name, event.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                />
              )}
            </div>
          ))}
        </div>

        {error && (
          <p className="mb-4 text-sm text-red-500">{error}</p>
        )}
        {step === steps.length - 1 && uploadProgress > 0 && (
            <div className="mb-4">
                <div className="mb-2 flex justify-between text-sm">
                    <span className="text-slate-600">Uploading certificate...</span>
                    <span className="font-semibold text-teal-700">{uploadProgress}%</span>
                </div>
                
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-teal-600 transition-all duration-200"
                        style={{ width: `${uploadProgress}%` }}
                    />
                </div>
            </div>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onBack}
            disabled={loading}
            className="flex-1 rounded-xl border border-slate-200 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Back
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-xl bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {loading
              ? "Submitting..."
              : step === steps.length - 1
                ? "Complete Profile"
                : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
}
