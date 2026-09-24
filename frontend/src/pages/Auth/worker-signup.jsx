import { useState } from "react";
import PhoneInput from 'react-phone-number-input'
import SignupSidebar from "../../components/auth/SignupSidebar";
import PasswordStrength from "../../components/auth/PasswordStrength";
import { Link } from "react-router-dom";

export default function Workersignup() {

  const onSubmit = (e) => {
  e.preventDefault();

  if (fullName === "" ||
      phone === "" ||
      email === "" ||
      password === "" ||
      confirmPassword === "" ||
      profession === "" ||
      location === "" ||
      agree === false

  ) {
    console.error("samething is missing");
    return;
  }

  const workerFlow = {
    fullName,
    phone,
    email,
    password,
    confirmPassword,
    profession,
    location,
    agree
  };

  console.log(workerFlow);
};
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [agree, setAgree] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex">
    <div className="w-[30%] shrink-0 [&>div]:h-full">
      <SignupSidebar />
    </div>
    <div className="flex-1 bg-slate-50 p-8 flex flex-col justify-center items-center text-black">
      <div className="flex items-center justify-between w-full max-w-sm mb-6">
        <button type="button" className="text-xs text-slate-500">← Back</button>
          <div className="flex items-center gap-1 border border-slate-200 rounded-full p-1">
            <button
            type="button"
            className="px-2 py-1 text-xs rounded-full bg-teal-600 text-white"
            >EN
            </button>
            <button
            type="button"
            className="px-2 py-1 text-xs rounded-full text-slate-500"
            >FR
            </button>
          </div>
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
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
            type="text" 
            id="fullname"
            placeholder="abdessamad bouabbadi"
            required
            />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="phone"> Phone: <span className="text-red-500">*</span></label>
          <PhoneInput
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400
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

          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="email">Email: <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setEmail(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="email"
          id="email"
          placeholder="example@gmail.com"
          required
          />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="password">Password: <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="password"
          id="password"
          placeholder="••••••••"
          required
          />
          </div>
          <PasswordStrength password={password} />

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="confirmpassword">Confirm Password: <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="password"
          id="confirmpassword"
          placeholder="••••••••"
          required
          />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="profession">Profession :</label>
          <select
          onChange={(e) => setProfession(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          id="profession"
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
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="location">Location: <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setLocation(e.target.value)}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="text"
          id="location"
          placeholder="Casablanca, Maarif"
          required
          />
          </div>

          <div className="flex items-center gap-2">
          <input
          onChange={(e) => setAgree(e.target.checked)}
          id="i-agree"
          type="checkbox"
          required
          className="mt-1 h-5 w-5 accent-teal-600 cursor-pointer"
          />
          <label
            className="text-sm text-slate-600 leading-6"
            htmlFor="i-agree"
          >
            I agree to MOQAF's{" "}
            <Link
              to="https://www.google.com/"
              className="text-teal-600 hover:border-b hover:border-teal-400  transition-colors "
            >
              <span className="text-teal-700">Terms of Service</span>
            </Link>{" "}
            and{" "}
            <Link
              to="https://www.google.com/"
              className="text-teal-600 hover:border-teal-400 hover:border-b hover:text-teal-700 transition-colors "
            >
              <span className="text-teal-700">Privecy Policy</span>
            </Link>
          </label>
          </div>

          <div>
            <button
            className="w-full py-3 rounded-lg bg-teal-600 text-sm flex items-center justify-center gap-2 hover:bg-teal-700 transition-colors duration-300"
            type="submit">
              <span className="text-white">Continue to Profile Setup</span>
            <span className="text-white">→</span>
            </button>
          </div>
          <div className="flex items-center gap-3 my-5">
            <div className="h-px bg-slate-200 flex-1"></div>
            <span className="text-xs text-slate-400">or continue with</span>
            <div className="h-px bg-slate-200 flex-1"></div>
          </div>
          <div className="flex gep-3">
            <button
            type="button"
            className="flex-1 border border-slate-200 rounded-md py-2 text-sm bg-white hover:bg-slate-50 transition-colors duration-200">
              Google
            </button>
            <button
              type="button"
              className="flex-1 border border-slate-200 rounded-md py-2 text-sm bg-white hover:bg-slate-50 transition-colors duration-200">
                Phone
            </button>
          </div>
          <p className="text-center text-xs text-slate-500 mt-4">
            Already have an account?{" "}
            <button
            type="button"
            className="text-teal-600 font-medium hover:text-teal-900 transition-colors duration-200">Login</button>
          </p>
        </form>
      </section>
    </div>
    </div>
  )
}