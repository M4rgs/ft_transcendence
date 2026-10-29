
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate} from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import PasswordStrength from "../../../components/auth/PasswordStrength";
import { ArrowLeft,Eye, EyeOff,MapPin} from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'

export default function Workersignup() {

const onSubmit = async (e) => {
  e.preventDefault();

  // 1. Required fields
  if (
    firstname.trim() === "" ||
    lastname.trim() === "" ||
    phone === "" ||
    email.trim() === "" ||
    password === "" ||
    confirmPassword === "" ||
    profession === "" ||
    location.trim() === "" ||
    agree === false
  ) {
    setErrors({ required: "Something is missing" });
    return;
  }

  if (!isValidPhoneNumber(phone)) {
  setErrors({ phone: "Invalid phone number" });
  return;
  }

  // 4. Password strength
  const passwordChecks = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  if (
    !passwordChecks.length ||
    !passwordChecks.uppercase ||
    !passwordChecks.lowercase ||
    !passwordChecks.number ||
    !passwordChecks.special
  ) {
    setErrors({ password: "Password does not meet the requirements" });
    return;
  }

  // 5. Confirm password
  if (password !== confirmPassword) {
    setErrors({ confirmPassword: "Passwords do not match" });
    return;
  }

  // 6. Profession
  if (profession === "") {
    setErrors({ profession: "Please select a profession" });
    return;
  }

  // 7. Location
  if (location.trim().length < 2) {
    setErrors({ profession: "Invalid location" });
    return;
  }

  // 8. Everything is valid
  const workFlow = {
    firstname: firstname,
    lastname: lastname,
    phone,
    email: email,
    password,
    confirmPassword,
    profession,
    location: location,
    latitude:latitude,
    longitude:longitude,
  };

  try {
    const response = await fetch("/api/auth/worker/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body : JSON.stringify(workFlow),
    });

    const text = await response.text();
    setResult(text);
    if (response.ok)
        navigate("/worker-dashboard");
  }
  catch (err) {
    console.error(err);
    setResult("Failed to connect to the server.");
  }

  console.log("Form is valid:", workFlow);
};

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState("");
  const navigate = useNavigate();

  const getCity = async () => {
    try {
      
        const apiKey = import.meta.env.VITE_IPGEOLOCATION_API_KEY;        
        
        const response = await fetch(`https://api.ipgeolocation.io/v3/ipgeo?apiKey=90770b993dd04b3fb95b4aa007f9fd0c&include=*`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        setLocation(data.location?.city || "");
        setLatitude(data.location?.latitude || 0);
        setLongitude(data.location?.longitude || 0);

      } catch (error) {
        console.error("Failed to fetch city:", error);
      }
  };

  useEffect(() => {getCity();}, []);
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="grid min-h-screen w-full lg:grid-cols-[30%_70%]">

        {/* Sidebar */}
        <SignupSidebar role="worker"/>

        {/* Form */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-lg">

            <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
              <Link
                className="flex items-center gap-1 font-semibold text-[#087f77] hover:text-[#066b65]"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft size={16} />
                <span>back</span>
              </Link>
            </div>

            <h2 className="text-2xl font-bold text-[#17243d]">
              Create your worker account
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Get discovered by customers looking for your skills.
            </p>

            <form onSubmit={onSubmit} className="mt-8">

              <div className="mb-4 flex gap-3">

                <div className="w-1/2">
                  <label
                    htmlFor="firstname"
                    className="mb-2 block text-sm font-medium text-slate-600"
                  >
                    First Name: <span className="text-red-500">*</span>
                  </label>

                  <input
                    onChange={(e) => setFirstname(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                    type="text"
                    id="firstname"
                    placeholder="abdessamad"
                    required
                  />

                  {errors.firstname && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.firstname}
                    </p>
                  )}
                </div>

                <div className="w-1/2">
                  <label
                    htmlFor="lastname"
                    className="mb-2 block text-sm font-medium text-slate-600"
                  >
                    Last Name: <span className="text-red-500">*</span>
                  </label>

                  <input
                    onChange={(e) => setLastname(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                    type="text"
                    id="lastname"
                    placeholder="bouabbadi"
                    required
                  />

                  {errors.lastname && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.lastname}
                    </p>
                  )}
                </div>

              </div>

              <div className="mb-5">
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Phone: <span className="text-red-500">*</span>
                </label>

                <PhoneInput
                  className="flex gap-2 items-center w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus-within:border-[#087f77] focus-within:ring-2 focus-within:ring-teal-100
                  [&_input]:flex-1
                  [&_input]:border-0
                  [&_input]:outline-none
                  [&_input]:bg-transparent
                  [&_input]:text-sm"
                  placeholder="6X XX XX XX"
                  defaultCountry="MA"
                  value={phone}
                  onChange={setPhone}
                  required
                />

                {errors.phone && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className="mb-5">
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Email: <span className="text-red-500">*</span>
                </label>

                <input
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                  type="email"
                  id="email"
                  placeholder="example@example.com"
                  required
                />

                {errors.email && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.email}
                  </p>
                )}
              </div>

              <div className="mb-5">
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Password: <span className="text-red-500">*</span>
                </label>

                <div className="relative">

                  <input
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="••••••••"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>

                </div>

                {errors.password && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.password}
                  </p>
                )}

                <PasswordStrength password={password} />
              </div>

              <div className="mb-5">
                <label
                  htmlFor="confirmpassword"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Confirm Password: <span className="text-red-500">*</span>
                </label>

                <div className="relative">

                  <input
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmpassword"
                    placeholder="••••••••"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>

                </div>

                {errors.confirmPassword && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <div className="mb-5">
                <label
                  htmlFor="profession"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Profession: <span className="text-red-500">*</span>
                </label>

                <select
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                  id="profession"
                  required
                >
                  <option value="">Select...</option>
                  <option value="Electrician">Electrician</option>
                  <option value="Plumber">Plumber</option>
                  <option value="Painter">Painter</option>
                  <option value="Mason">Mason</option>
                  <option value="Carpenter">Carpenter</option>
                  <option value="Welder">Welder</option>
                  <option value="Other">Other</option>
                </select>

                {errors.profession && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.profession}
                  </p>
                )}
              </div>

          <div className="mb-6">
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-medium text-slate-600"
              >
                Your Location <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  value={location}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none cursor-not-allowed"
                  type="text"
                  id="location"
                  placeholder="Detecting your location..."
                  required
                />

                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#087f77]">
                  <MapPin size={18} />
                </span>
              </div>

              {errors.location && (
                <p className="mt-1 text-xs text-red-500">
                  {errors.location}
                </p>
              )}
          </div>

              <label className="mb-4 flex items-start gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-1 accent-teal-600 rounded"
                  required
                />

                <span className="text-sm text-slate-600">
                  I agree to MOQAF's{' '}
                  <Link to="https://google.com/">
                    <span className="text-teal-700 hover:underline cursor-pointer">
                      Terms of Service
                    </span>
                  </Link>
                  {' '}and{' '}
                  <Link to="https://google.com/">
                    <span className="text-teal-700 hover:underline cursor-pointer">
                      Privacy Policy
                    </span>
                  </Link>
                </span>
              </label>

              {errors.agree && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.agree}
                </p>
              )}

              <button
                type="submit"
                className="mb-4 w-full button button--primary"
              >
                Continue to Profile Setup
              </button>

            </form>

            <div className="mb-6 flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400">
                or continue with
              </span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button"onClick={() => {window.location.href ="http://localhost:8888/api/auth/oauth2/start/google?role=customer";}}className="flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700">
                <svg viewBox="0 0 24 24" className="w-4 h-4"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Continue with Google
              </button>
              <button type="button"onClick={() => {window.location.href ="http://localhost:8888/api/auth/oauth2/start/intra?role=customer";}} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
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

            <p className="mt-6 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                onClick={() => navigate("AuthPage/login")}
                className="hover:border-teal-400 hover:border-b hover:text-teal-700 transition-colors"
              >
                <span className="text-teal-700">
                  Sign in
                </span>
              </Link>
            </p>

          {result && (
            <pre className="mt-6 whitespace-pre-wrap rounded-xl bg-slate-800 p-4 text-left text-green-400">
              {result}
            </pre>
          )}
          </div>
        </div>

      </div>
    </div>
  )
}


// {
//     id: 1,
//     rating: 4.9,
//     reviews: 124,
//     price: 150,
//     experience: 6,
//     Maximumprice: 300,
//     Minimumprice: 150,
//     distance: 0.4,
//     available: true,
//     location: "Near your location",
//     reliability: 92,
//     isVerified: true,
//     availableSlots: [
//       {
//         id: 0,
//         start: "2026-10-25T10:00",
//         end: "2026-10-25T18:00",
//       },
//     ],
//     latitude: 32.8791,
//     longitude: -6.9075,
//   },