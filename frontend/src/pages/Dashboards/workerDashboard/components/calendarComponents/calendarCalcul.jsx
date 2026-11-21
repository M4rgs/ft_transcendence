
const pad = (n) => String(n).padStart(2, "0");

export function timeToHour(time) {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
}

export function dateToString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function stringToDate(dateString) {
  return new Date(`${dateString}T12:00:00`);
}

export function formatDay(dateString) {
  return stringToDate(dateString).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  });
}

export function formatWeekday(dateString) {
  return stringToDate(dateString).toLocaleDateString("en-GB", { weekday: "long" });
}

export function formatWeekRange(days) {
  const first = stringToDate(days[0]).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const last = stringToDate(days[6]).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${first} – ${last}`;
}

export function formatLongDay(dateString) {
  return stringToDate(dateString).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function toApiDateTime(date, time) {
  if (time !== "24:00") return `${date}T${time}`;

  const nextDay = stringToDate(date);
  nextDay.setDate(nextDay.getDate() + 1);
  return `${dateToString(nextDay)}T00:00`;
}

export function toApiSlot(slot) {
  return {
    id: slot.id,
    start: toApiDateTime(slot.date, slot.start),
    end: toApiDateTime(slot.date, slot.end),
  };
}

export function overlaps(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end;
}

export function isPast(date, hour) {
  const now = new Date();
  const today = dateToString(now);

  if (date < today) return true;
  if (date !== today) return false;

  const currentTime = now.getHours() + now.getMinutes() / 60;
  return hour <= currentTime;
}

export function isSlotExpired(slot, now = new Date()) {
  const end = new Date(toApiDateTime(slot.date, slot.end));
  return end <= now;
}

export function getWeek(dateString) {
  const monday = stringToDate(dateString);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return dateToString(day);
  });
}
