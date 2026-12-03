export function getLocalDateKey(value) {
  if (!value) return null;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function getPresetDateRange(preset, now = new Date()) {
  if (preset === "All Time") return { startDate: null, endDate: null };

  const year = now.getFullYear();
  const month = now.getMonth();
  const start = new Date(year, month, now.getDate());
  const end = new Date(start);
  const daysBack = { "Last 7 Days": 6, "Last 30 Days": 29, "Last 90 Days": 89 };

  switch (preset) {
    case "Yesterday":
      start.setDate(start.getDate() - 1);
      end.setDate(start.getDate());
      break;
    case "This Month":
      start.setDate(1);
      break;
    case "Last Month":
      start.setMonth(month - 1, 1);
      end.setDate(0);
      break;
    case "Last 3 Months":
      start.setMonth(month - 2, 1);
      break;
    case "This Year":
      start.setMonth(0, 1);
      break;
    default:
      start.setDate(start.getDate() - (daysBack[preset] ?? 0));
  }

  return { startDate: getLocalDateKey(start), endDate: getLocalDateKey(end) };
}
