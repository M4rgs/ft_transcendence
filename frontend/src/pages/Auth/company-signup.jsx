import { useState } from "react";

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

    const handleSubmit = (event) => {
        event.preventDefault();

        if (password !== confirmPassword) {
            console.log("Passwords do not match");
            return;
        }
        if (!companyName || !companyType || !phone || !email ||
            !password || !confirmPassword || !location || !companySize) {
            console.log("Please fill in all fields");
            return;
        }

        console.log({
            companyName,
            companyType,
            phone,
            email,
            password,
            location,
            companySize
        });
    };

    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-8">
          <form onSubmit={handleSubmit}>
                <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">
                  Create your company account
                </h1>
                <p className="text-center text-gray-500 mb-8">
                  Find and manage skilled workers for your projects.
                </p>
            <section className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Company Information
                </h2>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Name
                    </label>
                    <input
                        type="text"
                        placeholder="Atlas Condtruction"
                        value={companyName}
                        onChange={(event) => setCompanyName(event.target.value)}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Type
                    </label>
                    <select
                        value={companyType}
                        onChange={(event) => setCompanyType(event.target.value)}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                        <option value="">Select...</option>
                        <option value="Construction">Construction</option>
                        <option value="Real estate">Real estate</option>
                        <option value="Manufacturing">Manufacturing</option>
                        <option value="Services">Services</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Company Size
                    </label>
                    <select
                        value={companySize}
                        onChange={(event) => setCompanySize(event.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 bg-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        >
                        <option value="">Select...</option>
                        <option value="1-10">1-10 employees</option>
                        <option value="11-50">11-50 employees</option>
                        <option value="51-200">51-200 employees</option>
                        <option value="200+">200+ employees</option>
                    </select>
                </div>
                <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                </label>
                    <input
                        type="text"
                        placeholder="Casablanca, Maarif"
                        value={location}
                        onChange={(event) => setLocation(event.target.value)}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>
            </section>

            <section className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Contact Information
                </h2>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                    </label>
                    <input
                        type="tel"
                        placeholder="6X XX XX XX"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                    </label>
                    <input
                        type="email"
                        placeholder="ahmed@example.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>
            </section>

            <section className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Security
                </h2>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Password
                    </label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Confirm Password
                    </label>
                    <input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                </div>
            </section>
<div className="flex items-center gap-2 mb-6">
    <input
        type="checkbox"
        checked={agreedToTerms}
        onChange={(event) => setAgreedToTerms(event.target.checked)}
        required
        className="h-4 w-4 shrink-0"
    />

    <p className="text-sm text-gray-600">
        I agree to MOQAF's{" "}
        <a
            href="/terms"
            className="text-cyan-700 hover:underline"
        >
            Terms of Service
        </a>{" "}
        and{" "}
        <a
            href="/privacy"
            className="text-cyan-700 hover:underline"
        >
            Privacy Policy
        </a>
    </p>
</div>

<button
    type="submit"
    className="w-full py-3 px-6 rounded-xl bg-cyan-700 text-white font-semibold hover:bg-cyan-800 transition-colors shadow-sm"
>
    Create Company Account
</button>
            <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-gray-300"></div>
                <span className="text-sm text-gray-500">or continue with</span>
                <div className="flex-1 h-px bg-gray-300"></div>
            </div>
            <button
                type="button"
                className="w-full border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition"
            >
                Continue with Google
            </button>
            <button
                type="button"
                className="w-full border border-gray-300 text-gray-700 font-medium py-3 rounded-lg hover:bg-gray-50 transition mt-3"
            >
                Continue with Phone Number
            </button>
            <p className="text-center text-sm text-gray-500 mt-6">
                Already have an account?{" "}
                <a
                    href="/login"
                    className="text-cyan-700 font-medium hover:underline">
                    Sign in
                </a>
            </p>

          </form>
        </div>
      </div>
    );
}

export default CompanySignup;