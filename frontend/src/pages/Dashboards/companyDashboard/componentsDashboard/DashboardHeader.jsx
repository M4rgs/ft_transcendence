import { LayoutDashboard, Plus } from "lucide-react";
import CompanyPageHeader from "./CompanyPageHeader";

export default function DashboardHeader({ company, onNewBooking }) {
  const companyDetails = [company?.type, company?.location].filter(Boolean).join(" · ");

  return (
    <CompanyPageHeader
      title="Dashboard"
      subtitle={`Welcome back, ${company?.name || "Company"}${companyDetails ? ` · ${companyDetails}` : ""}`}
      icon={LayoutDashboard}
      className="mb-4"
    >
      <button
        type="button"
        onClick={onNewBooking}
        className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold !text-white transition-colors hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
      >
        <Plus size={16} aria-hidden="true" />
        New Booking
      </button>
    </CompanyPageHeader>
  );
}
