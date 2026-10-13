import { useState } from "react";
import Icon from "../../../Home/Icon";
import { Logo } from "../../../Home/LandingPage"
import LocationButton from "./LocationButton";
import { BarChart3, Bell, BookOpen, ChevronDown, Edit3, Heart, HelpCircle, LayoutDashboard, LogOut, Map, MessageSquare, Search, Settings, Star, User, UsersRound, X, } from "lucide-react";

const navIthem = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Find Workers / Map", icon: Map },
    { id: "bookings", label: "My Bookings", icon: BookOpen },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: 2 }, // badge if notifiction tag
    { id: "favorites", label: "Favorite Workers", icon: Heart },
    { id: "reviews", label: "My Reviews", icon: Star },
    { id: "spending", label: "Spending & Activity", icon: BarChart3 },
    { id: "feedback", label: "Worker Feedback", icon: UsersRound },
    { id: "notifications", label: "Notifications", icon: Bell, badge: 3 },
    { id: "profile", label: "My Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "support", label: "Help & Support", icon: HelpCircle },
]


export default function CustomerDashboard (){

    const [active, setActive] = useState("dashboard");


    return (

        <div className="flex h-screen overflow-hidden bg-slate-50">
            <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-100 bg-white md:flex" >
                <div className="border-b border-slate-50 px-5 py-5">
                    <div className="flex items-center gap-2.5">
                        <Logo />
                    </div>
                    <div className="ml-0.5 mt-1 text-xs text-slate-400">Customer Portal</div>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700"> <LocationButton /></div>
                <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1" >
                    {navIthem.map(({id, label, icon: Icon, badge}) => 
                        <button
                            key={id}
                            onClick={() => go(id)}
                            className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                                active === id
                                ? "bg-teal-50 text-teal-700"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            }`}
                        >
                            {active === id && (
                                <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-teal-600" />
                            )}

                            <Icon size={16} />
                            <span> {label} </span>
                            { badge && (
                                <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                                {badge}
                                </span>
                            )}
                        </button>
                    )}
                </nav>
            </aside>

        </div>

    );

}