import {
    useNavigate,
    useSearchParams,
} from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Logo } from "../../../Home/LandingPage"
import LocationButton from "./Customer/LocationButton";
import CustomerSections from "./Customer/CustomerSections";
import Header from "./Customer/Header";
import customerService from "./services/customerService";
import useCustomerLocation from "./hooks/useCustomerLocation";
import useCustomerProfile from "./hooks/useCustomerProfile";
import { BarChart3, BookOpen, Ellipsis, Heart, LayoutDashboard, Map, MessageSquare, Star, User, UsersRound,} from "lucide-react";
import defaultAvatar from "../../../assets/images/default.jpg";

const navIthem = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "map", label: "Find Workers / Map", icon: Map },
    { id: "bookings", label: "My Bookings", icon: BookOpen },
    { id: "messages", label: "Messages", icon: MessageSquare }, 
    { id: "favorites", label: "Favorite Workers", icon: Heart },
    { id: "reviews", label: "My Reviews", icon: Star },
    { id: "spending", label: "Spending & Activity", icon: BarChart3 },
    { id: "feedback", label: "Worker Feedback", icon: UsersRound },
    { id: "profile", label: "My Profile", icon: User },
]

const mobileNavItems = [
  { id: "dashboard", label: "Home", icon: LayoutDashboard },
  { id: "map", label: "Explore", icon: Map },
  { id: "bookings", label: "Bookings", icon: BookOpen },
  { id: "messages", label: "Messages", icon: MessageSquare },
  { id: "profile", label: "Profile", icon: User },
];

const mobileMoreItems = navIthem.filter(({ id }) => !mobileNavItems.some((item) => item.id === id));






export default function CustomerDashboard (){

    const [searchParams] = useSearchParams();
    const [chatRecipientId, setChatRecipientId] = useState(() => searchParams.get("recipientId"));

    const [active, setActive] = useState(
        searchParams.get("section") === "messages"
            ? "messages"
            : "dashboard"
    );
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
    const [selectedWorker, setSelectedWorker] = useState(null);
    const [editProfileRequested, setEditProfileRequested] = useState(false);

    const { userLocation, locationStatus, retryLocation } = useCustomerLocation();

    const navigate = useNavigate();

    const profile = useCustomerProfile();
    const { customerProfile, refetch: refetchProfile } = profile;

    const [gpsAddressError, setGpsAddressError] = useState(false);
    const [gpsAddressAttempt, setGpsAddressAttempt] = useState(0);
    const submittedGpsAttempt = useRef(null);

    useEffect(() => {
        if (
            customerProfile?.addresses?.length !== 0 ||
            !userLocation ||
            userLocation.accuracy > 100 ||
            submittedGpsAttempt.current === gpsAddressAttempt
        ) return;

        submittedGpsAttempt.current = gpsAddressAttempt;
        customerService.saveFirstGpsAddress(userLocation.latitude, userLocation.longitude)
            .then(() => refetchProfile())
            .then((profile) => setGpsAddressError(!profile))
            .catch((error) => setGpsAddressError(error.response?.status === 422 ? "no-street" : true));
    }, [customerProfile, gpsAddressAttempt, refetchProfile, userLocation]);

    const customerPhoto = customerProfile?.personalInfo?.photo ? customerProfile?.personalInfo?.photo
        : defaultAvatar;


    

    const go = (page, recipientId = null) => {
        setMobileMoreOpen(false);
        setChatRecipientId(recipientId);
        setActive(page);
    };

    const onOpenWorker = (worker) => {
        setSelectedWorker(worker);
        navigate(`/customer/workers/${worker.id}`);
    };


    return (

        <div className="flex h-screen overflow-hidden bg-slate-50">
            <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-100 bg-white md:flex" >
                <div className="border-b border-slate-50 px-5 py-5">
                    <div className="flex w-full min-w-0 items-center gap-2.5 overflow-hidden">
                        <Logo />
                    </div>

                    <div className="ml-0.5 mt-1 text-xs text-slate-400">
                        Customer Portal
                    </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700"><LocationButton locationStatus={locationStatus} retryLocation={retryLocation} /></div>
                <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-1 text-[#62748E]" >
                    {navIthem.map(({id, label, icon: Icon}) => {
                        return (
                            <button
                                key={id}
                                onClick={() => go(id)}
                                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm !font-medium transition-all ${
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
                            </button>
                        );
                    })}
                </nav>
                <div className="border-t border-slate-100 p-3">
                    <button onClick={() => go("profile")} className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left hover:bg-slate-50 transition">
                        <img
                            src={customerPhoto}
                            alt="Customer profile"
                            className="h-9 w-9 rounded-full object-cover border border-slate-100"
                        />
                        <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-bold text-slate-800">
                                {customerProfile?.personalInfo?.firstName
                                    ? `${customerProfile.personalInfo.firstName} ${customerProfile.personalInfo.lastName || ""}`
                                    : "Customer"}
                            </div>
                            <div className="text-[10px] text-emerald-600 font-medium">
                                {customerProfile?.personalInfo?.verified ? "Verified customer" : "Customer account"}
                            </div>
                        </div>  
                    </button>
                </div>
            </aside>
            <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <Header
                    go={go}
                    customerProfile={customerProfile}
                    locationStatus={locationStatus}
                    retryLocation={retryLocation}
                />

                <div className="flex-1 overflow-y-auto p-4 md:p-6">
                    {gpsAddressError && customerProfile?.addresses?.length === 0 && (
                        <div role="status" className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                            {gpsAddressError === "no-street" ? (
                                <>
                                    GPS couldn’t find a street address for your location.{" "}
                                    <button type="button" className="underline" onClick={() => go("profile")}>
                                        Add an address in My Profile
                                    </button>
                                </>
                            ) : (
                                <>
                                    Couldn’t save an address from GPS.{" "}
                                    <button type="button" className="underline" onClick={() => {
                                        setGpsAddressError(false);
                                        setGpsAddressAttempt((previous) => previous + 1);
                                    }}>
                                        Try again
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    <CustomerSections 
                        page={active}
                        navigate={go}
                        onOpenWorker={onOpenWorker}
                        editProfileRequested={editProfileRequested}
                        userLocation={userLocation}
                        onEditingHandled={() => setEditProfileRequested(false)}
                        profile={profile}
                        initialChatRecipientId={chatRecipientId}
                    />
                </div>
                
                <nav aria-label="Customer dashboard" className="relative z-30 flex shrink-0 items-center justify-around border-t border-slate-100 bg-white px-2 py-1 md:hidden">
                    {mobileNavItems.map(({ id, label, icon: Icon }) => (
                        <button
                            type="button"
                            key={id}
                            onClick={() => go(id)}
                            aria-current={active === id ? "page" : undefined}
                            className={`flex flex-1 flex-col items-center justify-center gap-1 py-2 transition-colors ${
                                active === id
                                ? "!text-teal-700"
                                : "text-slate-400 hover:text-teal-600"
                            }`}
                        >
                            <Icon size={19} />

                            <span className="text-[10px] font-semibold">
                                {label}
                            </span>
                        </button>
                    ))}
                    <button
                        type="button"
                        aria-expanded={mobileMoreOpen}
                        aria-controls="customer-mobile-more"
                        onClick={() => setMobileMoreOpen((open) => !open)}
                        className={`flex flex-1 flex-col items-center justify-center gap-1 py-2 ${mobileMoreOpen || mobileMoreItems.some(({ id }) => id === active) ? "!text-teal-700" : "text-slate-400"}`}
                    >
                        <Ellipsis size={19} aria-hidden="true" />
                        <span className="text-[10px] font-semibold">More</span>
                    </button>
                    <div id="customer-mobile-more" hidden={!mobileMoreOpen} className="absolute inset-x-2 bottom-full mb-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                        {mobileMoreItems.map(({ id, label, icon: Icon }) => (
                            <button
                                type="button"
                                key={id}
                                onClick={() => go(id)}
                                aria-current={active === id ? "page" : undefined}
                                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold ${active === id ? "bg-teal-50 !text-teal-700" : "text-slate-600 hover:bg-slate-50"}`}
                            >
                                <Icon size={18} aria-hidden="true" />
                                {label}
                            </button>
                        ))}
                    </div>
                </nav>
            </main>

        </div>

    );

}
