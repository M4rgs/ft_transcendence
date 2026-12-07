import { Logo } from "../../Home/LandingPage";
import {
  Map,
  Shield,
  ChartNoAxesCombined,
  MessagesSquare,
  BriefcaseBusiness,
  BadgeCheck,
  Star
} from "lucide-react";

export default function SignupSidebar({ role }) {

  const features = [
    {
      icon: role === "customer" ? <Map className="h-5 w-5" /> : <BriefcaseBusiness className="h-5 w-5" />,
      text: role === "customer" ? "Find workers on the map" : "Find jobs near you",
    },
    {
      icon: role === "customer" ? <Shield className="h-5 w-5" /> : <BadgeCheck className="h-5 w-5" />,
      text: role == "customer" ? "Trust & reliability scores" : "Build your professional profile",
    },
    {
      icon: role === "customer" ? <ChartNoAxesCombined className="h-5 w-5" /> : <Star className="h-5 w-5" />,
      text: role === "customer" ? "Real-time analytics" : "Earn ratings & reviews",
    },
    {
      icon: <MessagesSquare className="h-5 w-5" />,
      text: role === "customer" ? "Direct communication" : "Connect directly with clients",
    },
  ];

  return (
    <aside className="relative hidden min-h-screen flex-col overflow-hidden bg-gradient-to-br from-teal-600 via-teal-800 to-teal-950 p-8 lg:flex xl:p-10">

      <div className="absolute -right-28 top-24 h-72 w-72 rounded-full border border-teal-200/10 bg-teal-200/5" />

      <div className="absolute -left-32 bottom-16 h-80 w-80 rounded-full border border-teal-200/10 bg-teal-200/5" />

      <div className="absolute bottom-[18%] right-[15%] h-32 w-32 rounded-full bg-teal-300/5 blur-sm" />
    
      <div className="relative z-10 flex min-h-[calc(100vh-5rem)] flex-1 flex-col">

        <div>
          <Logo onDark />
        </div>

        <div className="my-auto py-12">

          <div className="mb-6">
            <span className="inline-flex items-center rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-teal-50 shadow-sm backdrop-blur-md">
              Join MOQF Community.
            </span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-white xl:text-4xl">
              {role === "customer" ? "Find the right" : role === "worker" ? "Easily find" : role === "company" ? "Find skilled" : "Welcome back"}

              <span className="mt-1 block text-teal-200">
                {role === "customer" ? "skilled workers" : role === "worker" ? "your customers" : role === "company" ? "workers for your projects" : "to MOQAF"}
              </span>
            </h1>

            <p className="mt-4 max-w-sm text-sm leading-6 text-teal-50/70">
              Discover trusted professionals around you and connect with the
              people who can get the job done.
            </p>
          </div>

          <div className="max-w-md space-y-3">
            {features.map(({ icon, text }) => (
              <div
                key={text}
                className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-3 backdrop-blur-md transition-all duration-300 hover:border-teal-200/20 hover:bg-white/[0.13]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-teal-100/10 text-teal-100 transition-all duration-300 group-hover:bg-teal-100/20 group-hover:text-white">
                  {icon}
                </span>

                <span className="text-sm font-medium text-white/80 transition-colors duration-300 group-hover:text-white">
                  {text}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-6 text-xs text-white">
          Morocco's digital skilled worker marketplace
        </div>
      </div>
    </aside>
  );
}
