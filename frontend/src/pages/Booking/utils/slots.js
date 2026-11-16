const STEP_MINUTES = 60;

const pad = (n) => String(n).padStart(2, "0");
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localIso = (d) => `${dateKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;

export function buildSchedule(availableSlots = []) {
  const now = new Date();
  const byDay = new Map();

  for (const slot of availableSlots) {
    const end = new Date(slot.end);

    for (
      let t = new Date(slot.start);
      t.getTime() + STEP_MINUTES * 60000 <= end.getTime();
      t = new Date(t.getTime() + STEP_MINUTES * 60000)
    ) {
      if (t <= now) continue; // skip past times

      const key = dateKey(t);
      if (!byDay.has(key)) {
        byDay.set(key, {
          key,
          dateObj: new Date(t.getFullYear(), t.getMonth(), t.getDate()),
          times: new Map(),
        });
      }

      const iso = localIso(t);
      byDay.get(key).times.set(iso, {
        iso,
        label: `${pad(t.getHours())}:${pad(t.getMinutes())}`,
        hour: t.getHours(),
      });
    }
  }

  return [...byDay.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map(({ key, dateObj, times }) => ({
      key,
      day: dateObj.toLocaleDateString("en-US", { weekday: "short" }),
      date: dateObj.getDate(),
      month: dateObj.toLocaleDateString("en-US", { month: "short" }),
      full: dateObj.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      times: [...times.values()].sort((a, b) => a.iso.localeCompare(b.iso)),
    }));
}

export function groupTimes(times) {
  const groups = [
    { title: "Morning", slots: times.filter((t) => t.hour < 12) },
    { title: "Afternoon", slots: times.filter((t) => t.hour >= 12 && t.hour < 18) },
    { title: "Evening", slots: times.filter((t) => t.hour >= 18) },
  ];
  return groups.filter((g) => g.slots.length > 0);
}