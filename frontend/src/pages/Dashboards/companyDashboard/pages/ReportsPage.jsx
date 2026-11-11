
import { useState } from "react";
import {
  Plus,
  Download,
  FileText,
  FolderKanban,
  Users,
  Wallet,
  ClipboardCheck,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  Eye,
  X,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const reportTypes = [
  {
    id: "project",
    title: "Project Performance Report",
    description: "Completion rates, budget adherence, and timeline analysis for all projects.",
    category: "Projects",
    icon: TrendingUp,
    color: "blue",
  },
  {
    id: "worker",
    title: "Worker Performance Report",
    description: "Individual worker metrics including jobs completed, rating, and reliability scores.",
    category: "Workforce",
    icon: Users,
    color: "teal",
  },
  {
    id: "spending",
    title: "Monthly Spending Report",
    description: "Detailed breakdown of spending by project, worker, and profession category.",
    category: "Financial",
    icon: Wallet,
    color: "amber",
  },
  {
    id: "booking",
    title: "Booking Completion Report",
    description: "Booking statuses, acceptance rates, and no-show analysis across all projects.",
    category: "Bookings",
    icon: ClipboardCheck,
    color: "green",
  },
  {
    id: "reliability",
    title: "Worker Reliability Report",
    description: "Reliability scores, punctuality data, and cancellation rates per worker.",
    category: "Workforce",
    icon: ShieldCheck,
    color: "purple",
  },
  {
    id: "financial",
    title: "Financial Summary Report",
    description: "Full financial overview with invoices, payments, and cost forecasts.",
    category: "Financial",
    icon: FileText,
    color: "indigo",
  },
];

const projects = [
  "All Projects",
  "Residential Building",
  "Stasist Building",
  "Office Renovation",
  "Commercial Complex",
];

const professions = [
  "All Professions",
  "Electrician",
  "Plumber",
  "Painter",
  "Mason",
  "Carpenter",
  "AC Technician",
  "Welder",
];

const initialReports = [
  {
    id: "RPT-0041",
    name: "Project Performance Report",
    type: "project",
    date: "24 May 2026",
    creator: "Omar Karimi",
    size: "1.2 MB",
    status: "Ready",
    fromDate: "2026-05-01",
    toDate: "2026-05-24",
    project: "All Projects",
    profession: "All Professions",
  },
  {
    id: "RPT-0040",
    name: "Monthly Spending Report — April",
    type: "spending",
    date: "01 May 2026",
    creator: "Admin",
    size: "856 KB",
    status: "Ready",
    fromDate: "2026-04-01",
    toDate: "2026-04-30",
    project: "All Projects",
    profession: "All Professions",
  },
  {
    id: "RPT-0039",
    name: "Worker Reliability Report",
    type: "reliability",
    date: "28 Apr 2026",
    creator: "Omar Karimi",
    size: "632 KB",
    status: "Ready",
    fromDate: "2026-04-01",
    toDate: "2026-04-28",
    project: "All Projects",
    profession: "All Professions",
  },
  {
    id: "RPT-0038",
    name: "Booking Completion Report — Q1",
    type: "booking",
    date: "01 Apr 2026",
    creator: "Admin",
    size: "1.8 MB",
    status: "Ready",
    fromDate: "2026-01-01",
    toDate: "2026-03-31",
    project: "All Projects",
    profession: "All Professions",
  },
  {
    id: "RPT-0037",
    name: "Worker Performance Report",
    type: "worker",
    date: "15 Mar 2026",
    creator: "Omar Karimi",
    size: "945 KB",
    status: "Ready",
    fromDate: "2026-03-01",
    toDate: "2026-03-15",
    project: "All Projects",
    profession: "All Professions",
  },
  {
    id: "RPT-0036",
    name: "Financial Summary Q4 2025",
    type: "financial",
    date: "01 Jan 2026",
    creator: "Admin",
    size: "2.1 MB",
    status: "Ready",
    fromDate: "2025-10-01",
    toDate: "2025-12-31",
    project: "All Projects",
    profession: "All Professions",
  },
];

const colorStyles = {
  blue: {
    card: "border-blue-100 bg-blue-50",
    icon: "bg-blue-100 text-blue-600",
    label: "text-blue-600",
  },
  teal: {
    card: "border-teal-100 bg-teal-50",
    icon: "bg-teal-100 text-teal-600",
    label: "text-teal-600",
  },
  amber: {
    card: "border-amber-100 bg-amber-50",
    icon: "bg-amber-100 text-amber-600",
    label: "text-amber-600",
  },
  green: {
    card: "border-green-100 bg-green-50",
    icon: "bg-green-100 text-green-600",
    label: "text-green-600",
  },
  purple: {
    card: "border-purple-100 bg-purple-50",
    icon: "bg-purple-100 text-purple-600",
    label: "text-purple-600",
  },
  indigo: {
    card: "border-indigo-100 bg-indigo-50",
    icon: "bg-indigo-100 text-indigo-600",
    label: "text-indigo-600",
  },
};

function ReportTypeCard({ report, selected, onSelect }) {
  const Icon = report.icon;
  const colors = colorStyles[report.color];

  return (
    <button
      type="button"
      onClick={() => onSelect(report.id)}
      aria-pressed={selected}
      className={`flex min-h-[100px] items-start gap-2 rounded-lg border p-2.5 text-left transition ${
        colors.card
      } ${
        selected
          ? "ring-1 ring-violet-400"
          : "hover:brightness-[0.98]"
      }`}
    >
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${colors.icon}`}
      >
        <Icon size={16} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold leading-4 text-slate-800">
          {report.title}
        </span>
        <span className="mt-0.5 block text-[9px] leading-[14px] text-slate-500">
          {report.description}
        </span>
        <span
          className={`mt-1 block text-[9px] font-semibold ${colors.label}`}
        >
          {report.category}
        </span>
      </span>
    </button>
  );
}

function ReportStatus({ status }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[9px] font-semibold text-green-700">
      <CheckCircle2 size={10} />
      {status}
    </span>
  );
}

function safeFileName(name) {
  return name.replace(/[^a-z0-9_-]+/gi, "-").replace(/^-|-$/g, "");
}

function downloadCSV(rows, filename) {
  const escapeCSV = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const content =
    "\uFEFF" +
    rows.map((row) => row.map(escapeCSV).join(",")).join("\r\n");

  const blob = new Blob([content], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportReportPDF(report) {
  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("Atlas Construction", 14, 20);

  doc.setFontSize(12);
  doc.text(report.name, 14, 30);

  autoTable(doc, {
    startY: 38,
    head: [["Field", "Value"]],
    body: [
      ["Report ID", report.id],
      ["Report Type", reportTypes.find((type) => type.id === report.type)?.title || report.type],
      ["Created", report.date],
      ["Created By", report.creator],
      ["Status", report.status],
      ["From Date", report.fromDate],
      ["To Date", report.toDate],
      ["Project", report.project],
      ["Profession", report.profession],
    ],
    theme: "grid",
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [79, 70, 229] },
  });

  doc.save(`${safeFileName(report.name)}.pdf`);
}

export default function ReportsPage() {
  const [selectedType, setSelectedType] = useState("project");
  const [fromDate, setFromDate] = useState("2026-05-01");
  const [toDate, setToDate] = useState("2026-05-24");
  const [selectedProject, setSelectedProject] = useState("All Projects");
  const [selectedProfession, setSelectedProfession] = useState("All Professions");
  const [reports, setReports] = useState(initialReports);
  const [activeCategory, setActiveCategory] = useState("All");
  const [message, setMessage] = useState("");
  const [viewReport, setViewReport] = useState(null);

  const selectedReportType = reportTypes.find(
    (report) => report.id === selectedType
  );

  const visibleReports =
    activeCategory === "All"
      ? reports
      : reports.filter(
          (report) =>
            reportTypes.find((type) => type.id === report.type)?.category ===
            activeCategory
        );

  function handleGenerateReport() {
    if (!fromDate || !toDate) {
      setMessage("Please select both dates.");
      return;
    }

    if (fromDate > toDate) {
      setMessage("From Date must be earlier than or equal to To Date.");
      return;
    }

    const newReport = {
      id: `RPT-${String(Date.now()).slice(-4)}`,
      name: selectedReportType.title,
      type: selectedType,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      creator: "You",
      size: "Ready",
      status: "Ready",
      fromDate,
      toDate,
      project: selectedProject,
      profession: selectedProfession,
    };

    setReports((previous) => [newReport, ...previous]);
    setActiveCategory("All");
    setMessage(
      `${selectedReportType.title} was added to your report history.`
    );
  }

  function handleExportSelectedPDF() {
    const report = {
      id: "NEW",
      name: selectedReportType.title,
      type: selectedType,
      date: new Date().toLocaleDateString("en-GB"),
      creator: "You",
      status: "Ready",
      fromDate,
      toDate,
      project: selectedProject,
      profession: selectedProfession,
    };

    if (!fromDate || !toDate || fromDate > toDate) {
      setMessage("Please select a valid date range before exporting.");
      return;
    }

    exportReportPDF(report);
    setMessage("PDF downloaded successfully.");
  }

  function handleExportSelectedCSV() {
    if (!fromDate || !toDate || fromDate > toDate) {
      setMessage("Please select a valid date range before exporting.");
      return;
    }

    downloadCSV(
      [
        ["Report", selectedReportType.title],
        ["Category", selectedReportType.category],
        ["From Date", fromDate],
        ["To Date", toDate],
        ["Project", selectedProject],
        ["Profession", selectedProfession],
        [],
        ["Note", "Demonstration export. Actual business statistics are not connected yet."],
      ],
      `${safeFileName(selectedReportType.title)}.csv`
    );

    setMessage("CSV downloaded successfully.");
  }

  function handleExportHistory() {
    const rows = [
      [
        "Report ID",
        "Report Name",
        "Created",
        "Created By",
        "File Size",
        "Status",
        "From Date",
        "To Date",
        "Project",
        "Profession",
      ],
      ...reports.map((report) => [
        report.id,
        report.name,
        report.date,
        report.creator,
        report.size,
        report.status,
        report.fromDate,
        report.toDate,
        report.project,
        report.profession,
      ]),
    ];

    downloadCSV(rows, "atlas-construction-report-history.csv");
    setMessage("Report history exported.");
  }

  return (
    <div className="min-h-full bg-slate-50 text-slate-800">
      <header className="border-b border-slate-100 bg-white px-5 py-3">
        <h1 className="text-sm font-bold text-slate-900">Reports</h1>
        <p className="mt-0.5 text-[10px] text-slate-400">
          Analyze your projects, workforce and spending.
        </p>
      </header>

      <main className="space-y-4 p-4 sm:p-5">
        {message && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-lg border border-violet-100 bg-violet-50 px-3 py-2 text-xs text-violet-700"
          >
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              <X size={14} />
            </button>
          </div>
        )}

        <section className="max-w-[745px] rounded-xl border border-slate-100 bg-white p-3.5 shadow-sm sm:p-4">
          <div className="mb-3 flex items-center gap-2">
            <Plus size={13} className="text-teal-600" />
            <h2 className="text-[11px] font-bold text-slate-900">
              Generate New Report
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
            {reportTypes.map((report) => (
              <ReportTypeCard
                key={report.id}
                report={report}
                selected={selectedType === report.id}
                onSelect={(id) => {
                  setSelectedType(id);
                  setMessage("");
                }}
              />
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label
                htmlFor="fromDate"
                className="mb-1 block text-[9px] font-semibold text-slate-500"
              >
                From Date
              </label>
              <input
                id="fromDate"
                type="date"
                value={fromDate}
                max={toDate || undefined}
                onChange={(event) => setFromDate(event.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2 py-2 text-[10px] outline-none focus:border-violet-400"
              />
            </div>

            <div>
              <label
                htmlFor="toDate"
                className="mb-1 block text-[9px] font-semibold text-slate-500"
              >
                To Date
              </label>
              <input
                id="toDate"
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(event) => setToDate(event.target.value)}
                className="w-full rounded-lg border border-slate-200 px-2 py-2 text-[10px] outline-none focus:border-violet-400"
              />
            </div>

            <div>
              <label
                htmlFor="project"
                className="mb-1 block text-[9px] font-semibold text-slate-500"
              >
                Project
              </label>
              <select
                id="project"
                value={selectedProject}
                onChange={(event) => setSelectedProject(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px] outline-none focus:border-violet-400"
              >
                {projects.map((project) => (
                  <option key={project}>{project}</option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profession"
                className="mb-1 block text-[9px] font-semibold text-slate-500"
              >
                Profession
              </label>
              <select
                id="profession"
                value={selectedProfession}
                onChange={(event) => setSelectedProfession(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px] outline-none focus:border-violet-400"
              >
                {professions.map((profession) => (
                  <option key={profession}>{profession}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleGenerateReport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200 px-3 py-2 text-[10px] font-semibold text-slate-600 hover:bg-slate-300"
            >
              <FileText size={12} />
              Generate Report
            </button>

            <button
              type="button"
              onClick={handleExportSelectedPDF}
              className="inline-flex items-center gap-1.5 rounded-lg border text-white border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold  hover:bg-slate-50"
            >
              <Download size={12} />
                Export PDF  
            </button>

            <button
              type="button"
              onClick={handleExportSelectedCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              <FileText size={12} />
              Export CSV
            </button>
          </div>
        </section>

        <section className="max-w-[745px] overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 px-3.5 py-3 sm:flex-row sm:items-center">
            <h2 className="text-[11px] font-bold text-slate-900">
              Report History
            </h2>

            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-50 p-1">
              {["All", "Projects", "Financial", "Workforce", "Bookings"].map(
                (category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-md px-2 py-1 text-[9px] transition ${
                      activeCategory === category
                        ? "bg-white font-semibold text-slate-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {category}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="border-y border-slate-50 bg-slate-50/60">
                <tr className="text-[9px] text-slate-400">
                  {["Report", "Created", "By", "Size", "Status", "Actions"].map(
                    (heading) => (
                      <th
                        key={heading}
                        className="px-3.5 py-2 font-medium"
                      >
                        {heading}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50">
                {visibleReports.map((report) => {
                  const type = reportTypes.find(
                    (item) => item.id === report.type
                  );
                  const Icon = type?.icon || FileText;
                  const colors = colorStyles[type?.color || "blue"];

                  return (
                    <tr key={report.id} className="hover:bg-slate-50/60">
                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${colors.icon}`}
                          >
                            <Icon size={13} />
                          </span>
                          <div>
                            <p className="text-[10px] font-semibold text-slate-700">
                              {report.name}
                            </p>
                            <p className="mt-0.5 text-[8px] text-slate-400">
                              {report.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-2.5 text-[9px] text-slate-500">
                        {report.date}
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-2.5 text-[9px] text-slate-600">
                        {report.creator}
                      </td>

                      <td className="whitespace-nowrap px-3.5 py-2.5 text-[9px] text-slate-400">
                        {report.size}
                      </td>

                      <td className="px-3.5 py-2.5">
                        <ReportStatus status={report.status} />
                      </td>

                      <td className="px-3.5 py-2.5">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            title="View report"
                            aria-label={`View ${report.name}`}
                            onClick={() => setViewReport(report)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <Eye size={13} />
                          </button>

                          <button
                            type="button"
                            title="Export PDF"
                            aria-label={`Export ${report.name} as PDF`}
                            onClick={() => {
                              exportReportPDF(report);
                              setMessage("PDF downloaded.");
                            }}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <Download size={13} />
                          </button>

                          <button
                            type="button"
                            title="Export CSV"
                            aria-label={`Export ${report.name} as CSV`}
                            onClick={() => {
                              const typeName =
                                type?.title || report.type;

                              downloadCSV(
                                [
                                  ["Field", "Value"],
                                  ["Report ID", report.id],
                                  ["Report Name", report.name],
                                  ["Report Type", typeName],
                                  ["Created", report.date],
                                  ["Created By", report.creator],
                                  ["Status", report.status],
                                  ["From Date", report.fromDate],
                                  ["To Date", report.toDate],
                                  ["Project", report.project],
                                  ["Profession", report.profession],
                                ],
                                `${safeFileName(report.name)}.csv`
                              );

                              setMessage("CSV downloaded.");
                            }}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-violet-50 hover:text-violet-600"
                          >
                            <FileText size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {visibleReports.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-xs text-slate-400"
                    >
                      No reports in this category yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-50 px-3.5 py-2.5 text-[9px] text-slate-400">
            Showing {visibleReports.length} reports
            <button
              type="button"
              onClick={handleExportHistory}
              className="float-right font-medium text-slate-500 hover:text-violet-600"
            >
              Export history CSV
            </button>
          </div>
        </section>
      </main>

      {viewReport && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setViewReport(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="report-modal-title"
                  className="text-sm font-bold text-slate-900"
                >
                  Report Details
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  {viewReport.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewReport(null)}
                aria-label="Close report details"
                className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-xs">
              {[
                ["Report", viewReport.name],
                [
                  "Category",
                  reportTypes.find((item) => item.id === viewReport.type)
                    ?.category,
                ],
                ["Created", viewReport.date],
                ["Created By", viewReport.creator],
                ["Status", viewReport.status],
                ["From Date", viewReport.fromDate],
                ["To Date", viewReport.toDate],
                ["Project", viewReport.project],
                ["Profession", viewReport.profession],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between gap-4 border-b border-slate-100 pb-2"
                >
                  <span className="text-slate-400">{label}</span>
                  <span className="text-right font-medium text-slate-700">
                    {value || "—"}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  exportReportPDF(viewReport);
                  setMessage("PDF downloaded.");
                }}
                className="flex-1 rounded-lg bg-violet-600 px-3 py-2.5 text-xs font-semibold text-white  hover:bg-violet-700"
              >
                <span className="text-white">
                  Export PDF
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const typeName =
                    reportTypes.find((item) => item.id === viewReport.type)
                      ?.title || viewReport.type;

                  downloadCSV(
                    [
                      ["Field", "Value"],
                      ["Report ID", viewReport.id],
                      ["Report Name", viewReport.name],
                      ["Report Type", typeName],
                      ["Created", viewReport.date],
                      ["Created By", viewReport.creator],
                      ["Status", viewReport.status],
                      ["From Date", viewReport.fromDate],
                      ["To Date", viewReport.toDate],
                      ["Project", viewReport.project],
                      ["Profession", viewReport.profession],
                    ],
                    `${safeFileName(viewReport.name)}.csv`
                  );

                  setMessage("CSV downloaded.");
                }}
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Export CSV
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
