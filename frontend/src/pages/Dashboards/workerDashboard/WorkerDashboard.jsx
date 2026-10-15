
import { useState, useEffect } from "react";
import { Logo } from "../../../Home/LandingPage";
import {LayoutDashboard, Settings,Bell, Calendar, User} from "lucide-react"
import {CalendarSection} from "./sections/Calendar";
import {DashboardSection} from "./sections/Dashboard";
import {SettingSection} from "./sections/Setting";
import {ProfileSection} from "./sections/Profile";


export default function workerDashboard (){

    useEffect(() => {
      fetch("/api/worker/initialize", {
          method: "POST",
          credentials: "include"
      })
          .then(response => {
              if (!response.ok) {
                  console.error("Worker initialization failed");
              }
          })
          .catch(error => {
              console.error("Request failed:", error);
          });
    }, []);

    const sections = {
      dashboard: DashboardSection,
      calendar: CalendarSection,
      profile: ProfileSection,
      settings: SettingSection
    };
    const [availability, setAvailability]= useState(false);
    const [currentNav, setCurrenteNav]= useState('dashboard')

    const navItems = [
        { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        {id: 'calendar', icon: Calendar, label: 'Calendar'},
        {id: 'profile', icon: User, label: 'Profile'},
        { id: 'settings', icon: Settings, label: 'Settings'}
    ];

    return (
    <div className="h-screen flex bg-slate-50 overflow-hidden">  
    <aside className="w-56 bg-white border-r border-slate-100 flex flex-col shrink-0">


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
            <button type="button" onClick={() => setCurrenteNav('profile')}>
                <img
                    src="https://avatars.githubusercontent.com/u/186235835?s=400&u=f7d9e443d252224f1260ad50af9d437f581cb224&v=4"
                    alt="Profile"
                    className="w-9 h-9 rounded-full object-cover border-2 border-amber-300"
                />
            </button>
          </div>
        </div>

        <div className="p-6">
          {(() => {
            const Section = sections[currentNav];
            return <Section />;
          })()}
         </div>

       </main>
    </div>  

    );

}