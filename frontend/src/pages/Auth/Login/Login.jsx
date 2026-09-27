import SignupSidebar from "../../../components/auth/SignupSidebar";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";

export default function Login(){
    const navigate = useNavigate();

    return (

        <div className="min-h-screen bg-slate-50 flex">
            <div className="grid min-h-screen w-full lg:grid-cols-[30%_70%]">
                <SignupSidebar role="Login" />
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                    <div className="w-full max-w-lg">
                        <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
                            <Link
                                onClick={() => navigate(-1)}
                                className="flex items-center gap-1 font-semibold text-[#087f77] hover:text-[#066b65]"
                            >
                                <ArrowLeft size={16} />
                                <span>Back</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );


}