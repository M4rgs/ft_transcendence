
import { CalendarDays, CheckCircle2, WalletCards, Heart, MapPin, CircleDollarSign, MessageSquare, ChevronRight } from "lucide-react";



// fetch booking  data  from backend
export const bookings = [
  {
    id: 101,
    workerId: 1,
    worker: "youssef",
    service: "Electrical repair",
    status: "completed",
    date: "2026-10-10",
    time: "10:00",
    price: 300,
    address: "Maarif, Casablanca",
  },

  {
    id: 102,
    workerId: 2,
    worker: "youssef",
    service: "Electrical repair",
    status: "pending",
    date: "2026-10-10",
    time: "10:00",
    price: 300,
    address: "Maarif, Casablanca",
  },
]


const demoBookings = [
  ...bookings,
  {
    ...bookings[1],
    id: "BK-2404",
    date: "8 May 2026",
    service: "Bedroom repainting",
    price: 520,
  },
  {
    ...bookings[0],
    id: "BK-2391",
    date: "2 May 2026",
    service: "Lighting installation",
    price: 350,
  },
];

const statusStyles = {
  pending: "bg-slate-100 text-slate-600",
  accepted: "bg-blue-50 text-blue-700",
  arriving: "bg-amber-50 text-amber-700",
  "in-progress": "bg-teal-50 text-teal-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
  disputed: "bg-purple-50 text-purple-700",
};

function Metric({label, value, icon: Icon, note, tone = "teal"}){

    const tones = {
        teal: "bg-teal-50 text-teal-700",
        blue: "bg-blue-50 text-blue-700",
        amber: "bg-amber-50 text-amber-700",
        purple: "bg-purple-50 text-purple-700",
    };

    return (
        <div className="rounded-2xl border border-slate-100 bg-white p-4" >
            <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}>
                <Icon size={12} />
            </div>
            <div className="text-2xl font-bold text-slate-900"> {value}</div>
            <div className="mt-1 text-xs font-semibold text-slate-600">{label}</div>
            <p className="mt-1 text-[10px] text-slate-400">{note}</p>
        </div>
    );
}

function PageHeader({title, subtitle, action}){

    return (
        <div classNayoussefme="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
            <div>
                <div className="text-xl font-bold text-slate-900">
                    {title}
                </div>
                <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
            </div>
            {action}
        </div>
    )
}

export function Button({
    children, 
    onClick,
    primary,
    danger,
    disabled, 
    className = "",
}){

    return (
        <button
            disabled={disabled}
            onClick={onClick}
            className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                primary 
                ? "bg-teal-700 text-white hover:bg-teal-800"
                : danger
                ? "border border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            } ${className}`}
        >
            { children }
        </button>
    );
}


export default function DashboardPage({navigate, onOpenWorker, onOpenBooking}){

    

    const name = "youssef"; // fetch data backend
    const nameWorker = " l9ra3 wald l9awad" // fetch data beckend 
    const BookingsVlaue = 28; // fetch data backend
    const notevlalue  = 4 ; // fetch data backend
    const CompletedValue = 23; // fetch data backend
    const Completedvalu = 82; // fetch data backend
    const Total = 8.500; // fetch data backend
    const Totalprevious = 12; // fetch data backend
    const FavoriteWorkers = 6; // fetch data backend
    const FavoriteWorkersAvilible = 2; // fetch data backend
    const UpcomingBooking = "Today, 24 May . 15:30"; // fetch data backend
    const workersphoto = "https://cdn.intra.42.fr/users/5f8d212aa15a19393f92e7ea4b2724e3/yhajji.jpg" // fetch data backend
    const skille = "Electrician"; // fetch data backend
    const task = " · Kitchen electrical repair"; // fetch data backend
    const workerlocation = "Maarif, Casablanca"; // fetch data backend
    const taskprix = 250; // fetch data backend
    const numberofworkerclosetocustomerAria = 5;
    const custonerCity = "Maarif"



    return (

        <div className="space-y-5">
            <PageHeader
                title="My Dashboard"
                subtitle={`Welcome back, ` + name + "!  Manage your bookings, discover trusted workers, and keep track of your activity." }
            />

            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <Metric 
                    label="Total Bookings"
                    value={BookingsVlaue}
                    icon={CalendarDays}
                    note={`+` + notevlalue + `  vs previous period`}
                />

                <Metric 
                    label="Completed Jobs"
                    value={CompletedValue}
                    icon={CheckCircle2}
                    note={Completedvalu + `%  completion rate`}
                    tone="blue"
                />
                <Metric
                    label="Total Spent"
                    value={Total + ` DH`}
                    icon={WalletCards}
                    note={Totalprevious + `% vs previous period`}
                    tone="amber"
                />
                <Metric
                    label="Favorite Workers"
                    value={FavoriteWorkers}
                    icon={Heart}
                    note={FavoriteWorkersAvilible + ` available now`}
                    tone="purple"
                />
            </div>
            <div className="grid gap-5 xl:grid-cols-3" >
                {/* check if the costumer have in upcoming bookings */}
                <div className="rounded-2xl bg-slate-900 p-5 text-white xl:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <div className="text-sm font-bold">Upcoming Booking</div>
                            <p className="mt-1 text-xs text-slate-400">
                                {UpcomingBooking}
                            </p>
                        </div>
                        <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[10px] font-bold text-amber-300">
                            Arriving
                        </span>
                    </div>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <img 
                            src={workersphoto}
                            alt={nameWorker}
                            className="h-16 w-16 rounded-2xl object-cover"
                        />
                        <div className="flex-1" >
                            <div className="font-bold">{name}</div>
                            <div className="text-xs font-semibold text-teal-300">
                                {skille}
                                {task}
                            </div>
                            <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-400">
                                <span className="flex items-center gap-1">
                                    <MapPin size={12} /> {workerlocation}
                                </span>
                                <span className="flex items-center gap-1">
                                    <CircleDollarSign size={12} /> {taskprix} {" "} DH
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                className="border-teal-200 !text-slate-500 bg-teal-50 text-teal-700 hover:bg-teal-100" 
                                onClick={() => onOpenBooking(bookings[0])}
                            >
                                View Details
                            </Button>
                            <Button primary onClick={() => navigate("messages")}>
                                <MessageSquare size={13} /> Chat
                            </Button>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => navigate("map")}
                    className="group relative min-h-48 overflow-hidden rounded-2xl border-slate-100 bg-[#dce8d4] text-left"
                >
                    <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(#c0ccbc_1px,transparent_1px),linear-gradient(90deg,#c0ccbc_1px,transparent_1px)] [background-size:42px_42px]" />
                    <div className="absolute left-[38%] top-[48%] h-4 w-4 rounded-full border-4 border-white bg-teal-600 shadow-lg" />
                    <div className="absolute left-[37%] top-[33%] rounded-xl  p-2">
                        <MapPin size={18} className="text-teal-700" />
                    </div>
                    <div className="absolute inset-x-3 bottom-3 rounded-xl bg-white/95 p-3 shadow-sm">
                        <div className="text-sm font-bold text-slate-800">
                            Explore workers nearby
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
                            <span>{numberofworkerclosetocustomerAria} {" "} available in {custonerCity}</span>
                            <ChevronRight size={14} className="transition group-hover:translate-x-1" />
                        </div>
                    </div>
                </button>
            </div>
            <div className="grid gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 xl:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <div className="text-sm font-bold text-slate-900">
                            Recent Bookings
                        </div>
                        <button
                            onClick={() => navigate("bookings")}
                            className="text-xs font-bold text-teal-700"
                        >
                            View all
                        </button>
                    </div>
                    <div className="divide-y divide-slate-100">
                    {demoBookings.slice(1, 4).map((booking) =>(
                        <button 
                            className="flex w-full items-center gap-3 py-3 text-left"
                            key={booking.id}
                            onClick={() => onOpenBooking(booking)}
                        >
                            <img
                                src={workersphoto}
                                alt={nameWorker}
                                className="h-9 w-9 rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-slate-800">
                                    {bookings.service}
                                </div>
                                <div className="mt-0.5 text-[10px] text-slate-400">
                                    {booking.worker.name}  {booking.date}
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-bold">{booking.price} DH</div>
                                <span
                                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold ${statusStyles[booking.status]}`}
                                >
                                    {booking.status}
                                </span>
                            </div>
                        </button>
                    ))}
                    </div>
                </div>
                

            </div>
        </div>

    );



}