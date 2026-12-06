import SignupSidebar from "../../../components/auth/SignupSidebar";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";
import { useState } from "react";
import AuthLogin, { verifyLogin } from "./api/authLogin";
import NumberBox from "../EmailVerification/NumberBox";


export function Input ( {lable, value, type = "text", placeholder, onChange }) {

    const [show, setShow] = useState(false);


    const inputType = type === "password" ? show ? "text" : "password" : type;
    return (

        <div className="flex flex-col gap-1.5">
            <label  className="text-sm font-medium text-slate-700">
                {lable} <span className="text-red-500">*</span>
            </label>
            
            <div className="relative">
                <input 
                    required
                    type={inputType}
                    value={value}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                    className=" w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all "
                />
                {type === "password" && (
                    <button 
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                        onClick={() => setShow(!show)}
                        type="button"
                    >
                        {show ? (
                            <Eye size={16} />
                        ): (
                            <EyeOff size={16}/>
                        )}
                    </button>
                )}
            </div>
        </div>
    )

}


export default function Login(){

    const [ password, setPassword ] = useState("");
    const [ Email, SetEmail ] = useState("");
    const [ Error,  setError ] = useState("");
    const [challenge, setChallenge] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();


    const openDashboard = ({ role }) => {
        const dashboards = {
            customer: "/CustomerDashboard",
            company: "/CompanyDashboard",
            worker: "/workerdashboard",
            admin: "/admin",
        };
        window.location.href = dashboards[role] ?? "/";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const data = await AuthLogin(Email, password);
            if (data.challengeId) {
                setChallenge({ id: data.challengeId, email: Email });
                setPassword("");
            } else {
                openDashboard(data);
            }
        } catch (error) {
            setError(error.message || "Unable to sign in.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {challenge && (
                <NumberBox
                    email={challenge.email}
                    verifyLoginCode={(code) => verifyLogin(challenge.id, code)}
                    onVerified={openDashboard}
                    onclose={() => setChallenge(null)}
                />
            )}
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
                        <div className="mb-8"> 
                            <h2 className="text-2xl font-bold text-slate-900 mb-1" > Welcome back </h2> 
                            <p className="text-slate-500 text-sm"> Sign in to your MOQAF account </p> 
                        </div>
                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col gap-4"
                        >   
                            <Input lable="Email" placeholder="tiger@example.com" value={Email} onChange={SetEmail}/>
                            <Input lable="Password" type="password" placeholder="••••••••" value={password} onChange={setPassword} />
                            <div className="flex items-center justify-between">
                                <button type="button" onClick={() => navigate("/AuthPage/forgotpassword")} className="text-sm !text-teal-700 hover:text-teal-800 hover:underline" > Forgot password {" "}? </button> 
                            </div>
                            
                            {Error && (
                                <p className="text-sm text-red-600 mb-4">{Error}</p>
                            )}
                            <button type="submit" disabled={submitting || Boolean(challenge)} className="mb-4 w-full button button--primary !font-semibold">{submitting ? "Sending code…" : "Login"}</button>

                            <div className="flex items-center gap-3 my-1"> 
                                <div className="flex-1 h-px bg-slate-200" /> 
                                <span className="text-xs text-slate-400"> or continue with </span> 
                                <div className="flex-1 h-px bg-slate-200" /> 
                            </div>

                            <div className="grid grid-cols-2 gap-3"> 
                                {/* Google */} 
                                <button type="button"
                                    onClick={() => {
                                    window.location.href =
                                        "http://localhost:8888/api/auth/oauth2/start/google";
                                    }}
                                     className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50" > 
                                    <svg viewBox="0 0 24 24" className="w-4 h-4" > 
                                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /> 
                                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /> 
                                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /> 
                                    </svg> 
                                    Google 
                                </button> 
                                {/* 42 intra */}
                                <button
                                    type="button"
                                    onClick={() => {
                                    window.location.href =
                                        "http://localhost:8888/api/auth/oauth2/start/intra";
                                    }}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="w-4 h-4"
                                        fill="currentColor"
                                        aria-hidden="true"
                                    >
                                        <path d="M19.581 16.851H24v-4.439ZM24 3.574h-4.419v4.42l-4.419 4.418v4.44h4.419v-4.44L24 7.993Zm-4.419 0h-4.419v4.42zm-6.324 8.838H4.419l8.838-8.838H8.838L0 12.412v3.595h8.838v4.419h4.419z" />
                                    </svg>
                                    Continue with 42
                                </button>
                            </div>
                            <p className="text-center text-sm text-slate-500 mt-2"> 
                                Don't have an account?{" "} 
                                <button type="button" onClick={() => navigate("/AuthPage/Welcome") } className="!text-teal-700 font-semibold hover:text-teal-800 hover:underline" > Sign up </button> 
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}