import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import PasswordStrength from "../../../components/auth/PasswordStrength";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
export default function Workersignup() {

const onSubmit = (e) => {
  e.preventDefault();

  // 1. Required fields
  if (
    fullName.trim() === "" ||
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

  // 2. Full name
  const nameParts = fullName.trim().split(/\s+/);

  if (
    nameParts.length < 2 ||
    nameParts.some((part) => part.length < 2)
  ) {
    setErrors({ fullname: "Please enter your first and last name" });
    return;
  }

  if (!isValidPhoneNumber(phone)) {
  setErrors({ phone: "Invalid phone number" });
  return;
  }
  // 3. Email
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email.trim())) {
    setErrors({ email: "Invalid email" });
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
  const workerFlow = {
    fullName: fullName.trim(),
    phone,
    email: email.trim(),
    password,
    confirmPassword,
    profession,
    location: location.trim(),
    agree,
  };

  console.log("Form is valid:", workerFlow);
};

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex">
    <div className="w-[30%] shrink-0 [&>div]:h-full">
      <SignupSidebar />
    </div>
    <div className="flex-1 bg-slate-50 p-8 flex flex-col justify-center items-center text-black">
      <div className="flex items-center justify-between w-full max-w-sm mb-6">
        <Link type="button" className="flex items-center gap-1 text-xs text-slate-500 hover:text-sm transition-all duration-100" onClick={() => navigate(-1)}><ArrowLeft size={14}/>back</Link>
      </div>
      <h1 className="text-2xl font-bold mb-1">Create your worker account</h1>
      <p className="text-sm text-slate-400 mb-6">
        Get discovered by customers looking for your skills.
      </p>
      <section>

        <form className="w-full max-w-3xl space-y-4"
          onSubmit={onSubmit}>
          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="fullname">FullName: <span className="text-red-500">*</span></label>
          <input
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
            type="text" 
            id="fullname"
            placeholder="abdessamad bouabbadi"
            required
          />
          {errors.fullname && (
            <p className="text-red-500 text-xs mt-1">
              {errors.fullname}
            </p>
          )}
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="phone"> Phone: <span className="text-red-500">*</span></label>
          <PhoneInput
            className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400
                      [&_input]:flex-1
                      [&_input]:border-0
                      [&_input]:outline-none
                      [&_input]:bg-transparent
                      [&_input]:text-sm
                      [&_input]:ml-2"
            placeholder="6XXXXXXXX"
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

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="email">Email: <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="email"
          id="email"
          placeholder="example@gmail.com"
          required
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">
              {errors.email}
            </p>
          )}
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="password">Password: <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
              type={showPassword ? "text" : "password"}
              id="password"
              placeholder="••••••••"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {errors.password && (
            <p className="text-red-500 text-xs mt-1">
              {errors.password}
            </p>
          )}
          </div>
          </div>
          <PasswordStrength password={password} />

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="confirmpassword">Confirm Password: <span className="text-red-500">*</span></label>
          <div className="relative">
          <input
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type={showConfirmPassword ? "text" : "password"}
          id="confirmpassword"
          placeholder="••••••••"
          required
          />
          {errors.confirmPassword && (
            <p className="text-red-500 text-xs mt-1">
              {errors.confirmPassword}
            </p>
          )}
          <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            </div>
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="profession">Profession: <span className="text-red-500">*</span></label>
          <select
          onChange={(e) => setProfession(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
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

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="location">Location: <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setLocation(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="text"
          id="location"
          placeholder="Casablanca, Maarif"
          required
          />
          {errors.location && (
            <p className="text-red-500 text-xs mt-1">
              {errors.location}
            </p>
          )}
          </div>

          <div className="flex items-center gep-2">
          
          <label className="mb-4 flex items-start gap-2.5 cursor-pointer group">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)}
                  className="mt-1 accent-teal-600 rounded" required />
                <span className="text-sm text-slate-600">
                  I agree to MOQAF's{' '}
                  <Link to="https://google.com/"> <span className="text-teal-700 hover:underline cursor-pointer">Terms of Service</span> </Link>
                  {' '}and{' '}
                 <Link to="https://google.com/"> <span className="text-teal-700 hover:underline cursor-pointer">Privacy Policy</span> </Link>
                </span>
              </label>
          {errors.agree && (
            <p className="text-red-500 text-xs mt-1">
              {errors.agree}
            </p>
          )}
          </div>

          <div>
             <button
              type="submit"
              className="mb-4 w-full button button--primary">
              Continue to Profile Setup
            </button>
          </div>
          <div className="flex items-center gep-3 my-5">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-xs text-slate-400">or continue with</span>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>
          <div className="flex gep-3 py-0">
            <button
              type="button"
              className="flex-1 border border-slate-200 rounded-xl py-3 text-sm bg-white flex items-center justify-center gep-2 hover:bg-slate-50 transition-colors duration-200"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M21.35 12.27c0-.79-.07-1.55-.22-2.27H12v4.3h5.24a4.48 4.48 0 0 1-1.94 2.94v2.45h3.14c1.84-1.69 2.91-4.18 2.91-7.42z"
                />
                <path
                  fill="#34A853"
                  d="M12 21.99c2.63 0 4.84-.87 6.45-2.36l-3.14-2.45c-.87.58-1.98.92-3.31.92-2.54 0-4.69-1.72-5.46-4.03H3.29v2.53A9.74 9.74 0 0 0 12 21.99z"
                />
                <path
                  fill="#FBBC05"
                  d="M6.54 14.07A5.86 5.86 0 0 1 6.23 12c0-.72.12-1.42.31-2.07V7.4H3.29A9.99 9.99 0 0 0 2.25 12c0 1.66.4 3.23 1.04 4.6l3.25-2.53z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.9c1.43 0 2.72.49 3.74 1.45l2.8-2.8C16.84 2.99 14.63 2 12 2a9.74 9.74 0 0 0-8.71 5.4l3.25 2.53C7.31 7.62 9.46 5.9 12 5.9z"
                />
              </svg>

              <Link to="https://www.google.com/"><span>Google</span></Link>
              </button>
              <button
                  type="button"
                  className="flex-1 border border-slate-200 rounded-xl py-3 text-sm bg-white flex items-center justify-center gep-2 hover:bg-slate-50 transition-colors duration-200"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M20 11.5C20 16.19 16.19 20 11.5 20c-1.02 0-2-.18-2.91-.51L4 21l1.51-4.59A8.46 8.46 0 0 1 3 11.5C3 6.81 6.81 3 11.5 3S20 6.81 20 11.5Z"
                      fill="#22C55E"
                    />
                  </svg>

                  <Link to="https://www.google.com/"><span>Phone</span></Link>
                </button>
          </div>
          <p className="text-center text-xs text-slate-500 mt-4">
            Already have an account?{" "}
            <Link
            type="button"
            onClick={() => navigate("/AuthPage/login")}
            className="hover:border-teal-400 hover:border-b hover:text-teal-700 transition-colors">
              <span className="text-teal-700">Login</span></Link>
          </p>
        </form>
      </section>
    </div>
    </div>
  )
}