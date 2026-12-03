import { useState } from "react";
import PageHeader from "../../../../components/common/PageHeader";
import { statusStyles } from "../Customer/DashboardPage";

import {Search, MapPin} from "lucide-react";
import DateRangeFilter from "./DateRangeFilter";




function getWorkerName(worker) {
    return worker?.name || [worker?.firstName, worker?.lastName].filter(Boolean).join(" ") || "Worker";
}

export default function Customerbookings({onOpenBooking, demoBookings}) {

    const [tab, setTab ] = useState("All");
    const [search, setSearch] = useState("");
    const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
    });

    const tabs = [
        "All",
        "Requested",
        "Upcoming",
        "In progress",
        "Completed",
        "Cancelled",
    ];

    const visible = demoBookings.filter((booking) => {
        const matchesSearch = `${getWorkerName(booking.worker)} ${booking.worker?.profession} ${booking.service}`
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesTab =
            tab === "All" ||
            (tab === "Requested" && booking.status === "NEW-REQUEST") ||
            (tab === "Upcoming" &&
            ["accepted", "arriving"].includes(booking.status)) ||
            (tab === "In progress" && booking.status === "IN-PROGRESS") ||
            booking.status.toLowerCase() === tab.toLowerCase();

        const bookingDate = booking.date ? new Date(`${booking.date}T00:00:00`) : null;

        const matchesStart =
            !dateRange.startDate ||
            (bookingDate && bookingDate >= new Date(`${dateRange.startDate}T00:00:00`));

        const matchesEnd =
            !dateRange.endDate ||
            (bookingDate && bookingDate <= new Date(`${dateRange.endDate}T23:59:59`));

        return matchesSearch && matchesTab && matchesStart && matchesEnd;
    });


    return (
        <div className="space-y-5">
            <PageHeader 
                title="My Bookings"
                subtitle="Manage upcoming services and review your complete booking history."
                action={<DateRangeFilter compact onApply={setDateRange} />}
            />

            <div className="flex  flex-col gap-4 ">
                <div className="flex gap-9 overflow-x-auto rounded-xl bg-slate-100 p-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {tabs.map((item) =>(
                        <button
                            key={item}
                            onClick={() => setTab(item)}
                            className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                                tab === item
                                ? "bg-white !text-teal-700 shadow-sm"
                                : "!text-slate-500"
                            }`}
                        >
                            {item}
                        </button>
                    ))}
                </div>
                <div className="relative !w-full md:w-72">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Worker, profession or service"
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400"
                    />
                </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">

                {/* Desktop table header */}
                <div className="hidden bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 lg:grid lg:grid-cols-[1.6fr_1fr_1.2fr_.7fr_.7fr]">
                    <span>Worker & service</span>
                    <span>Schedule</span>
                    <span>Location</span>
                    <span>Price</span>
                    <span>Status</span>
                </div>

                {visible.map((booking) => (
                    <div
                        key={booking.id}
                        className="border-t border-slate-100 p-4"
                    >
                        <div className="hidden lg:grid lg:grid-cols-[1.6fr_1fr_1.2fr_.7fr_.7fr] lg:items-center lg:gap-3">

                            <div className="flex min-w-0 items-center gap-3">
                                <img
                                    src={booking.worker?.avatar}
                                    alt=""
                                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                                />

                                <div className="min-w-0">
                                    <div className="truncate text-xs font-bold">
                                        {getWorkerName(booking.worker)}
                                    </div>

                                    <div className="mt-0.5 text-[10px] font-semibold text-teal-700">
                                        {booking.worker?.profession} · {booking.service}
                                    </div>

                                    <div className="mt-0.5 text-[9px] text-slate-400">
                                        {booking.id}
                                    </div>
                                </div>
                            </div>

                            <div className="text-xs text-slate-600">
                                <b>{booking.date || "Date not specified"}</b>
                                <div className="mt-1 text-slate-400">
                                    {booking.time}
                                </div>
                            </div>


                            <div className="flex items-center gap-1 text-xs text-slate-500">
                                <MapPin size={12} className="shrink-0" />
                                {booking.address || booking.location || "Address not provided"}
                            </div>

                            <div className="text-xs font-bold">
                                {booking.price} DH
                            </div>

                            <div>
                                <span
                                    className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[booking.status.toLowerCase()]}`}
                                >
                                    {booking.status}
                                </span>

                                <button
                                    onClick={() => onOpenBooking(booking)}
                                    className="mt-2 block text-[10px] font-bold !text-teal-700"
                                >
                                    View Booking
                                </button>
                            </div>
                        </div>
                        <div className="space-y-3 lg:hidden">

                            <div className="flex items-center gap-3">
                                <img
                                    src={booking.worker?.avatar}
                                    alt=""
                                    className="h-11 w-11 shrink-0 rounded-xl object-cover"
                                />

                                <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-slate-900">
                                        {getWorkerName(booking.worker)}
                                    </div>

                                    <div className="mt-0.5 text-[10px] font-semibold text-teal-700">
                                        {booking.worker?.profession} · {booking.service}
                                    </div>

                                    <div className="mt-0.5 text-[9px] text-slate-400">
                                        {booking.id}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 border-t border-slate-100 pt-3">
                                <div className="flex items-center justify-between gap-3 text-xs">
                                    <span className="shrink-0 text-slate-400">
                                        Date
                                    </span>

                                    <span className="text-right font-semibold text-slate-700">
                                        {[booking.date, booking.time].filter(Boolean).join(" · ") || "Date not specified"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-3 text-xs">
                                    <span className="shrink-0 text-slate-400">
                                        Location
                                    </span>

                                    <span className="flex items-center gap-1 text-right text-slate-600">
                                        <MapPin size={12} className="shrink-0" />
                                        {booking.address || booking.location || "Address not provided"}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-slate-400">
                                        Price
                                    </span>

                                    <span className="font-bold text-slate-900">
                                        {booking.price} DH
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-slate-400">
                                        Status
                                    </span>

                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[booking.status.toLowerCase()]}`}
                                    >
                                        {booking.status}
                                    </span>
                                </div>
                            </div>

                            <div className="border-t border-slate-100 pt-3">
                                <button
                                    onClick={() => onOpenBooking(booking)}
                                    className="text-xs font-bold !text-teal-700"
                                >
                                    View Booking
                                </button>
                            </div>
                        </div>
                    </div>
                ))}

                {/* Empty state */}
                {!visible.length && (
                    <div className="py-16 text-center text-sm text-slate-400">
                        No bookings match this view.
                    </div>
                )}

            </div>

        </div>
    );

}