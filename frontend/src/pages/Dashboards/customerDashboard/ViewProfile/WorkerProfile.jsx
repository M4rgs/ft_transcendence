import { useState, useEffect } from "react";
import { ArrowLeft, Award, CalendarDays, Check, ChevronRight, Heart, Languages, MapPin, MessageSquare, Share2, ShieldCheck, Star, Wrench } from "lucide-react";
import { Logo } from "../../../../Home/LandingPage";
import customerService from "../services/customerService";
import defaultAvatar from "../../../../assets/images/default.jpg";




const portfolio = [
  {
    title: "Residential repair",
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=640&h=420&fit=crop&auto=format",
  },
  {
    title: "Apartment installation",

    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=640&h=420&fit=crop&auto=format",
  },
  {
    title: "Safety upgrade",
    image:
      "https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?w=640&h=420&fit=crop&auto=format",
  },
];


const reviews = [
  {
    name: "Salma Bennis",
    service: "Home repair",
    date: "18 May 2026",
    rating: 5,
    text: "Very professional, punctual and careful. The issue was explained clearly before the repair started.",
  },
  {
    name: "Omar Tazi",
    service: "New installation",
    date: "9 May 2026",
    rating: 5,
    text: "Excellent communication and clean work. The final price matched the estimate.",
  },
  {
    name: "Nadia Alaoui",
    service: "Safety inspection",
    date: "27 April 2026",
    rating: 4,
    text: "Arrived on time and provided useful recommendations. I would book this worker again.",
  },
]


function ActionButton({
  children,
  onClick,
  primary,
  className = "",
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
        primary
          ? "bg-teal-700 !text-white hover:bg-teal-800"
          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}


function TrustMetric({
  icon: Icon,
  value,
  label,
  note,
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
        <Icon size={17} />
      </div>
      <div className="mt-3 text-xl font-bold text-slate-900">{value}</div>
      <div className="mt-0.5 text-xs font-semibold text-slate-600">{label}</div>
      <p className="mt-1 text-[10px] text-slate-400">{note}</p>
    </div>
  );
}

export default function WorkerProfile({worker, onBack,  onBook, onChat}){
    
    // send the favorite worker to backend !!! the icon heart is the one that will add the favorite to the table of favorites 


    const [favorite, setFavorite] = useState(false);
    const [activeTab, setActiveTab] = useState("Overview");

    const [favoriteLoading, setFavoriteLoading] = useState(false);



    useEffect(() => {
        let isMounted = true;
        if (worker && worker.id) {
            customerService.getFavorites()
                .then((data) => {
                    if (isMounted && data && Array.isArray(data.favorites)) {
                        const isFav = data.favorites.some(
                            (f) => String(f.workerId) === String(worker.id)
                        );
                        setFavorite(isFav);
                    }
                })
                .catch(() => {});
        }
        return () => {
            isMounted = false;
        };
    }, [worker?.id]);

    const handleFavorite = async () => {
        if (favoriteLoading) 
            return;

        setFavoriteLoading(true);

        try {
            if (favorite) {
                await customerService.removeFavorite(worker.id);
                setFavorite(false);
            } else {
                await customerService.addFavorite(worker.id);
                setFavorite(true);
            }
        } catch (error) {
            console.error("Failed to update favorites:", error);
        } finally {
            setFavoriteLoading(false);
        }
    };


    const ratingStats = worker.ratingStats;

    const ratingBars = [5, 4, 3, 2, 1].map((star) => {

        const count = ratingStats.distribution[star] ?? 0;

        const percentage = Number(ratingStats.totalReviews) > 0 
                ? (count / ratingStats.totalReviews ) * 100
                : 0;
        return { star, count, percentage };
    })

    const availableSlots = worker.availableSlots ?? [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

    const availabilityByDay = [0, 1, 2].map((offset) => {
        const date = new Date(today);
        date.setDate(today.getDate() + offset);

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const dayOfMonth = String(date.getDate()).padStart(2, "0");

        const dateKey = `${year}-${month}-${dayOfMonth}`;
        

        const slots = availableSlots
            .filter((slot) => slot.start.startsWith(dateKey))
            .sort((a, b) => a.start.localeCompare(b.start));

        let day;

        if (offset === 0) {
            day = "Today";
        } else if (offset === 1) {
            day = "Tomorrow";
        } else {
            day = date.toLocaleDateString("en-US", {
                weekday: "long",
            });
        }

        const time = slots.length > 0
            ? `${slots[0].start.slice(11, 16)} - ${slots[slots.length - 1].end.slice(11, 16)}`
            : "Not available";

        return { day, time };
    });

    return (
        <div
            className="min-h-screen bg-slate-50"
        >
            <header className="sticky top-0 z-30 border-b border-slate-100 bg-white">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
                    <button
                        onClick={onBack}
                        className="flex h-9 w-9 items-center justify-center rounded-xl !text-slate-500 hover:bg-slate-50"
                        aria-label="Back to worker discovery"
                    >
                        <ArrowLeft size={17} />
                    </button>
                    <div className="border-b border-slate-50">
                        <div className="flex items-center gap-2.5">
                            <Logo />
                        </div>
                        <div>
                            <div className="ml-0.5 mt-1 text-xs text-slate-400">Trusted worker profile</div>
                        </div>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        <button
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                            aria-label="Share worker profile"
                        >
                            <Share2 size={16} />
                        </button>
                        <button
                            onClick={handleFavorite}
                            disabled={favoriteLoading}
                            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                            favorite
                            ? "border-red-100 bg-red-50 text-red-500"
                            : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
                        >
                            <Heart size={16} fill={favorite ? "currentColor" : "none"} />
                        </button>
                    </div>
                </div>
            </header> 

            <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
                <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white">
                    <div className="h-28 bg-gradient-to-r from-teal-800 via-teal-700 to-teal-600 sm:h-36" />
                    <div className="px-5 pb-6 sm:px-7">
                        <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end">
                            <div className="relative w-fit">
                                <img
                                    src={worker.avatar}
                                    alt={worker.name}
                                    className="h-24 w-24 rounded-3xl border-4 border-white object-cover shadow-lg sm:h-28 sm:w-28"
                                />
                                <span
                                    className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-white ${
                                    worker.available ? "bg-emerald-500" : "bg-slate-400"
                                    }`}
                                />
                            </div>
                            <div className="min-w-0 flex-1 pb-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="text-2xl font-bold text-slate-900">{worker.name}</div>
                                    {worker.isVerified && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold text-teal-700">
                                        <ShieldCheck size={12} />
                                        Verified Professional
                                    </span>
                                    )}
                                </div>
                                <div className="mt-1 text-sm font-semibold text-teal-700">
                                    {worker.profession}
                                </div>
                                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <MapPin size={13} />
                                        {worker.location}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Wrench size={13} />
                                        {worker.experience} years experience
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Languages size={13} />
                                        Arabic, French, English
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <ActionButton onClick={onChat}>
                                    <MessageSquare size={14} />
                                    Message
                                </ActionButton>
                                <ActionButton primary onClick={onBook}>
                                    <CalendarDays size={14} />
                                    Book Now
                                </ActionButton>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                    <TrustMetric
                        icon={Star}
                        value={`${worker.rating} / 5`}
                        label="Customer Rating"
                        note={`Based on ${worker.reviews} reviews`}
                    />
                    <TrustMetric
                        icon={ShieldCheck}
                        value={`${worker.reliability}%`}
                        label="Reliability"
                        note="Completion, punctuality and no-shows"
                    />
                    <TrustMetric
                        icon={Check}
                        value={String(worker.jobsCompleted)}
                        label="Jobs Completed"
                        note="Verified MOQAF bookings"
                    />
                </section>
                <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
                    <div className="space-y-5">
                        <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
                            {["Overview", "Portfolio", "Reviews"].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`min-w-28 flex-1 rounded-lg px-4 py-2.5 text-xs font-bold transition ${
                                        activeTab === tab
                                        ? "bg-white text-teal-700 shadow-sm"
                                        : "text-slate-500"
                                    }`}
                                >
                                {tab}
                                {tab === "Reviews" ? ` (${worker.reviews})` : ""}
                                </button>
                            ))}
                        </div>

                        {activeTab === "Overview" && (
                            <>
                                <section className="rounded-2xl border border-slate-100 bg-white p-5">
                                    <div className="text-base font-bold text-slate-900">About</div>
                                    <p className="mt-3 text-sm leading-7 text-slate-600">
                                        {worker.about}
                                    </p>
                                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                        {worker.skills.map(({id, skill}) => (
                                            <div
                                                key={id}
                                                className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-600"
                                            >
                                                <Check size={13} className="text-teal-600" />
                                                {skill}
                                            </div>
                                        ))}
                                    </div>
                                </section>
                                <section className="rounded-2xl border border-slate-100 bg-white p-5">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-base font-bold text-slate-900">Recent Work</div>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Selected completed projects
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setActiveTab("Portfolio")}
                                            className="flex items-center gap-1 text-xs font-bold text-teal-700"
                                        >
                                            View portfolio
                                            <ChevronRight size={13} />
                                        </button>
                                    </div>
                                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                        {portfolio.map((project) => (
                                        <button
                                            key={project.title}
                                            onClick={() => setActiveTab("Portfolio")}
                                            className="overflow-hidden rounded-xl border border-slate-100 text-left"
                                        >
                                            <img
                                                src={project.image}
                                                alt={project.title}
                                                className="h-32 w-full object-cover"
                                            />
                                            <div className="p-3">
                                                <div className="text-xs font-bold">{project.title}</div>
                                                <div className="mt-1 text-[10px] text-slate-400">
                                                    {project.detail}
                                                </div>
                                            </div>
                                        </button>
                                        ))}
                                    </div>
                                </section>
                            </>
                        )}
                        {activeTab === "Portfolio" && (
                            <section className="rounded-2xl border border-slate-100 bg-white p-5">
                                <div className="text-base font-bold">Project Portfolio</div>
                                    <p className="mt-1 text-xs text-slate-400">
                                        Illustrative examples of this professional’s recent work.
                                    </p>
                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                    {[...portfolio, ...portfolio.slice(0, 1)].map((project, index) => (
                                        <div
                                            key={`${project.title}-${index}`}
                                            className="overflow-hidden rounded-2xl border border-slate-100"
                                        >
                                        <img
                                            src={project.image}
                                            alt={project.title}
                                            className="h-52 w-full object-cover"
                                        />
                                        <div className="p-4">
                                            <div className="text-sm font-bold">{project.title}</div>
                                            <div className="mt-1 text-xs text-slate-400">{project.detail}</div>
                                        </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {activeTab === "Reviews" && (
                            <section className="space-y-3">
                                <div className="rounded-2xl border border-slate-100 bg-white p-5">
                                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                    <div>
                                    <div className="text-4xl font-bold text-slate-900">
                                        {worker.rating}
                                    </div>
                                    <div className="mt-1 text-sm text-amber-500">★★★★★</div>
                                    <p className="mt-1 text-[10px] text-slate-400">
                                        {worker.ratingStats.totalReviews} verified reviews
                                    </p>
                                    </div>
                                    <div className="flex-1 space-y-2">
                                    {ratingBars.map(({star, count,  percentage}) => (
                                        <div key={star} className="flex items-center gap-2">
                                        <span className="w-7 text-[10px] text-slate-500">
                                            {star} star
                                        </span>
                                        <div className="h-2 flex-1 rounded-full bg-slate-100">
                                            <div
                                            className="h-full rounded-full bg-amber-400"
                                            style={{ width: `${percentage > 100 ? 100: percentage}%` }}
                                            />
                                        </div>
                                        <span className="w-7 text-right text-[10px] text-slate-400">
                                            {Number(percentage).toFixed(0) > 100 ? 100 : Number(percentage).toFixed(0)}%
                                        </span>
                                        </div>
                                    ))}
                                    </div>
                                </div>
                                </div>
                                {reviews.map((review) => (
                                <div
                                    key={review.name}
                                    className="rounded-2xl border border-slate-100 bg-white p-5"
                                >
                                    <div className="flex items-start gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 text-sm font-bold text-teal-700">
                                        {review.name.charAt(0)}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                        <div className="text-sm font-bold">{review.name}</div>
                                        <span className="text-xs text-amber-500">
                                            {"★".repeat(review.rating)}
                                        </span>
                                        <span className="text-[10px] text-slate-400">
                                            {review.date}
                                        </span>
                                        </div>
                                        <div className="mt-1 text-[10px] font-semibold text-teal-700">
                                        {review.service} · Verified booking
                                        </div>
                                        <p className="mt-3 text-sm leading-6 text-slate-600">
                                        {review.text}
                                        </p>
                                    </div>
                                    </div>
                                </div>
                                ))}
                            </section>
                        )}
                    </div>

                    <aside className="space-y-4">
                        <section className="rounded-2xl border border-slate-100 bg-white p-5">
                            <div className="flex items-center justify-between">
                                <div className="text-sm font-bold">
                                   Availability 
                                </div>
                                <span
                                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold
                                        ${worker.available ? "bg-emerald-50 text-emerald-700" : 
                                            "bg-slate-100 text-slate-600"
                                        }
                                    `}
                                >
                                    {worker.available ? "Available now" : "Currently busy"}
                                </span>
                            </div>
                            <div className="mt-4 space-y-3">
                                {availabilityByDay.map(({ day, time }) => ( 
                                    <div
                                        key={day}
                                        className="flex items-center justify-between rounded-xl bg-slate-50 p-3 text-xs"
                                    >
                                        <span className="font-semibold text-slate-600">
                                            {day}
                                        </span>

                                        <span className="text-slate-500">
                                            {time}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <ActionButton primary onClick={onBook} className="mt-4 w-full">
                                Check Availability
                            </ActionButton>
                        </section>
                        <section className="rounded-2xl border border-slate-100 bg-white p-5">
                            <div className="text-sm font-bold">Pricing</div>
                            <div className="mt-4 rounded-xl bg-teal-50 p-4">
                                <div className="text-[10px] font-semibold uppercase tracking-wide text-teal-600">
                                    Typical price range
                                </div>
                                <div className="mt-1 text-2xl font-bold text-teal-800">
                                    {worker.Minimumprice}-{worker.Maximumprice}
                                </div>
                                <p className="mt-1 text-[10px] text-teal-600">
                                    Final price depends on the job scope and materials.
                                </p>
                            </div>
                            <div className="mt-4 space-y-3 text-xs">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Call-out estimate</span>
                                <   b>From {worker.Calloutestimate} DH</b>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Emergency service</span>
                                    <b>From {worker.EmergencyService} DH</b>
                                </div>
                            </div>
                        </section>
                         <section className="rounded-2xl border border-slate-100 bg-white p-5">
                            <div className="flex items-center gap-2 text-sm font-bold">
                            <Award size={16} className="text-teal-700" />
                            Verification
                            </div>
                            <div className="mt-4 space-y-3">
                            {[
                                "Identity verified",
                                "Phone number verified",
                                "Professional details reviewed",
                                "Payment profile confirmed",
                            ].map((item) => (
                                <div key={item} className="flex items-center gap-2 text-xs text-slate-600">
                                <Check size={13} className="text-emerald-600" />
                                {item}
                                </div>
                            ))}
                            </div>
                        </section>
                        <section className="rounded-2xl bg-slate-900 p-5 text-white">
                            <div className="text-sm font-bold">Need to ask a question?</div>
                            <p className="mt-2 text-xs leading-5 text-slate-400">
                                Message {worker.name.split(" ")[0]} before booking to confirm service details.
                            </p>
                            <div className="mt-4 grid grid-cols-1 gap-1">
                                <button
                                    onClick={onChat}
                                    className="flex items-center justify-center gap-1 rounded-xl bg-white/10 px-3 py-2.5 text-xs font-bold hover:bg-white/15"
                                >
                                    <MessageSquare size={13} />
                                    Message
                                </button>
                            </div>
                        </section>
                    </aside>
                </div>
            </main>
        </div>
        
    );


}