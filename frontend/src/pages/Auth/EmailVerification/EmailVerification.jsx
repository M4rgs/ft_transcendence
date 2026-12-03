import {useState } from "react";
import { AnimatePresence } from "motion/react";
import { useNavigate } from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import NumberBox from "./NumberBox";
import { sendEmailOtp } from "./api/emailVerificationService";



export default function EmailVerification ({email, onVerified, onClose}){

    const [Error, setError ] = useState("");
    const [Succ, setSucc ] = useState("");
    const [showBox, setShowBox ] = useState(false);
    const navigate = useNavigate();

    const ShowError = (message) => {

        setError(message);

        setTimeout(() => {
            setError("");
        }, 6000);

    }

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSucc("");

        if (!email.trim()) {
            ShowError("Please enter your email address.");
            return;
        }

        try {
            const data = await sendEmailOtp(email);

            setSucc(data.message || "Verification code sent successfully.");
            setShowBox(true);

        } catch (error) {
            const message =
            error.response?.data?.message ||
            error.response?.data?.detail ||
            error.response?.data?.error ||
            "Failed to send verification code.";
            ShowError(message);
        }
    };

    return (
        <div className="h-full min-h-0 bg-slate-50 flex overflow-y-auto md:overflow-y-hidden">
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                <div className="w-full max-w-lg ">
                    <div className="mb-8 text-center"> 
                        <h2 className="text-2xl font-bold text-slate-900 mb-1" > MOQAF </h2> 
                        <p className="text-slate-500 text-sm"> Verify Your Email </p>
                    </div>
                    <div className="mb-8 text-center">
                        <p className="text-slate-600 text-sm">  Enter your email address to receive a verification code and verify your account. </p>
                    </div>
                        {Error && (
                            <p className="text-sm text-red-600 mb-4">{Error}</p>
                        )}
                        {Succ && (
                            <p className="text-sm text-green-600 mb-4">{Succ}</p>
                        )}
                        <button  onClick={handleSubmit} type="submit" className="mb-4 w-full button button--primary !font-semibold" > Send Verification Code </button>
                    <p className="text-center text-sm text-slate-500 mt-2">
                        <button type="button" onClick={() => window.location.href = "/AuthPage/login" } className="!text-teal-700 font-semibold hover:text-teal-800 hover:underline" > Back to Sign up </button> 
                    </p>
                </div>
            </div>
            <AnimatePresence>
                {showBox && (
                    <NumberBox 
                    email={email}
                    onVerified={onVerified}
                    onclose={() => setShowBox(false)}
                    setShowBox={setShowBox}/>
                )}
            </AnimatePresence>
        </div>

    );
}