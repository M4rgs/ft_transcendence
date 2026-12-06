import { useState } from "react";
import {CalendarDays, ChevronDown , X, } from "lucide-react";
import Field from "../../../../components/common/Field";
import Button from "../../../../components/common/Button";
import { getLocalDateKey, getPresetDateRange } from "./dateRange";



export default function DateRangeFilter({ compact, onApply, defaultPreset = "This Month" }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(defaultPreset);
  const [draft, setDraft] = useState(defaultPreset);

  const today = getLocalDateKey(new Date());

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

  const invalidCustomRange = draft === "Custom Range" && (!start || !end || start > end);

  const applyFilter = () => {
    if (invalidCustomRange) return;

    const range = draft === "Custom Range"
      ? { startDate: start, endDate: end }
      : getPresetDateRange(draft);
    setSelected(draft);
    onApply?.({ preset: draft, ...range });
    setOpen(false);
  };

  const resetFilter = () => {
    setDraft(defaultPreset);
    setSelected(defaultPreset);
    setStart(`${today.slice(0, 7)}-01`);
    setEnd(today);
    onApply?.({ preset: defaultPreset, ...getPresetDateRange(defaultPreset) });
    setOpen(false);
  };

  return (
    <div className="relative">
      <Button className="!text-slate-500" onClick={() => setOpen(!open)}>
        <CalendarDays size={14} />
        {compact ? selected : `Date Range: ${selected}`}
        <ChevronDown size={13} />
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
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
                type="button"
                aria-pressed={draft === preset}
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

              {invalidCustomRange && (
                <p className="col-span-2 text-xs text-red-500">
                  Enter a start date and an end date on or after it.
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

            <Button primary disabled={invalidCustomRange} onClick={applyFilter}>
              Apply Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}