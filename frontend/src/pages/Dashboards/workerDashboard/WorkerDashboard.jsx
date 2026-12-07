
import { useEffect, useRef, useState } from "react";
import {
    LayoutDashboard, Settings, Bell, Briefcase, Calendar, User,
    DollarSign, LogOut, Star, ChevronDown, MessageSquare
} from "lucide-react";
import { Logo } from "../../../Home/LandingPage";

import { CalendarSection } from "./sections/Calendar";
import { DashboardSection } from "./sections/Dashboard";
import { ProfileSection } from "./sections/Profile";
import { EarningSection } from "./sections/Earnings";
import { JobsSection } from "./sections/Jobs";
import { ReviewsSection } from "./sections/Reviews";
import { MessageSection } from "./sections/Messages";
import { NotVerified } from "./sections/NotVerified";

import { meApi } from "./apis/meApi";
import { earningsApi } from "./apis/earningsApi";
import { jobsApi } from "./apis/jobsApi";

import defaultAvatar from "../../../assets/images/default.jpg";

export default function WorkerDashboard() {

    const handleLogout = async () => {
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } finally {
            window.location.href = "/";
        }
    };

    const sections = {
        dashboard: DashboardSection,
        jobs: JobsSection,
        calendar: CalendarSection,
        profile: ProfileSection,
        earnings: EarningSection,
        reviews: ReviewsSection,
        messages: MessageSection
    };

    const [profileOpen, setProfileOpen] = useState(false);
    const profileMenuRef = useRef(null);
    const [savingAvailability, setSavingAvailability] = useState(false);
    const [availabilityError, setAvailabilityError] = useState("");
    const [currentNav, setCurrenteNav] = useState("dashboard");
    const [profile, setProfile, isLoading] = meApi();
    const availability = profile?.available ?? false;
    const [selectedClientId, setSelectedClientId] = useState(null);
    const [tab, setTab] = useState("All");
    const [selectedEarningsYear, setSelectedEarningsYear] = useState(() => new Date().getFullYear());

    useEffect(() => {
        function closeOnOutsideClick(event) {
            if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        }

        document.addEventListener("mousedown", closeOnOutsideClick);
        return () => document.removeEventListener("mousedown", closeOnOutsideClick);
    }, []);

    const navItems = [
        { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { id: "jobs", icon: Briefcase, label: "Jobs" },
        { id: "calendar", icon: Calendar, label: "Calendar" },
        { id: "messages", icon: MessageSquare, label: "Messages" },
        { id: "reviews", icon: Star, label: "Reviews" },
        { id: "earnings", icon: DollarSign, label: "Earnings" },
        { id: "profile", icon: User, label: "Profile" }
    ];

    const mobileNavItems = navItems.filter(item => item.id !== "profile");


    const handleAvailabilityChange = async () => {
        const nextAvailability = !availability;
        setSavingAvailability(true);
        setAvailabilityError("");

        try {
            const response = await fetch(`/api/worker/profile/availablity?avaiable=${nextAvailability}`, {
                method: "PUT",
                credentials: "include",
            });

            if (!response.ok) throw new Error("Failed to update availability");

            setProfile((current) => ({ ...current, available: nextAvailability }));
        } catch {
            setAvailabilityError("Couldn’t update availability. Please try again.");
        } finally {
            setSavingAvailability(false);
        }
    };

    const jobsData = jobsApi();
    const dataEarning = earningsApi(selectedEarningsYear);

    if (isLoading || !profile) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                    <span className="text-sm font-medium text-slate-600">Loading your profile...</span>
                </div>
            </div>
        );
    }

    if (profile.verified !== "VERIFIED")
        return <NotVerified status={profile.verified} />;

    return (
        <div className="h-screen flex bg-slate-50 overflow-hidden">

            {/* Desktop Sidebar */}
            <aside className="hidden md:flex w-56 bg-white border-r border-slate-100 flex-col shrink-0">

                <div className="px-5 py-5 border-b border-slate-50">
                    <Logo color="amber" />
                    <div className="ml-0.5 mt-1 text-xs text-slate-400">
                        Worker Portal
                    </div>
                </div>

                {/* Availability */}
                <div className="mx-3 my-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-700">Available now</span>
                        <button
                            type="button"
                            role="switch"
                            aria-label="Available now"
                            aria-checked={availability}
                            disabled={savingAvailability}
                            onClick={handleAvailabilityChange}
                            className={`relative w-9 h-5 rounded-full transition-colors disabled:opacity-60 ${availability ? "bg-amber-600" : "bg-slate-300"}`}
                        >
                            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${availability ? "translate-x-4" : "translate-x-0.5"}`} />
                        </button>
                    </div>
                    <p className={`text-[10px] ${availability ? "text-amber-600" : "text-slate-400"}`}>
                        {availability ? "Customers can find you on the map" : "You are not visible on the map"}
                    </p>
                    {availabilityError && <p role="alert" className="mt-1 text-xs text-red-600">{availabilityError}</p>}
                </div>

                {/* Desktop Navigation */}
                <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
                    {navItems.map(({ id, icon: Icon, label }) => (
                        <button
                            key={id}
                            onClick={() => setCurrenteNav(id)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                                currentNav === id
                                    ? "bg-amber-50 text-amber-600"
                                    : "text-amber-500 hover:bg-amber-50"
                            }`}
                        >
                            {currentNav === id && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-amber-600 rounded-r" />
                            )}
                            <Icon size={16} />
                            <span>{label}</span>
                        </button>
                    ))}
                </nav>

                {/* Desktop Profile */}
                <div className="p-1 border-t border-slate-100">
                    <div className="flex items-center gap-2.5 p-2">
                        <img
                            src={profile?.avatar || defaultAvatar}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-800 truncate">
                                {profile.firstname} {profile.lastname}
                            </div>
                            <div className="text-[10px] text-slate-400">
                                {profile.profession} · ⭐ {profile.rating}
                            </div>
                        </div>
                        <button onClick={handleLogout} className="text-slate-400 hover:text-slate-600">
                            <LogOut size={14} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 min-w-0 overflow-y-auto pb-20 md:pb-0">

                {/* Header */}
                <div className="sticky top-0 z-20 bg-white border-b border-slate-100 px-4 md:px-6 py-3.5 flex items-center justify-between">

                    <div>
                        <h1 className="font-bold text-slate-900 text-sm md:text-base">
                            Good morning, Taha 👋
                        </h1>
                        <p className="text-xs text-slate-400">
                            Here's what's happening today!
                        </p>
                    </div>

                    <div className="flex items-center gap-2 md:gap-3">

                        

                        <div className="relative" ref={profileMenuRef}>
                            <button
                                onClick={() => setProfileOpen(!profileOpen)}
                                className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50"
                            >
                                <img
                                    src={profile?.avatar || defaultAvatar}
                                    alt="Worker profile"
                                    className="w-9 h-9 rounded-full object-cover border-2 border-amber-300"
                                />
                                <ChevronDown size={14} className="text-slate-400" />
                            </button>

                            {profileOpen && (
                                <div className="absolute right-0 top-full mt-2 w-64 z-50 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
                                
                                    {/* Profile */}
                                    <div className="border-b border-slate-100 p-4">
                                        <div className="flex items-center gap-3">
                                            <img
                                                src={profile?.avatar || defaultAvatar}
                                                className="h-11 w-11 rounded-full object-cover"
                                                alt=""
                                            />
                                            <div className="min-w-0">
                                                <div className="text-sm font-bold text-slate-800 truncate">
                                                    {profile.firstname} {profile.lastname}
                                                </div>
                                                <p className="text-[10px] text-slate-400 truncate">
                                                    {profile.email}
                                                </p>
                                                <span className="text-[9px] font-bold text-emerald-700">
                                                    Verified account
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-2">

                                        {/* Profile button */}
                                        <button
                                            onClick={() => {
                                                setCurrenteNav("profile");
                                                setProfileOpen(false);
                                            }}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                        >
                                            <User size={15} />
                                            My Profile
                                        </button>
                                          
                                        {/* Availability */}
                                        <button
                                            type="button"
                                            role="switch"
                                            aria-label="Available now"
                                            aria-checked={availability}
                                            disabled={savingAvailability}
                                            onClick={handleAvailabilityChange}
                                            className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 hover:bg-slate-50 disabled:opacity-60"
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${availability ? "bg-amber-500" : "bg-slate-400"}`} />
                                                <span className="text-xs font-semibold text-slate-600">
                                                    {availability ? "Available" : "Unavailable"}
                                                </span>
                                            </div>
                                          
                                            <div className={`relative w-9 h-5 rounded-full transition-colors ${availability ? "bg-amber-600" : "bg-slate-300"}`}>
                                                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${availability ? "translate-x-4" : "translate-x-0.5"}`} />
                                            </div>
                                        </button>
                                        {availabilityError && <p role="alert" className="px-3 text-xs text-red-600">{availabilityError}</p>}
                                          
                                    </div>
                                          
                                    {/* Logout */}
                                    <div className="border-t border-slate-100 p-2">
                                        <button
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                                        >
                                            <LogOut size={15} />
                                            Log Out
                                        </button>
                                    </div>
                                          
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Dashboard Content */}
                <div className="p-4 md:p-6">
                    {(() => {
                        const Section = sections[currentNav];
                        return (
                            <Section
                                profile={profile}
                                setProfile={setProfile}
                                tab={tab}
                                setTab={setTab}
                                selectedClientId={selectedClientId}
                                setSelectedClientId={setSelectedClientId}
                                jobsData={jobsData}
                                dataEarning={dataEarning}
                                selectedEarningsYear={selectedEarningsYear}
                                setSelectedEarningsYear={setSelectedEarningsYear}
                                setCurrenteNav={setCurrenteNav}
                            />
                        );
                    })()}
                </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 z-50 flex md:hidden items-center justify-around border-t border-slate-100 bg-white px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
                {mobileNavItems.map(({ id, icon: Icon, label }) => (
                    <button
                        key={id}
                        onClick={() => setCurrenteNav(id)}
                        className={`flex flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors ${
                            currentNav === id
                                ? "text-amber-700"
                                : "text-slate-400 hover:text-amber-600"
                        }`}
                    >
                        <Icon size={19} />
                        <span className="text-[9px] font-semibold">{label}</span>
                    </button>
                ))}
            </nav>

        </div>
    );
}
