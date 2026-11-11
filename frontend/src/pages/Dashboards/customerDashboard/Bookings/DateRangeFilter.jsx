import { useState } from "react";
import {CalendarDays, ChevronDown , X, } from "lucide-react";
import { Field } from "../Customer/MapPage";
import { Button, PageHeader, statusStyles } from "../Customer/DashboardPage";



export default function DateRangeFilter({ compact, onApply }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("This Month");
  const [draft, setDraft] = useState("This Month");

  const today = new Date().toISOString().slice(0, 10);

  const [start, setStart] = useState(`${today.slice(0, 7)}-01`);
  const [end, setEnd] = useState(today);

  const presets = [
    "Today",
    "Yesterday",
    "Last 7 Days",
    "Last 30 Days",
    "Last 90 Days",
    "This Month",
    "Last Month",
    "Last 3 Months",
    "This Year",
    "All Time",
    "Custom Range",
  ];

  const getDateRange = (preset) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    let from = null;
    let to = new Date(today);

    switch (preset) {
      case "Today":
        from = new Date(today);
        break;

      case "Yesterday":
        from = new Date(today);
        from.setDate(from.getDate() - 1);
        to = new Date(from);
        break;

      case "Last 7 Days":
        from = new Date(today);
        from.setDate(from.getDate() - 6);
        break;

      case "Last 30 Days":
        from = new Date(today);
        from.setDate(from.getDate() - 29);
        break;

      case "Last 90 Days":
        from = new Date(today);
        from.setDate(from.getDate() - 89);
        break;

      case "This Month":
        from = new Date(today.getFullYear(), today.getMonth(), 1);
        break;

      case "Last Month":
        from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        to = new Date(today.getFullYear(), today.getMonth(), 0);
        break;

      case "Last 3 Months":
        from = new Date(today.getFullYear(), today.getMonth() - 2, 1);
        break;

      case "This Year":
        from = new Date(today.getFullYear(), 0, 1);
        break;

      case "All Time":
        return { startDate: null, endDate: null };

      case "Custom Range":
        return { startDate: start, endDate: end };

      default:
        from = new Date(today);
    }

    const format = (date) => date.toISOString().slice(0, 10);

    return {
      startDate: format(from),
      endDate: format(to),
    };
  };

  const applyFilter = () => {
    if (draft === "Custom Range" && (!start || !end || start > end)) {
      return;
    }

    setSelected(draft);

    const range = getDateRange(draft);

    onApply?.({
      preset: draft,
      ...range,
    });

    setOpen(false);
  };

  const resetFilter = () => {
    setDraft("This Month");
    setSelected("This Month");

    const range = getDateRange("This Month");
    onApply?.({ preset: "This Month", ...range });
  };

  return (
    <div className="relative">
      <Button className="!text-slate-500" onClick={() => setOpen(!open)}>
        <CalendarDays size={14} />
        {compact ? selected : `Date Range: ${selected}`}
        <ChevronDown size={13} />
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-bold !text-slate-900">
              Date Range
            </div>

            <button onClick={() => setOpen(false)} className="text-slate-400">
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => setDraft(preset)}
                className={`rounded-lg px-2.5 py-2 text-left text-[11px] font-medium ${
                  draft === preset
                    ? "!bg-teal-50 !text-teal-700"
                    : "!text-slate-500 hover:bg-slate-50"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {draft === "Custom Range" && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Field
                label="Start Date"
                value={start}
                type="date"
                onChange={setStart}
              />

              <Field
                label="End Date"
                value={end}
                type="date"
                onChange={setEnd}
              />

              {start > end && (
                <p className="col-span-2 text-xs text-red-500">
                  End date must be after start date.
                </p>
              )}
            </div>
          )}

          <div className="mt-4 flex justify-between gap-2">
            <Button
              onClick={resetFilter}
            >
              Reset
            </Button>

            <Button primary onClick={applyFilter}>
              Apply Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}