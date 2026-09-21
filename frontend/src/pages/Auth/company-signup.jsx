import { useState } from "react";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";

function CompanySignup() {
    const [companyName, setCompanyName] = useState("");
    const [companyType, setCompanyType] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [location, setLocation] = useState("");
    const [companySize, setCompanySize] = useState("");
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleSubmit = (event) => {
        event.preventDefault();

        if (
            !companyName ||
            !companyType ||
            !phone ||
            !email ||
            !password ||
            !confirmPassword ||
            !location ||
            !companySize
        ) {
            console.log("Please fill in all fields");
            return;
        }

        if (password !== confirmPassword) {
            console.log("Passwords do not match");
            return;
        }

        if (!agreedToTerms) {
            console.log("Please accept the terms and conditions");
            return;
        }

        console.log({
            companyName,
            companyType,
            phone,
            email,
            password,
            location,
            companySize,
        });
    };

    return (
        <div className="min-h-screen flex bg-gray-50">

            {/* ================= LEFT SIDE ================= */}
            <div className="hidden lg:flex lg:w-1/2 bg-teal-700 text-white p-12 flex-col justify-between relative overflow-hidden">

                {/* Decorative circles */}
                <div className="absolute -top-24 -left-20 w-80 h-80 rounded-full bg-teal-500/30"></div>

                <div className="absolute top-1/3 -right-24 w-72 h-72 rounded-full bg-teal-500/20"></div>

                <div className="absolute bottom-20 -left-20 w-64 h-64 rounded-full bg-teal-500/20"></div>

                <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-teal-500/20"></div>


                {/* Logo / Intro */}
                <div className="relative z-10">

                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center font-bold text-xl">
                            M
                        </div>

                        <h1 className="text-2xl font-bold">
                            MOQAF
                        </h1>
                    </div>

                    <p className="text-lg text-teal-100">
                        Find trusted skilled workers near you.
                    </p>

                </div>


                {/* Features */}
                <div className="relative z-10 space-y-8">

                    <div className="flex items-center gap-4">
                        <span className="text-3xl">
                            🗺️
                        </span>

                        <span className="text-xl font-semibold">
                            Find workers on the map
                        </span>
                    </div>


                    <div className="flex items-center gap-4">
                        <span className="text-3xl">
                            🛡️
                        </span>

                        <span className="text-xl font-semibold">
                            Trust & reliability scores
                        </span>
                    </div>


                    <div className="flex items-center gap-4">
                        <span className="text-3xl">
                            📊
                        </span>

                        <span className="text-xl font-semibold">
                            Real-time analytics
                        </span>
                    </div>


                    <div className="flex items-center gap-4">
                        <span className="text-3xl">
                            💬
                        </span>

                        <span className="text-xl font-semibold">
                            Direct communication
                        </span>
                    </div>

                </div>


                {/* Footer */}
                <p className="relative z-10 text-teal-100">
                    Morocco's digital skilled worker marketplace
                </p>

            </div>


            {/* ================= RIGHT SIDE ================= */}
            <div className="w-full lg:w-1/2 p-6 sm:p-10 lg:p-16 overflow-y-auto">

                <div className="max-w-xl mx-auto">

                    {/* ================= TOP NAVIGATION ================= */}
                    <div className="flex items-center justify-between mb-5">

                        <a
                            href="/"
                            className="text-gray-500 hover:text-gray-800 transition"
                        >
                            ← Back
                        </a>


                        

                    </div>


                    {/* ================= HEADER ================= */}
                    <div className="mb-4">

                        <h1 className="text-3xl font-bold text-gray-900">
                            Create your company account
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Find and manage skilled workers for your projects.
                        </p>

                    </div>


                    {/* ================= FORM ================= */}
                    <form onSubmit={handleSubmit}>

                        {/* Company Name */}
                        <div className="mb-2">

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Company name <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                placeholder="Atlas Construction"
                                value={companyName}
                                onChange={(event) =>
                                    setCompanyName(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                            />

                        </div>


                        {/* Company Type */}
                        <div className="mb-2">

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Company type
                            </label>

                            <select
                                value={companyType}
                                onChange={(event) =>
                                    setCompanyType(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 bg-white outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                            >
                                <option value="">
                                    Select...
                                </option>

                                <option value="Construction">
                                    Construction
                                </option>

                                <option value="Real estate">
                                    Real estate
                                </option>

                                <option value="Manufacturing">
                                    Manufacturing
                                </option>

                                <option value="Services">
                                    Services
                                </option>

                                <option value="Other">
                                    Other
                                </option>

                            </select>

                        </div>


                        {/* Phone */}
                        <div className="mb-5">

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Phone number <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="tel"
                                placeholder="+212 6XX XXX XXX"
                                value={phone}
                                onChange={(event) =>
                                    setPhone(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                            />

                        </div>


                        {/* Email */}
                        <div className="mb-5">

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Email
                            </label>

                            <input
                                type="email"
                                placeholder="ahmed@example.com"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                            />

                        </div>


                        {/* Password */}
                        <div className="mb-5">
                                                    
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Password <span className="text-red-500">*</span>
                            </label>
                                                    
                            <div className="relative">
                                                    
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                                />
                        
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                                </button>
                                                    
                            </div>
                                                    
                        </div>

                        {/* Confirm Password */}
                        <div className="mb-5">

                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm password <span className="text-red-500">*</span>
                            </label>

                            <div className="relative">

                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    required
                                    className="w-full rounded-xl border border-gray-300 px-4 py-3 pr-12 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    aria-label={
                                        showConfirmPassword
                                            ? "Hide confirm password"
                                            : "Show confirm password"
                                    }
                                >
                                    {showConfirmPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                                </button>
                                
                            </div>
                                
                        </div>

                        {/* Location */}
                        <div className="mb-5">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Location <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                placeholder="Casablanca, Maarif"
                                value={location}
                                onChange={(event) =>
                                    setLocation(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                            />

                        </div>


                        {/* Company Size */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Company size
                            </label>

                            <select
                                value={companySize}
                                onChange={(event) =>
                                    setCompanySize(event.target.value)
                                }
                                required
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 bg-white outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                            >
                                <option value="">
                                    Select...
                                </option>
                                <option value="1-10">
                                    1-10 employees
                                </option>
                                <option value="11-50">
                                    11-50 employees
                                </option>
                                <option value="51-200">
                                    51-200 employees
                                </option>
                                <option value="200+">
                                    200+ employees
                                </option>

                            </select>
                        </div>

                        {/* Terms */}
                        <div className="flex items-center gap-2 mb-6">

                            <input
                                type="checkbox"
                                checked={agreedToTerms}
                                onChange={(event) =>
                                    setAgreedToTerms(event.target.checked)
                                }
                                required
                                className="h-4 w-4 shrink-0"
                            />

                            <p className="text-sm text-gray-600">

                                I agree to MOQAF's{" "}
                                <a
                                    href="/terms"
                                    className="text-teal-700 hover:underline"
                                >
                                    Terms of Service
                                </a>
                                {" "}and{" "}
                                <a
                                    href="/privacy"
                                    className="text-teal-700 hover:underline"
                                >
                                    Privacy Policy
                                </a>
                            </p>
                        </div>


                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="w-full py-3.5 px-6 rounded-xl bg-teal-700 text-white font-semibold hover:bg-teal-800 transition-colors shadow-sm"
                        >
                            Create Company Account
                        </button>


                        {/* Divider */}
                        <div className="flex items-center gap-4 my-6">
                            <div className="flex-1 h-px bg-gray-300"></div>
                            <span className="text-sm text-gray-500 whitespace-nowrap">
                                or continue with
                            </span>
                            <div className="flex-1 h-px bg-gray-300"></div>
                        </div>


                        {/* Social Buttons */}
                        <div className="flex gap-4">

                            {/* Google */}
                            <button
                                type="button"
                                className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition"
                            >
                                <svg
                                    viewBox="0 0 30 24"
                                    className="w-5 h-5"
                                >
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="#4285F4"
                                    />

                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />

                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />

                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>

                                Google
                            </button>


                            {/* Phone */}
                            <button
                                type="button"
                                className="flex-1 flex items-center justify-center gap-2 border border-gray-300 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-50 transition"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    className="w-5 h-5"
                                    fill="#25D366"
                                >
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371.074-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />

                                    <path d="M11.997 2.003C6.478 2.003 2 6.481 2 12c0 1.832.476 3.548 1.31 5.045L2 22l5.107-1.29A9.97 9.97 0 0011.997 22c5.52 0 9.997-4.478 9.997-9.997 0-5.52-4.478-9.997-9.997-9.997z" />
                                </svg>

                                Phone
                            </button>

                        </div>

                        {/* Login */}
                        <p className="text-center text-sm text-gray-500 mt-6">
                            Already have an account?{" "}
                            <a
                                href="/login"
                                className="text-teal-700 font-semibold hover:underline"
                            >
                                Login
                            </a>
                        </p>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default CompanySignup;