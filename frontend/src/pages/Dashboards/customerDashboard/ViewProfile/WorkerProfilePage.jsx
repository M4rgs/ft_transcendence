import { useNavigate, useParams } from "react-router-dom";

import { worker as workers } from "../Customer/CustomerSections";
import Wunavailable from "./Wunavailable";
import WorkerProfile from "./WorkerProfile";


function ActionButton({
  children,
  onClick,
  primary,
  className = "",
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
        primary
          ? "bg-teal-700 text-white hover:bg-teal-800"
          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export default function WorkerProfilePage() {

    
    const { workerId } = useParams();
    const navigate = useNavigate();
    const worker = workers.find((item) => String(item.id) === String(workerId));

    if (!worker || !worker.isVerified) {
       return  ( <Wunavailable /> );
    }


    const handleBack = () => {
        navigate(-1);
    };

    const handleBook = () => {
        navigate(`/customer/workers/${workerId}/book`);
    };

    const handleChat = () => {

        navigate(`/customer/messages?workerId=${workerId}`);
    };

    return (
        <WorkerProfile
            worker={worker}
            onBack={handleBack}
            onBook={handleBook}
            onChat={handleChat}
        />
    );
}


