import { useState } from "react";
import { ChevronLeft, ChevronRight, Trash2, Edit3, X, Check } from "lucide-react";

// ---------- Settings ----------
const START_HOUR = 8;
const END_HOUR = 24;
const ROW_HEIGHT = 30; // height of one hour in pixels
const BLOCK_HOURS = 2; // slots are selected in blocks of this many hours
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
// Start hour of each block: 8, 10, 12, 14, 16
const BLOCK_STARTS = HOURS.filter((hour) => (hour - START_HOUR) % BLOCK_HOURS === 0);

// ---------- API ----------
const OPEN_SLOTS_URL = "/api/worker/profile/openslots";
const OPEN_SLOTS_METHOD = "POST"; // change to "PUT" if your API expects it

// ---------- Helpers ----------
const pad = (n) => String(n).padStart(2, "0");
const hourToTime = (hour) => `${pad(hour)}:00`; // 9 -> "09:00"

function timeToHour(time) {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60; // "09:30" -> 9.5
}

function dateToString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function stringToDate(dateString) {
  return new Date(`${dateString}T12:00:00`);
}

function formatDay(dateString) {
  return stringToDate(dateString).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  });
}

function formatWeekday(dateString) {
  return stringToDate(dateString).toLocaleDateString("en-GB", { weekday: "long" });
}

function formatWeekRange(days) {
  const first = stringToDate(days[0]).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const last = stringToDate(days[6]).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  return `${first} – ${last}`;
}

function formatLongDay(dateString) {
  return stringToDate(dateString).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// "24:00" is not a valid time, so a slot ending at midnight ends at 00:00 of the next day.
function toApiDateTime(date, time) {
  if (time !== "24:00") return `${date}T${time}`;

  const nextDay = stringToDate(date);
  nextDay.setDate(nextDay.getDate() + 1);
  return `${dateToString(nextDay)}T00:00`;
}

// { id, date, start, end } -> { id, start: "2026-10-25T10:00", end: "2026-10-25T18:00" }
function toApiSlot(slot) {
  return {
    id: slot.id,
    start: toApiDateTime(slot.date, slot.start),
    end: toApiDateTime(slot.date, slot.end),
  };
}

// Two slots overlap if they are on the same day and their times cross.
function overlaps(a, b) {
  return a.date === b.date && a.start < b.end && b.start < a.end;
}

// An hour is in the past if its day is before today,
// or it is today and the hour has already started.
function isPast(date, hour) {
  const now = new Date();
  const today = dateToString(now);

  if (date < today) return true;
  return date === today && hour <= now.getHours();
}

// Returns the 7 dates (Monday to Sunday) of the week containing `dateString`.
function getWeek(dateString) {
  const monday = stringToDate(dateString);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    return dateToString(day);
  });
}

// ---------- Component ----------
export function CalendarSection() {
  const [selectedDate, setSelectedDate] = useState(dateToString(new Date()));
  const [slots, setSlots] = useState([]); // { id, date, start: "09:00", end: "13:00" }
  const [drag, setDrag] = useState(null); // { date, from, to } while dragging
  const [editing, setEditing] = useState(null); // { id, start, end } while editing
  const [error, setError] = useState("");

  const weekDays = getWeek(selectedDate);

  // Slots of today, shown in "Today's Schedule".
  const today = dateToString(new Date());
  const todaySlots = slots
    .filter((slot) => slot.date === today)
    .sort((a, b) => a.start.localeCompare(b.start));

  // ----- Saving -----
  // Every change (add, edit, delete) updates the screen and sends the full list.
  // A deleted slot is simply missing from the list, so it is deleted on the server too.
  async function updateSlots(newSlots) {
    setSlots(newSlots);

    try {
      const response = await fetch("/api/worker/profile/openslots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availableSlots: newSlots.map(toApiSlot) }),
      });

      if (!response.ok) 
        throw new Error("Request failed");
    } catch {
      setError("Could not save your availability. Please try again.");
    }
  }

  // Ids start at 0 and go up by one: 0, 1, 2 ...
  function getNextId() {
    return slots.length ? Math.max(...slots.map((slot) => slot.id)) + 1 : 0;
  }

  // ----- Week navigation -----
  function moveWeek(direction) {
    const date = stringToDate(selectedDate);
    date.setDate(date.getDate() + direction * 7);
    setSelectedDate(dateToString(date));
    setEditing(null);
    setError("");
  }

  function selectDay(date) {
    setSelectedDate(date);
    setEditing(null);
    setError("");
  }

  // ----- Dragging to create a slot -----
  // Which block is the pointer over? (returns the block's start hour)
  function getHourFromPointer(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const block = Math.floor((event.clientY - box.top) / (ROW_HEIGHT * BLOCK_HOURS));
    const hour = START_HOUR + block * BLOCK_HOURS;
    return Math.min(END_HOUR - BLOCK_HOURS, Math.max(START_HOUR, hour));
  }

  function handlePointerDown(event, date) {
    const hour = getHourFromPointer(event);

    // Past blocks cannot be selected.
    if (isPast(date, hour)) return;

    event.currentTarget.setPointerCapture(event.pointerId); // keep receiving events while dragging

    setDrag({ date, from: hour, to: hour });
    setSelectedDate(date);
    setEditing(null);
    setError("");
  }

  function handlePointerMove(event) {
    if (!drag) return;

    // If the pointer goes over past blocks, stop at the first available block.
    let hour = getHourFromPointer(event);
    while (isPast(drag.date, hour)) hour += BLOCK_HOURS;

    setDrag({ ...drag, to: hour });
  }

  // When the user releases the mouse, the slot is created right away.
  function handlePointerUp() {
    if (!drag) return;

    const newSlot = {
      id: getNextId(),
      date: drag.date,
      start: hourToTime(Math.min(drag.from, drag.to)),
      end: hourToTime(Math.max(drag.from, drag.to) + BLOCK_HOURS),
    };

    setDrag(null);

    if (slots.some((slot) => overlaps(slot, newSlot))) {
      setError("This slot overlaps with another available slot.");
      return;
    }

    updateSlots([...slots, newSlot]);
  }

  // ----- Editing / deleting -----
  function startEditing(slot) {
    setSelectedDate(slot.date);
    setEditing({ id: slot.id, start: slot.start, end: slot.end });
    setError("");
  }

  function saveEditing() {
    const { id, start, end } = editing;

    if (!start || !end || start >= end) {
      setError("End time must be later than start time.");
      return;
    }

    if (timeToHour(end) - timeToHour(start) < BLOCK_HOURS) {
      setError(`A slot must be at least ${BLOCK_HOURS} hours long.`);
      return;
    }

    if (timeToHour(start) < START_HOUR || timeToHour(end) > END_HOUR) {
      setError(`Times must be between ${hourToTime(START_HOUR)} and ${hourToTime(END_HOUR)}.`);
      return;
    }

    if (isPast(selectedDate, Math.floor(timeToHour(start)))) {
      setError("You cannot choose a time in the past.");
      return;
    }

    const updated = { id, date: selectedDate, start, end };
    const others = slots.filter((slot) => slot.id !== id);

    if (others.some((slot) => overlaps(slot, updated))) {
      setError("This slot overlaps with another available slot.");
      return;
    }

    updateSlots([...others, updated]);
    setEditing(null);
    setError("");
  }

  function deleteSlot(id) {
    updateSlots(slots.filter((slot) => slot.id !== id));
    setEditing(null);
    setError("");
  }

  // ----- Position of a block inside a day column -----
  function getBlockStyle(startHour, endHour) {
    return {
      top: (startHour - START_HOUR) * ROW_HEIGHT,
      height: (endHour - startHour) * ROW_HEIGHT,
    };
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">My Calendar</h2>
        <p className="mt-1 text-sm text-slate-500">
          Click or drag across the {BLOCK_HOURS}-hour blocks of a day to add your availability.
        </p>
      </div>

      {/* Calendar + Availability side by side */}
      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        {/* Calendar */}
        <div className="min-w-0 flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {/* Week navigation + Today */}
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => moveWeek(-1)}
                aria-label="Previous week"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              >
                <ChevronLeft size={18} />
              </button>
              <h3 className="font-bold text-slate-900">{formatWeekRange(weekDays)}</h3>
              <button
                onClick={() => moveWeek(1)}
                aria-label="Next week"
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            <button
              onClick={() => selectDay(today)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200"
            >
              Today
            </button>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[850px]">
              {/* Day headers */}
              <div className="grid grid-cols-[72px_repeat(7,minmax(0,1fr))] border-b border-slate-200">
                <div />
                {weekDays.map((date) => (
                  <button
                    key={date}
                    onClick={() => selectDay(date)}
                    className={`border-l border-slate-100 p-3 text-center text-xs font-bold ${
                      date === selectedDate
                        ? "bg-amber-50 text-amber-700"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {formatDay(date)}
                  </button>
                ))}
              </div>

              {/* Hours + day columns */}
              <div className="grid select-none grid-cols-[72px_repeat(7,minmax(0,1fr))]">
                {/* Hour labels: one per block (08:00, 10:00, 12:00 ...) */}
                <div>
                  {BLOCK_STARTS.map((hour) => (
                    <div
                      key={hour}
                      style={{ height: ROW_HEIGHT * BLOCK_HOURS }}
                      className="border-b border-slate-100 bg-slate-50 py-2 text-center text-xs font-medium text-slate-500"
                    >
                      {hourToTime(hour)}
                    </div>
                  ))}
                </div>

                {/* One column per day */}
                {weekDays.map((date) => (
                  <div
                    key={date}
                    onPointerDown={(event) => handlePointerDown(event, date)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={() => setDrag(null)}
                    className="relative cursor-crosshair touch-none border-l border-slate-100"
                    style={{ height: HOURS.length * ROW_HEIGHT }}
                  >
                    {/* Blocks (past blocks are gray and cannot be selected) */}
                    {BLOCK_STARTS.map((hour) => (
                      <div
                        key={hour}
                        style={{ height: ROW_HEIGHT * BLOCK_HOURS }}
                        className={`border-b border-slate-100 ${
                          isPast(date, hour)
                            ? "cursor-not-allowed bg-slate-200"
                            : "hover:bg-amber-50/60"
                        }`}
                      />
                    ))}

                    {/* Saved slots: one block, as tall as the whole slot */}
                    {slots
                      .filter((slot) => slot.date === date)
                      .map((slot) => (
                        <div
                          key={slot.id}
                          onPointerDown={(event) => event.stopPropagation()}
                          style={getBlockStyle(timeToHour(slot.start), timeToHour(slot.end))}
                          className="absolute inset-x-1 overflow-hidden rounded-md border-l-4 border-amber-600 bg-amber-100 p-2 text-xs text-amber-900"
                        >
                          <p className="font-bold">
                            {slot.start} – {slot.end}
                          </p>
                          <div className="mt-1 flex gap-2">
                            <button onClick={() => startEditing(slot)} aria-label="Edit slot">
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => deleteSlot(slot.id)}
                              aria-label="Delete slot"
                              className="hover:text-red-600"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}

                    {/* Preview while dragging */}
                    {drag && drag.date === date && (
                      <div
                        style={getBlockStyle(
                          Math.min(drag.from, drag.to),
                          Math.max(drag.from, drag.to) + BLOCK_HOURS
                        )}
                        className="pointer-events-none absolute inset-x-1 rounded-md bg-amber-300/60"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Availability + Today's Schedule */}
        <div className="w-full shrink-0 space-y-6 xl:w-72">
          {/* Availability: one line per day of the week */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-900">Availability</h3>

            <div className="mt-4 space-y-3">
              {weekDays.map((date) => {
                const times = slots
                  .filter((slot) => slot.date === date)
                  .sort((a, b) => a.start.localeCompare(b.start))
                  .map((slot) => `${slot.start}—${slot.end}`);

                return (
                  <p key={date} className="text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">{formatWeekday(date)}</span>
                    {" · "}
                    {times.length > 0 ? (
                      times.join(", ")
                    ) : (
                      <span className="text-slate-400">Unavailable</span>
                    )}
                  </p>
                );
              })}
            </div>
          </div>

          {/* Today's Schedule */}
          <div className="rounded-2xl bg-slate-900 p-5 text-white">
            <h3 className="font-bold">{"Today's Schedule"}</h3>

            {todaySlots.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400">No availability today.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {todaySlots.map((slot) => (
                  <p key={slot.id} className="text-sm">
                    <span className="font-bold text-amber-400">
                      {slot.start}—{slot.end}
                    </span>
                    <span className="ml-3 text-slate-200">Available</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit form (only for existing slots) */}
      {editing && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Edit availability</h3>
              <p className="mt-1 text-sm text-slate-500">{formatLongDay(selectedDate)}</p>
            </div>
            <button
              onClick={() => setEditing(null)}
              aria-label="Close editor"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            >
              <X size={18} />
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-bold text-slate-600">Start time</span>
              <input
                type="time"
                value={editing.start}
                onChange={(e) => setEditing({ ...editing, start: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-amber-600"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-bold text-slate-600">End time</span>
              <input
                type="time"
                value={editing.end}
                onChange={(e) => setEditing({ ...editing, end: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-amber-600"
              />
            </label>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              onClick={() => setEditing(null)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={saveEditing}
              className="flex items-center gap-2 rounded-xl bg-amber-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-amber-800"
            >
              <Check size={16} />
              Save
            </button>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
