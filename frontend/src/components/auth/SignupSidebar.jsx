import Plumber from "../../../public/plum.svg";

export default function SignupSidebar() {
  return (
    <div className="hidden lg:flex bg-gradient-to-br from-cyan-800 to-teal-600 flex-col justify-between p-12 relative overflow-hidden">
      
      <div className="pointer-events-none absolute -right-16 top-14 h-72 w-72 rounded-full bg-[#56b7ae]/25" />
      <div className="pointer-events-none absolute -left-20 bottom-20 h-72 w-72 rounded-full bg-[#56b7ae]/25" />
      <div className="pointer-events-none absolute bottom-16 right-8 h-40 w-40 rounded-full bg-[#56b7ae]/30" />
      <div className="pointer-events-none absolute left-[28%] top-[43%] h-72 w-72 rounded-[2rem] bg-[#15978e]/60" />

      <div className="relative z-10 space-y-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-md overflow-hidden">
            <img
              src={Plumber}
              alt="Plumber badge"
              className="h-8 w-8 object-cover"
            />
          </span>

          <span className="font-extrabold text-2xl text-slate-900 tracking-tight">
            MOQAF
          </span>
        </div>

        <p className="mt-2 text-cyan-100 text-sm">
          Find trusted skilled workers near you.
        </p>
      </div>

      <div className="relative space-y-6 my-8">
        {[
          { icon: "🗺️", text: "Find workers on the map" },
          { icon: "🛡️", text: "Trust & reliability scores" },
          { icon: "📊", text: "Real-time analytics" },
          { icon: "💬", text: "Direct communication" },
        ].map(({ icon, text }) => (
          <div key={text} className="flex items-center gap-3">
            <span className="text-2xl">{icon}</span>
            <span className="text-white font-medium">{text}</span>
          </div>
        ))}
      </div>

      <div className="relative text-cyan-200 text-xs">
        Morocco's digital skilled worker marketplace
      </div>
    </div>
  );
}