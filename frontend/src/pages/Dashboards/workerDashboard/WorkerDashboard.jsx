
import { useState, useEffect } from "react";

import {LayoutDashboard, Settings,Bell, Briefcase, Calendar, User, DollarSign, LogOut, Star, ChevronDown, MessageSquare} from "lucide-react"
import { Logo } from "../../../Home/LandingPage";

import {CalendarSection} from "./sections/Calendar";
import {DashboardSection} from "./sections/Dashboard";
import {SettingSection} from "./sections/Setting";
import {ProfileSection} from "./sections/Profile";
import {EarningSection} from "./sections/Earnings";
import {JobsSection} from "./sections/Jobs";
import {ReviewsSection} from "./sections/Reviews";
import {MessageSection} from "./sections/Messages";
import {NotVerified} from "./sections/NotVerified";

import {meApi} from "./apis/meApi";
import {getPortfolio} from "./apis/portfolioApi";
import {earningsApi} from "./apis/earningsApi";
import {jobsApi} from "./apis/jobsApi";
import {getFormattedJobs} from "./apis/allJobsApi";

import defaultAvatar from "../../../assets/images/default.jpg";

export default function workerDashboard (){

    const handleLogout = async () => {
      try {
          await fetch("/api/auth/logout", {
              method: "POST",
              credentials: "include"
          });
      }
      finally {
          window.location.href = "/";
      }
    };


    
    const sections = {
      dashboard: DashboardSection,
      jobs: JobsSection,
      calendar: CalendarSection,
      profile: ProfileSection,
      earnings: EarningSection,
      settings: SettingSection,
      reviews: ReviewsSection,
      messages: MessageSection
    };
    
    const [profileOpen, setProfileOpen] = useState(false);
    const [availability, setAvailability]= useState(false);
    const [currentNav, setCurrenteNav]= useState('dashboard');
    const [profile, setProfile, isLoading] = meApi();
    const [allJobs, setAllJobs] = useState([]);

    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { id: 'jobs', icon: Briefcase, label: 'Jobs' },
        {id: 'calendar', icon: Calendar, label: 'Calendar'},
        {id: 'messages', icon: MessageSquare, label: 'Messages'},
        {id: 'reviews', icon: Star, label: 'Reviews'},
        { id: 'earnings', icon: DollarSign, label: 'Earnings'},
        {id: 'profile', icon: User, label: 'Profile'},
        // { id: 'settings', icon: Settings, label: 'Settings'}
    ];

    const handleAvailabilityChange = async () => {
      try {
        const response = await fetch(`/api/worker/profile/availablity?avaiable=${!availability}`, {
          method: "PUT",
          credentials: "include",
          headers: {
              "Content-Type": "application/json"
          },
          body: JSON.stringify({ available: !availability })
        });
        if (!response.ok) {
          throw new Error("Failed to update availability");
        }
      } catch (error) {
        console.error(error);
      }
      setAvailability(!availability);
    };

    const jobsData = jobsApi();
    const dataEarning = earningsApi();
        useEffect(() => {
            const fetchJobs = async () => {
                const data = await getFormattedJobs();
                setAllJobs(data);
            };
        
            fetchJobs();
        }, []);

    const avatar =  profile?.avatar ? `/api/worker/profile/avatar/${profile.avatar}` : defaultAvatar;
    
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

    if (profile.verified !== "VERIFIED"){
      return <NotVerified status={profile.verified} />;
    }

    return (
    <div className="h-screen flex bg-slate-50 overflow-hidden">  
    
    <aside className="hidden md:flex w-56 bg-white border-r border-slate-100 flex-col shrink-0">


            {/* Logo */}

        <div className="px-5 py-5 border-b border-slate-50">
             <Logo />
        </div>


        {/* Availability toggle */}

        
        <div className="mx-3 my-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-700">Available now</span>
            <div onClick={() => handleAvailabilityChange()}
              className={`relative w-9 h-5 rounded-full transition-colors cursor-pointer ${availability ? 'bg-amber-600' : 'bg-slate-300'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${availability ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
          </div>
          <p className={`text-[10px] ${availability ? 'text-amber-600' : 'text-slate-400'}`}>
            {availability ? 'Customers can find you on the map' : 'You are not visible on the map'}
          </p>
        </div>

        {/* Nav */}

        <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto ">
          {navItems.map(({ id, icon: Icon, label}) => (
            <button key={id} onClick={() => setCurrenteNav(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all relative ${
                currentNav === id ? 'bg-amber-50 text-amber-500' : 'text-amber-500 hover:bg-amber-50 hover:text-amber-500'
              }`}>
              {currentNav === id && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-amber-600 rounded-r" />}
              <Icon size={16} />
              <span>{label}</span>
              
            </button>
          ))}
        </nav>

        
        <div className="p-1 border-t border-slate-100">
          <div className="flex items-center gap-2.5 p-2">
            <img src={avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-800 truncate">{profile.firstname} {" "} {profile.lastname}</div>
              <div className="text-[10px] text-slate-400">{profile.profession} · ⭐ {profile.rating} </div>
            </div>
            <button
                onClick={handleLogout}
                className="text-slate-400 hover:text-slate-600"
              >
                <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>

       <main className="flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-3.5 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-slate-900">Good morning, Taha 👋</h1>
            <p className="text-xs text-slate-400">Here's what's happening today !</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative w-9 h-9 rounded-xl hover:bg-slate-50 flex items-center justify-center text-slate-500">
              <Bell size={18} />
              <div className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full" />
            </button>
             <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50"><img src={avatar} alt="Customer profile" className="w-9 h-9 rounded-full object-cover border-2 border-amber-300" /><ChevronDown size={14} className="text-slate-400" /></button>
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
                  <div className="border-b border-slate-100 p-4"><div className="flex gap-3"><img src={avatar} className="h-12 w-12 rounded-full object-cover" /><div>
                    <div className="text-sm font-bold">{profile.firstname} {" "} {profile.lastname}</div>
                    <p className="text-[10px] text-slate-400">{profile.email}</p>
                    <span className={profile.verified ? "mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700" : "mt-1 inline-block rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-700"}>{profile.verified ? "Verified account" : "Not Verified"}</span></div></div></div>
                  <div className="p-2">{[["Dashboard", "dashboard", LayoutDashboard], ["Jobs", "jobs", Briefcase], ["Calendar ", "calendar", Calendar],["Messages ", "messages", MessageSquare], ["Revies ", "reviews", Star], ["Earnings ", "earnings", DollarSign], ["Profile", "profile", User] ,].map(([label, page, Icon]) => { const MenuIcon = Icon; return<button key={label} onClick={() => { setCurrenteNav(page);  setProfileOpen(false); }}className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"><MenuIcon size={14} />{label}
            </button>; })}
          </div>
          <div className="border-t border-slate-100 p-2"><button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"><LogOut size={14} />Log Out</button></div></div>
              )}
          </div>
        </div>

        <div className="p-6">
          {(() => {
            const Section = sections[currentNav];
            return <Section profile={profile} setProfile={setProfile} jobsData={jobsData} dataEarning={dataEarning} allJobs={allJobs} />;
          })()}
         </div>

       </main>
    </div>  

    );

}