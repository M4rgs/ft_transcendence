
import { useState } from "react";
import { Link } from "react-router-dom";
import 'react-phone-number-input/style.css'
import Plumber from "../../../assets/plum.svg";
import PhoneInput from 'react-phone-number-input'
import { ArrowLeft,Eye, EyeOff} from "lucide-react";

import "../../../App.css";

export default function costumerSignup() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);


  const [result, setResult] = useState("");


  const handlePhoneChange = (value) => {
    setPhoneNumber(value);
  };
  

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword((prev) => !prev);
  };
  
  async function sendName(e) {
    e.preventDefault();

    try {
      const response = await fetch("/api/auth/customer/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstname: firstName,
          lastname: lastName,
          phonenumber: phoneNumber,
          password: password,
          confirmpassword: confirmPassword,
          
        }),
      });

      const text = await response.text();
      setResult(text);
    } catch (err) {
      console.error(err);
      setResult("Failed to connect to the server.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="grid min-h-screen w-full lg:grid-cols-[30%_60%]">
        
        {/* tsawer */}
        <div className="hidden lg:flex bg-gradient-to-br from-cyan-800 to-teal-600 flex flex-col justify-between p-12 relative overflow-hidden">
          <div className="pointer-events-none absolute -right-16 top-14 h-72 w-72 rounded-full bg-[#56b7ae]/25" />
          <div className="pointer-events-none absolute -left-20 bottom-20 h-72 w-72 rounded-full bg-[#56b7ae]/25" />
          <div className="pointer-events-none absolute bottom-16 right-8 h-40 w-40 rounded-full bg-[#56b7ae]/30" />
          <div className="pointer-events-none absolute left-[28%] top-[43%] h-72 w-72 rounded-[2rem] bg-[#15978e]/60" />
  
            <div className="relative z-10 space-y-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-none overflow-hidden">
                  <img 
                    src={Plumber} 
                    alt="Plumber badge" 
                    className="h-8 w-8 object-cover" 
                  />
                </span>

                <span className="font-extrabold text-2xl text-slate-900 tracking-tight">MOQAF</span>
              </div>

              <p className="mt-2 text-cyan-100 text-sm">
                Find trusted skilled workers near you.
              </p>
            </div>

            <div className="relative space-y-6 my-8">
              {[
                { icon: '🗺️', text: 'Find workers on the map' },
                { icon: '🛡️', text: 'Trust & reliability scores' },
                { icon: '📊', text: 'Real-time analytics' },
                { icon: '💬', text: 'Direct communication' },
              ].map(({ icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <span className="text-2xl">{icon}</span>
                  <span className="text-white font-medium">{text}</span>
                </div>
              ))}
            </div>
            
            <div className="relative text-cyan-200 text-xs">
              Morocco's digital skilled worker marketplace
            </div>
          </div>


        {/* 3mr lform */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-lg">
            <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
              <Link
                to="/"
                className="flex items-center gap-1 font-semibold text-[#087f77] hover:text-[#066b65]"
              >
                <ArrowLeft size={16} />
                <span>Back</span>
              </Link>
          </div>


            <h2 className="text-2xl font-bold text-[#17243d]">Create your account</h2>
            <p className="mt-1 text-sm text-slate-500">
              Join MOQAF and find trusted workers near you.
            </p>

            <form onSubmit={sendName} className="mt-8">
              <div className="mb-4 flex gap-3">
              <div className="w-1/2">
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  First Name
                </label>

                <input
                  id="firstName"
                  type="text"
                  placeholder="Taha"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-cyan-100"
                />
              </div>

              <div className="w-1/2">
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Last Name
                </label>

                <input
                  id="lastName"
                  type="text"
                  placeholder="Mounir"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-cyan-100"
                />
              </div>
            </div>

            <div className="mb-5">
      <label
        htmlFor="phonenumber"
        className="mb-2 block text-sm font-medium text-slate-600"
      >
        Phone Number
      </label>

      <PhoneInput
        id="phonenumber"
        placeholder="6X XX XX XX"
        defaultCountry="MA"
        onChange={handlePhoneChange}
        className="flex gap-2 items-center w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus-within:border-[#087f77] focus-within:ring-2 focus-within:ring-cyan-100"
      />
    </div>

            <div className="mb-5">
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-600">
                     Password
                 </label>

                 <div className="relative">
                   <input
                     id="password"
                     type={showPassword ? 'text' : 'password'}
                     placeholder="••••••••"
                     value={password}
                     onChange={(e) => setPassword(e.target.value)}
                     className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-cyan-100"
                   />

                 <button
                   type="button"
                   onClick={togglePasswordVisibility}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                 >
                   {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            <div className="mb-6">
                <label htmlFor="Confirmpassword" className="mb-2 block text-sm font-medium text-slate-600">
                     Confirm Password
                 </label>

                 <div className="relative">
                   <input
                     id="Confirmpassword"
                     type={showConfirmPassword ? 'text' : 'password'}
                     placeholder="••••••••"
                     value={confirmPassword}
                     onChange={(e) => setConfirmPassword(e.target.value)}
                     className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none placeholder:text-slate-400 focus:border-[#087f77] focus:ring-2 focus:ring-cyan-100"
                   />

                 <button
                   type="button"
                   onClick={toggleConfirmPasswordVisibility}
                   className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                 >
                   {showConfirmPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            <label className="mb-4 flex items-start gap-2.5 cursor-pointer group">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)}
                  className="mt-1 accent-cyan-600 rounded" required />
                <span className="text-sm text-slate-600">
                  I agree to MOQAF's{' '}
                  <Link to="https://google.com/"> <span className="text-cyan-700 hover:underline cursor-pointer">Terms of Service</span> </Link>
                  {' '}and{' '}
                 <Link to="https://google.com/"> <span className="text-cyan-700 hover:underline cursor-pointer">Privacy Policy</span> </Link>
                </span>
              </label>

            <button
              type="submit"
              className="mb-4 w-full py-3 px-6 rounded-xl bg-cyan-700 text-white font-semibold hover:bg-cyan-800 transition-colors mt-1 shadow-sm">
              Sign Up
            </button>
            </form>
          <div className="mb-6 flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400">or continue with</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700">
                <svg viewBox="0 0 24 24" className="w-4 h-4"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Google
              </button>
              <button type="button" className="flex items-center justify-center gap-2 py-2.5 px-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors text-sm font-medium text-slate-700">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#25D366"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M11.997 2.003C6.478 2.003 2 6.481 2 12c0 1.832.476 3.548 1.31 5.045L2 22l5.107-1.29A9.97 9.97 0 0011.997 22c5.52 0 9.997-4.478 9.997-9.997 0-5.52-4.478-9.997-9.997-10z"/></svg>
                Phone
              </button>
            </div>


          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-[#087f77] hover:text-[#066b65]"
            >
              Sign in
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
  );
}
