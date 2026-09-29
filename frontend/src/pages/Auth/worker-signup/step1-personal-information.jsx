import { useState } from "react";
import { Link, useNavigate} from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import PasswordStrength from "../../../components/auth/PasswordStrength";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import { Logo } from "../../../Home/LandingPage";

export default function S1PersonalInfo() {

const onSubmit = (e) => {
  e.preventDefault();

  // 1. Required fields
  if (
    fullname.trim() === "" ||
    phonenumber === "" ||
    city === ""
  ) {
    setErrors({ required: "Something is missing" });
    return;
  }
  // 2. phone number
  if (!isValidPhoneNumber(phonenumber)) {
  setErrors({ phonenumber: "Invalid phone number" });
  return;
  }

  // 3. City
  if (city.trim().length < 2) {
    setErrors({ city: "Invalid city" });
    return;
  }

  // 4. Everything is valid
  const workerFlow = {
    fullname: fullname,
    city: city,
    phonenumber: phonenumber,
 
  };

  console.log("Form is valid:", workerFlow);
  navigate("/step2-profession");
};

  const [fullname, setFullname] = useState("");
  const [phonenumber, setPhonenumber] = useState("");
  const [city, setCity] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex">
    <div className="flex-1 bg-slate-50 px-4 py-8 sm:p-8 flex flex-col justify-center items-center text-black overflow-y-auto">
      <Logo className="flex items-center gap-1 text-xs text-slate-500 hover:text-sm transition-all duration-100"/>
      <div className="flex items-center justify-between w-full max-w-sm mb-6">
        <Link to="/signup/worker/" type="button" className="flex items-center gap-1 text-xs text-slate-500 hover:text-sm transition-all duration-100" to="/"> back</Link>
      </div>
      <h1 className="w-full lg:max-w-md space-y-4 text-2xl font-bold mb-1">Personal Information</h1>
      <p className="w-full lg:max-w-md space-y-4 text-sm text-slate-400 mb-6">
        Tell us about yourself.
      </p>

        <form className="w-full max-w-sm lg:max-w-md space-y-4"
          onSubmit={onSubmit}>
            <div>
            <label className="flex-1 block text-sm font-medium mb-2" htmlFor="fullname">Full name: <span className="text-red-500">*</span></label>
            <input
              onChange={(e) => setFullname(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
              type="text" 
              id="fullname"
              required
            />
            {errors.fullname && (
              <p className="text-red-500 text-xs mt-1">
                {errors.fullname}
              </p>
            )}
            </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="phone"> Phone number <span className="text-red-500">*</span></label>
          <PhoneInput
            className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400
                      [&_input]:flex-1
                      [&_input]:border-0
                      [&_input]:outline-none
                      [&_input]:bg-transparent
                      [&_input]:text-sm
                      [&_input]:ml-2"
            defaultCountry="MA"
            value={phonenumber}
            onChange={setPhonenumber}
            required
          />
          {errors.phonenumber && (
            <p className="text-red-500 text-xs mt-1">
              {errors.phonenumber}
            </p>
          )}
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="city">City <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setCity(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="text"
          id="city"
          required
          />
          {errors.city && (
            <p className="text-red-500 text-xs mt-1">
              {errors.city}
            </p>
          )}
          </div>

          <div>
             <button
              type="submit"
              className="mb-4 w-full button button--primary">
              Continue
            </button>
          </div>
        </form>
    </div>
    </div>
  )
}