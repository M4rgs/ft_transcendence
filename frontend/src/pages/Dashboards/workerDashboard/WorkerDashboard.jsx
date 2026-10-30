
import { useState, useEffect } from "react";
import { Logo } from "../../../Home/LandingPage";
import {LayoutDashboard, Settings,Bell, Calendar, User, DollarSign, LogOut, ChevronDown, MenuIcon, Edit3, BookOpen, BarChart3, HelpCircle} from "lucide-react"
import {CalendarSection} from "./sections/Calendar";
import {DashboardSection} from "./sections/Dashboard";
import {SettingSection} from "./sections/Setting";
import {ProfileSection} from "./sections/Profile";
import {EarningSection} from "./sections/Earnings";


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
  
    const updateProfile = (updatedValues) => {
      setProfile(prev => ({
        ...prev,
        ...updatedValues
      }));
    };

    
    const sections = {
      dashboard: DashboardSection,
      calendar: CalendarSection,
      profile: ProfileSection,
      earnings: EarningSection,
      settings: SettingSection
    };
    
    const [profileOpen, setProfileOpen] = useState(false);
    const [availability, setAvailability]= useState(false);
    const [currentNav, setCurrenteNav]= useState('dashboard');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        {id: 'calendar', icon: Calendar, label: 'Calendar'},
        {id: 'profile', icon: User, label: 'Profile'},
        { id: 'earnings', icon: DollarSign, label: 'Earnings'},
        { id: 'settings', icon: Settings, label: 'Settings'}
    ];

    const avatar = "https://avatars.githubusercontent.com/u/186235835?s=400&u=f7d9e443d252224f1260ad50af9d437f581cb224&v=4";

    const [profile, setProfile] = useState({firstname: "", lastname: "", phone: "", primarySkills: "", location: "", experience: 0, completedJobs: 0, rating: 0, minimumRate: 0,  maximumRate: 0, emergencyPrice:0, verified:false});

    useEffect(() => {
        fetch("/api/worker/profile/me", {
            method: "GET",
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch profile");
                }
                return response.json();
            })
            .then(data => {
                setProfile({
                    firstname: data.firstName,
                    lastname: data.lastName,
                    phone: data.phone,
                    profession: data.profession,
                    primarySkills: data.primarySkills,
                    location: data.location,
                    experience: data.experience,
                    completedJobs: data.completedJobs,
                    rating: data.rating,
                    minimumRate: data.minimumRate,
                    maximumRate: data.maximumRate,
                    emergencyPrice: data.emergencyPrice,
                    verified: data.verified,
                });
            })
            .catch(error => {
                console.error("Request failed:", error);
            });
    }, []);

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
            <div onClick={() => setAvailability(!availability)}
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
              <div className="text-xs font-bold text-slate-800 truncate">Taha Mounir</div>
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
                  <div className="border-b border-slate-100 p-4"><div className="flex gap-3"><img src={avatar} className="h-12 w-12 rounded-full object-cover" /><div><div className="text-sm font-bold">Taha Mounir</div><p className="text-[10px] text-slate-400">itstaha0000@gmail.com</p><span className={profile.verified ? "mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700" : "mt-1 inline-block rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold text-red-700"}>{profile.verified ? "Verified account" : "Not Verified"}</span></div></div></div>
                  <div className="p-2">{[["Profile", "profile", User], ["Settings", "settings", Settings], ].map(([label, page, Icon]) => { const MenuIcon = Icon; return<button key={label} onClick={() => { setCurrenteNav(page);  setProfileOpen(false); }}className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"><MenuIcon size={14} />{label}
            </button>; })}
          </div>
          <div className="border-t border-slate-100 p-2"><button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"><LogOut size={14} />Log Out</button></div></div>
              )}
          </div>
        </div>

        <div className="p-6">
          {(() => {
            const Section = sections[currentNav];
            return <Section profile={profile} updateProfile={updateProfile}/>;
          })()}
         </div>

       </main>
    </div>  

    );

}