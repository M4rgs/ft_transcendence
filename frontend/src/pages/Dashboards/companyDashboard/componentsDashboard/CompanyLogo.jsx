import { Building2 } from "lucide-react";

export default function CompanyLogo({ className = "" }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-xl border border-violet-100 bg-violet-50 text-violet-700 ${className}`}>
      <Building2 className="h-1/2 w-1/2" aria-hidden="true" />
    </span>
  );
}
