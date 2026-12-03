import { X, Check, MessageSquare, MapPin, Star } from "lucide-react";
import Button from "../../../../components/common/Button";


export default function BookingDetail({ booking, onClose, navigate }) {

    const steps = [
        "Requested",
        "Accepted",
        "In Progress",
        "Completed",
    ]

    const current =
    booking.status === "completed"
      ? 3
      : booking.status === "IN-PROGRESS"
        ? 2
        : booking.status === "arriving"
          ? 1
          : booking.status === "accepted"
            ? 0
            : 0;

    return (

        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
            <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="text-xs text-slate-400">
                            Booking reference · {booking.id}
                        </div>
                        <div className="mt-1 text-xl font-bold">{booking.service}</div>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-xl p-2 text-slate-400 hover:bg-slate-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                {booking.status === "cancelled" ? (
                    <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        This booking was cancelled. No payment was collected.
                    </div>
                ): (

                    <div className="mt-6 flex"> 
                        {steps.map((step, index) =>(
                            <div 
                                key={step}
                                className="flex flex-1 flex-col items-center"
                            >
                                <div
                                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold
                                        ${index <= current
                                            ? "bg-teal-700 text-white"
                                            : "bg-slate-100 text-slate-400"
                                        }`}
                                >
                                    {index < current ? <Check size={13} /> : index + 1}
                                </div>
                                <div className="mt-2 text-center text-[9px] font-semibold text-slate-500">
                                    {step}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-6 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                    <img
                        src={booking.worker.avatar}
                        alt={booking.worker.name}
                        className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                        <div className="font-bold">{booking.worker.name}</div>
                        <div className="text-xs font-semibold text-teal-700">
                        {booking.worker.profession}
                        </div>
                        <div className="mt-1 text-[10px] text-slate-400">
                         ★ {booking.worker.rating} · {booking.worker.reliability}%
                        reliability
                        </div>
                    </div>
                    <Button 
                        onClick={() => { 
                            navigate("messages");
                            onClose(null);
                        }}>
                        <MessageSquare size={13} /> Message
                    </Button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    {[
                        ["Date & time", `${booking.scheduledAt}`],
                        ["Service address", booking.location],
                        ["Service value", `${booking.price} DH`],
                        ["Payment status", booking.status === "completed" ? "Paid" : "Not yet collected",],
                    ].map(([label, value]) => (
                        <div className="rounded-xl border border-slate-100 p-3" key={label} >
                            <div className="text-[10px] text-slate-400">
                                {label}
                            </div>
                            <div className="mt-1 text-xs font-bold text-slate-700">
                                {value}
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="mt-5 h-40 rounded-2xl bg-[#dce8d4] p-4">
                    <div className="flex h-full items-center justify-center">
                        <div className="p-3">
                            <MapPin size={20} className="text-teal-700" />
                        </div>
                    </div>
                </div>
                <div className="mt-5 rounded-2xl border border-slate-100 p-4">
                    <div className="text-sm font-bold">
                        Price breakdown
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-slate-500">
                        <span>Service estimate</span>
                        <span> {booking.price} DH</span>
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>Platform fee</span>
                        <span>Not included for now</span>
                    </div>
                    <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm font-bold">
                        <span>Total</span>
                        <span>{booking.price} DH</span>
                    </div>
                </div>

                <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
                    <b>Cancellation policy:</b> Free cancellation up to 12 hours before
                    the scheduled service. Late cancellation conditions may apply.
                </div>

                {booking.status === "completed" && (
                    <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-100 p-4">
                        <div>
                            <div className="text-sm font-bold">
                                How was your service?
                            </div>
                            <p className="text-xs text-slate-400">
                                Your feedback helps trusted workers stand out.
                            </p>
                        </div>
                        <Button primary onClick={() => navigate("reviews")} >
                            <Star size={13} /> Review Worker
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}