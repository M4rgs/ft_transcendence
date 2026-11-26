import { useNavigate } from "react-router-dom";
import {Search, Bell, ChevronDown, User, Heart,  Edit3, BookOpen, BarChart3, LogOut,  Settings, HelpCircle, FastForward} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { Logo } from "../../../../Home/LandingPage";
// import { useNotifications } from "../Notifications/hooks/useNotifications";
import defaultAvatar from "../../../../assets/images/default.jpg";




export default function Header ({ go, unreadCount, customerProfile }){

    const [ search, setSearch ] = useState("");
    const [ profileOpen, setProfileOpen ] = useState(null);
    const [ LogoutOpen ,setLogoutOpen ] = useState(false);
    const [ Result, setResult ] = useState("");
    const [ Error , setError ] = useState("");
    const [EditProfileRequested, setEditProfileRequested] = useState(false);
    const navigate = useNavigate();
    const menuRef = useRef(null);



    const customerPhoto = customerProfile?.personalInfo?.photo
            ? `/api/customer/profile/avatar/${customerProfile.personalInfo.photo}`
            : defaultAvatar;
    
    // const badge = id === "messages" ?  unreadMessageCount == 0 ? "" : unreadMessageCount : id === "notifications" ? unreadCount == 0 ? "" : unreadCount  : "";

    const handleLogout = async () => {

        try {

            const res = await fetch("/api/auth/logout",{
                method: "POST",
                headers:{
                    "Content-Type": "application/json",
                },
                credentials: "include",
            })

            const data = await res.json();

            if (res.ok) {
                window.location.href = '/AuthPage/Welcome';
            } else {
                setError(data.message || "Logout failed");
            }

        } catch (error) {
            console.error(error);
            setError("Failed to connect to the server.");
        }
    }


    useEffect(()=> {

        const close = (e) => {

            if (!menuRef.current?.contains(event.target))
                setProfileOpen(false);
        }

        document.addEventListener("mousedown", close);

        return () => {
            document.removeEventListener("mousedown", close)
        };
    }, []);

    return (

        <header className="z-30 flex shrink-0 items-center gap-3 border-b border-slate-100 bg-white px-4 py-3 md:px-6">
            <div className="flex items-center gap-2 md:hidden">
                <div className="border-b border-slate-50 px-1 py-1">
                    <div className="flex w-full min-w-0 items-center gap-2.5 overflow-hidden">
                        <Logo />
                    </div>
                </div>
            </div>
            <div className="relative hidden max-w-md flex-1 lg:block">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                    placeholder="Search workers, bookings or messages"
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400 focus:bg-white"
                />
            </div>
            <div className="ml-auto flex items-center gap-2">
                <button
                    onClick={() => go("notifications")}
                    className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-50"
                >
                    <Bell size={18} />

                    {unreadCount > 0 && (
                        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
                            {unreadCount > 9 ? "9+" : unreadCount}
                        </span>
                    )}
                </button>

                <div className="relative" ref={menuRef}>
                    <button
                        onClick={() => setProfileOpen(!profileOpen)}
                        className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-50 transition"
                    >
                        <img
                            src={customerPhoto}
                            alt="Customer profile"
                            className="h-8 w-8 rounded-full object-cover border border-slate-100"
                        />
                        <ChevronDown size={14} className="text-slate-400" />
                    </button>

                    {profileOpen && (

                        <div className="text-[#62748E] absolute right-0 top-full mt-2 w-72 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
                            <div className="border-b border-slate-100 p-4">
                                <div className="flex gap-3">
                                    <img
                                        src={customerPhoto}
                                        alt="Profile"
                                        className="h-12 w-12 rounded-full object-cover border border-slate-100"
                                    />
                                    <div> 
                                        <div className="text-sm font-bold text-slate-900">
                                            {customerProfile?.personalInfo?.firstName
                                                ? `${customerProfile.personalInfo.firstName} ${customerProfile.personalInfo.lastName || ""}`
                                                : "Customer"}
                                        </div>
                                        <p className="text-[10px] text-slate-400">
                                            {customerProfile?.personalInfo?.email || "customer@example.com"}
                                        </p>
                                        <span className="mt-1 inline-block rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                                            {customerProfile?.personalInfo?.verified ? "Verified account" : "Customer account"}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 flex items-center gap-2">
                                    <div className="h-1.5 flex-1 rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full bg-teal-600 transition-all"
                                            style={{ width: `${customerProfile?.profileCompletion || 0}%` }}
                                        />
                                    </div>
                                    <span className="text-[10px] font-bold text-slate-600">
                                        {customerProfile?.profileCompletion || 0}%
                                    </span>
                                </div>
                            </div>

                            <div className="p-2">
                                {[
                                    ["View My Profile", "profile", User],
                                    ["Edit Profile", "profile", Edit3],
                                    ["My Bookings", "bookings", BookOpen],
                                    ["Spending & Activity", "spending", BarChart3],
                                    ["favorites", "favorites", Heart],
                                    ["Help & Support", "support", HelpCircle],
                                ].map(([label, page, Icon]) => (
                                    <button
                                        key={label}
                                        onClick={() => {
                                            if (label === "Edit Profile"){
                                                setEditProfileRequested(true);
                                            }
                                            setProfileOpen(false);
                                            go(page);
                                        }}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                    >
                                        <Icon size={14} />
                                        {label}
                                    </button>
                                ))}
                            </div>
                            <div className="border-t border-slate-100 p-2">
                                <button
                                    onClick={() => {
                                        setProfileOpen(false);
                                        setLogoutOpen(true);
                                        handleLogout();
                                    }}
                                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold !text-red-600 hover:bg-red-50"
                                >
                                    <LogOut size={14} />
                                    Log Out
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}