import { Link, Navigate, useNavigate } from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";
import { Input } from "./Login";
import { useState } from "react";
import PasswordStrength from "../../../components/auth/PasswordStrength";
import { Resetpass } from "./api/authLogin"


export default function Resetpassword () {
    const [password, setPassword ] = useState("");
    const [confirmpassword, setConfirmPassword] = useState("");
    const [Error, setError ] = useState("");
    const [Succ, setSucc] = useState("");
    const navigate = useNavigate();

    

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (password !== confirmpassword) {
            setError("Passwords do not match");
            return;
        }

        try {

            const data = await Resetpass(password);

            setSucc("Your password has been successfully reset. You can now log in.");
            window.location.href = "/AuthPage/login";

        } catch (error) {
            setError(error.message);
        }
    }

    return (
        
        <div className="min-h-screen bg-slate-50 flex">
            <div className="grid min-h-screen w-full lg:grid-cols-[30%_70%]">
                <SignupSidebar  role="Login" />
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                    <div className="w-full max-w-lg ">
                        <div className="mb-8 text-center"> 
                            <h2 className="text-2xl font-bold text-slate-900 mb-1" > MOQAF </h2> 
                            <p className="text-slate-500 text-sm"> New Password ? </p>
                        </div>
                        <div className="mb-8 text-center">
                            <p className="text-slate-600 text-sm">  Enter a new password. Must be at least 8 characters long. </p>
                        </div>
                        <form 
                            className="flex flex-col gap-4 "
                            onSubmit={handleSubmit}
                        >
                            <Input lable="Password: " type="password" placeholder="••••••••" value={password} onChange={setPassword} />
                            <PasswordStrength password={password} />
                            <Input lable="Confirm Password: " type="password" placeholder="••••••••" value={confirmpassword} onChange={setConfirmPassword} />
                            {Error && (
                                <p className="text-sm text-red-600 mb-4">{Error}</p>
                            )}
                            <button   type="submit" className="mb-4 w-full button button--primary !font-semibold" > Reset Password  </button>
                        </form>
                        <p className="text-center text-sm text-slate-500 mt-2">
                            <button type="button" onClick={() => navigate("/AuthPage/login") } className="!text-teal-700 font-semibold hover:text-teal-800 hover:underline" > Back to login </button> 
                        </p>
                    </div>
                </div>
            </div>
        </div>
        
    )


}