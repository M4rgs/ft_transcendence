
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import 'react-phone-number-input/style.css'
import PhoneInput from 'react-phone-number-input'
import SignUpBar from "../../components/auth/SignupSidebar.jsx";
import PasswordStrength from "../../components/auth/PasswordStrength";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import EmailVerification from "./EmailVerification/EmailVerification";
import { getApiErrorMessage } from "../../services/apiError";

function CompanySignup() {
    const [companyName, setCompanyName] = useState("");
    const [companyType, setCompanyType] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmpassword, setConfirmPassword] = useState("");
    const [location, setLocation] = useState("");
    const [locationLookupFailed, setLocationLookupFailed] = useState(false);
    const [locationAttempt, setLocationAttempt] = useState(0);
    const [companySize, setCompanySize] = useState("");
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState("");
    const [showEmailVerification, setShowEmailVerification] = useState(false);

    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function fillLocation() {
            try {
                const response = await fetch("/api/auth/worker/getCity", { signal: controller.signal });
                if (!response.ok) throw new Error("Location lookup failed");
                const { city } = await response.json();
                if (typeof city !== "string" || !city.trim()) throw new Error("City unavailable");
                if (!controller.signal.aborted) {
                    setLocation(city.trim());
                }
            } catch {
                if (!controller.signal.aborted) setLocationLookupFailed(true);
            }
        }

        fillLocation();
        return () => controller.abort();
    }, [locationAttempt]);

    async function handleSubmit(event) 
    {
        event.preventDefault();
        if (!location) return;
        setShowEmailVerification(true);
    }

    async function completeRegistration(token) {

        if (
            !companyName ||
            !companyType ||
            !phone ||
            !email ||
            !password ||
            !confirmpassword ||
            !location ||
            !companySize
        ) {
            setError("Please fill in all fields");
            return;
        }

        if (password !== confirmpassword) {
            setError("Passwords do not match");
            return;
        }

        if (!agreedToTerms) {
            setError("Please accept the terms and conditions");
            return;
        }

        try
        {
            const response = await fetch("/api/auth/company/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Registration-Token": token,
                },
                credentials: "include",
                body: JSON.stringify({
                    companyName: companyName,
                    companyType: companyType,
                    phone: phone,
                    email: email,
                    password: password,
                    confirmpassword: confirmpassword,
                    location: location,
                    companySize: companySize,
                }),
            });

            const text = response.ok ? await response.text() : await getApiErrorMessage(response);
            setResult(text);
            if (response.ok || text === "ALREADY_LOGGED_IN") {
                window.location.href = "/CompanyDashboard"
            } else {
                setError(text);
            }
        }
        catch (err) 
        {
            console.error(err);
            setError("Failed to connect to the server. Please try again.");
        }
        finally {
            setLoading(false);
}
    }

    return (
        <div className="min-h-screen bg-slate-50 flex">
            <div className="grid min-h-screen w-full lg:grid-cols-[30%_70%]">

                {/* LEFT SIDE */}
                <SignUpBar role="company" />

                {/* RIGHT SIDE */}
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                    <div className="w-full max-w-lg">

                        {/* Back */}
                        <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
                            <Link
                                onClick={() => navigate(-1)}
                                className="flex items-center gap-1 font-semibold text-[#087f77] hover:text-[#066b65]"
                            >
                                <ArrowLeft size={16} />
                                <span>Back</span>
                            </Link>
                        </div>

                        {/* Header */}
                        <h2 className="text-2xl font-bold text-[#17243d]">
                            Create your company account
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Find and manage skilled workers for your projects.
                        </p>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="mt-8">

                            {/* Company Name */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Company name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Atlas Construction"
                                    value={companyName}
                                    onChange={(event) => setCompanyName(event.target.value)}
                                    required
                                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                />
                            </div>

                            {/* Company Type */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Company type
                                </label>
                                <select
                                    value={companyType}
                                    onChange={(event) => setCompanyType(event.target.value)}
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 bg-white outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                >
                                    <option value="">Select...</option>
                                    <option value="Construction">Construction</option>
                                    <option value="Real estate">Real estate</option>
                                    <option value="Manufacturing">Manufacturing</option>
                                    <option value="Services">Services</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Phone */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Phone number <span className="text-red-500">*</span>
                                </label>
                                <PhoneInput
                                    placeholder="6X XX XX XX"
                                    defaultCountry="MA"
                                    onChange={setPhone}
                                    className="flex gap-2 items-center w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus-within:border-[#087f77] focus-within:ring-2 focus-within:ring-teal-100
                                               [&_input]:flex-1
                                               [&_input]:border-0
                                               [&_input]:outline-none
                                               [&_input]:bg-transparent
                                               [&_input]:text-sm
                                               [&_input]:ml-2"
                                />
                            </div>

                            {/* Email */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Email <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="email"
                                    placeholder="ahmed@example.com"
                                    value={email}
                                    onChange={(event) => setEmail(event.target.value)}
                                    required
                                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                />
                            </div>

                            {/* Password */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                                    </button>
                                </div>
                                <PasswordStrength password={password} />
                            </div>

                            {/* Confirm Password */}
                            <div className="mb-5">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Confirm password <span className="text-red-500">*</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={confirmpassword}
                                        onChange={(event) => setConfirmPassword(event.target.value)}
                                        required
                                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showConfirmPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                                    </button>
                                </div>
                            </div>

                            {/* Location */}
                            <div className="mb-5">
                                <label htmlFor="company-location" className="block text-sm font-medium text-slate-600 mb-2">
                                    Location <span className="text-red-500">*</span>
                                </label>
                                <input
                                    id="company-location"
                                    type="text"
                                    placeholder={locationLookupFailed ? "Location unavailable" : "Detecting your location..."}
                                    value={location}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-700"
                                />
                                {locationLookupFailed && (
                                    <button
                                        type="button"
                                        className="mt-2 text-sm font-semibold text-teal-700 underline"
                                        onClick={() => {
                                            setLocationLookupFailed(false);
                                            setLocationAttempt((attempt) => attempt + 1);
                                        }}
                                    >
                                        Retry location lookup
                                    </button>
                                )}
                            </div>

                            {/* Company Size */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Company size
                                </label>
                                <select
                                    value={companySize}
                                    onChange={(event) => setCompanySize(event.target.value)}
                                    className="w-full rounded-lg border border-slate-200 px-4 py-3 bg-white outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                >
                                    <option value="">Select...</option>
                                    <option value="1-10">1-10 employees</option>
                                    <option value="11-50">11-50 employees</option>
                                    <option value="51-200">51-200 employees</option>
                                    <option value="200+">200+ employees</option>
                                </select>
                            </div>

                            {/* Terms */}
                            <label className="mb-4 flex items-start gap-2.5 cursor-pointer group">
                                <input
                                    type="checkbox"
                                    checked={agreedToTerms}
                                    onChange={(event) => setAgreedToTerms(event.target.checked)}
                                    className="mt-1 accent-teal-600 rounded"
                                    required
                                />
                                <span className="text-sm text-slate-600">
                                    I agree to MOQAF's{" "}
                                    <Link to="/terms-of-service" target="_blank" rel="noreferrer">
                                        <span className="text-teal-700 hover:underline cursor-pointer">Terms of Service</span>
                                    </Link>
                                    {" "}and{" "}
                                    <Link to="/privacy-policy" target="_blank" rel="noreferrer">
                                        <span className="text-teal-700 hover:underline cursor-pointer">Privacy Policy</span>
                                    </Link>
                                </span>
                            </label>

                            {/* Error */}
                            {error && (
                                <p className="text-sm text-red-600 mb-4">{error}</p>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading || !location}
                                className="mb-4 w-full button button--primary disabled:opacity-50"
                            >
                                {loading ? "Creating account..." : "Create Company Account"}
                            </button>
                        </form>

                        {/* Divider */}
                        <div className="mb-6 flex items-center gap-3 my-1">
                            <div className="flex-1 h-px bg-slate-200" />
                            <span className="text-xs text-slate-400">or continue with</span>
                            <div className="flex-1 h-px bg-slate-200" />
                        </div>

                        {/* Login link */}
                        <p className="mt-6 text-center text-sm text-slate-500">
                            Already have an account?{" "}
                            <Link
                                onClick={() => navigate("/AuthPage/Welcome") }
                                className="font-semibold text-[#087f77] hover:text-[#066b65]"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
            {showEmailVerification && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl">
                        <EmailVerification
                            email={email}
                            onVerified={(token) => {
                                setShowEmailVerification(false);
                                completeRegistration(token);
                            }}
                            onClose={() => setShowEmailVerification(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

export default CompanySignup;
