
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import 'react-phone-number-input/style.css'
import PhoneInput from 'react-phone-number-input'
import SignUpBar from "../../components/auth/SignupSidebar.jsx";
import PasswordStrength from "../../components/auth/PasswordStrength";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";

function CompanySignup() {
    const [companyName, setCompanyName] = useState("");
    const [companyType, setCompanyType] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmpassword, setConfirmPassword] = useState("");
    const [location, setLocation] = useState("");
    const [companySize, setCompanySize] = useState("");
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [result, setResult] = useState("");
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) 
    {
        event.preventDefault();
        setError("");
        setLoading(true);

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

            const text = await response.text();
            setResult(text);
            if (response.ok || text === "ALREADY_LOGGED_IN") {
                navigate("/");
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
                                <label className="block text-sm font-medium text-slate-600 mb-2">
                                    Location <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Casablanca, Maarif"
                                    value={location}
                                    onChange={(event) => setLocation(event.target.value)}
                                    required
                                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                                />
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
                                    <Link to="https://google.com/">
                                        <span className="text-teal-700 hover:underline cursor-pointer">Terms of Service</span>
                                    </Link>
                                    {" "}and{" "}
                                    <Link to="https://google.com/">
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
                                disabled={loading}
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

                        {/* Social Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => { window.location.href = "http://localhost:8888/api/auth/oauth2/start/google?role=company"; }}
                                className="flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700"
                            >
                                <svg viewBox="0 0 24 24" className="w-4 h-4">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                </svg>
                                Google
                            </button>

                            <button type="button"onClick={() => {window.location.href ="http://localhost:8888/api/auth/oauth2/start/intra?role=company";}} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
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

                        {/* Login link */}
                        <p className="mt-6 text-center text-sm text-slate-500">
                            Already have an account?{" "}
                            <Link
                                to="/login"
                                className="font-semibold text-[#087f77] hover:text-[#066b65]"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CompanySignup;
