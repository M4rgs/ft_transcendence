import { CalendarDays, Clock3 } from "lucide-react";
import SectionTitle from "../../../components/common/SectionTitle";
import { groupTimes } from "../utils/slots";

export function ScheduleStep({ profile, form, update, schedule, activeDay }) {
  const { selectedTime } = form;

  return (
    <div className="space-y-7">
      <SectionTitle
        icon={CalendarDays}
        title="Choose a date and time"
        subtitle={`Only times when ${profile.firstName} is available are shown.`}
      />

      {schedule.length === 0 ? (
        <div className="rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
          {profile.firstName} has no available time slots right now. Please check back later
          or send a message.
        </div>
      ) : (
        <>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs font-bold text-slate-700">{activeDay.full}</div>
              <span className="text-[10px] text-slate-400">Local time</span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {schedule.map((item) => {
                const active = activeDay.key === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => update({ selectedDateKey: item.key, selectedTime: null })}
                    className={`rounded-2xl border px-2 py-3 text-center transition ${
                      active
                        ? "border-teal-400 bg-teal-50 shadow-sm"
                        : "border-slate-200 bg-white hover:border-teal-200"
                    }`}
                  >
                    <div className="text-[10px] font-semibold text-slate-500">{item.day}</div>
                    <div
                      className={`mt-1 text-lg font-bold ${
                        active ? "text-teal-700" : "text-slate-800"
                      }`}
                    >
                      {item.date}
                    </div>
                    <div className="text-[9px] text-slate-400">{item.month}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-5">
            {groupTimes(activeDay.times).map((group) => (
              <div key={group.title}>
                <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Clock3 size={13} className="text-teal-700" />
                  {group.title}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {group.slots.map((slot) => (
                    <button
                      key={slot.iso}
                      onClick={() => update({ selectedTime: slot.iso })}
                      className={`rounded-xl border py-3 text-xs font-bold transition ${
                        selectedTime === slot.iso
                          ? "border-teal-500 bg-teal-50 text-teal-700"
                          : "border-slate-200 bg-white text-slate-600 hover:border-teal-200"
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
            The selected time is requested, not guaranteed. {profile.firstName} will confirm
            or suggest another available time.
          </div>
        </>
      )}
    </div>
  );
}