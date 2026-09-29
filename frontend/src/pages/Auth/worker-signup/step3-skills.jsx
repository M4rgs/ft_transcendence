import { useState } from "react";
import { Link, useNavigate} from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import PasswordStrength from "../../../components/auth/PasswordStrength";
import { ArrowLeft,Eye, EyeOff} from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input'
import { Logo } from "../../../Home/LandingPage";

export default function S3Skills() {

const onSubmit = (e) => {
  e.preventDefault();

  // 1. Required fields
  if (
    profession.trim() === "" ||
    specialization === ""
  ) {
    setErrors({ required: "Something is missing" });
    return;
    }


  // 2. profession
  if (profession.trim().length < 2) {
    setErrors({ profession: "Invalid profession" });
    return;
  }
  // 3. specialization
  if (specialization.trim().length < 2) {
    setErrors({ specialization: "Invalid specialization" });
    return;
  }
  // 4. Everything is valid
  const workerFlow = {
    profession: profession,
    specialization: specialization,
  };

  console.log("Form is valid:", workerFlow);
  navigate("/step2-profession");
};

  const [Profession, setProfession] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex">
    <div className="flex-1 bg-slate-50 px-4 py-8 sm:p-8 flex flex-col justify-center items-center text-black overflow-y-auto">
      <Logo className="flex items-center gap-1 text-xs text-slate-500 hover:text-sm transition-all duration-100"/>
      <div className="flex items-center justify-between w-full max-w-sm mb-6">
        <Link to="/signup/worker/" type="button" className="flex items-center gap-1 text-xs text-slate-500 hover:text-sm transition-all duration-100" to="/"><ArrowLeft size={14}/>back</Link>
      </div>
      <h1 className="w-full lg:max-w-md space-y-4 text-2xl font-bold mb-1">Your Skills</h1>
      <p className="w-full lg:max-w-md space-y-4 text-sm text-slate-400 mb-6">
        Tell customers what you are good at.
      </p>

        <form className="w-full max-w-sm lg:max-w-md space-y-4"
          onSubmit={onSubmit}>
            <div>
            <label className="flex-1 block text-sm font-medium mb-2" htmlFor="profession">Primary skills <span className="text-red-500">*</span></label>
            <input
              onChange={(e) => setProfession(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
              type="text" 
              id="profession"
              required
            />
            {errors.profession && (
              <p className="text-red-500 text-xs mt-1">
                {errors.profession}
              </p>
            )}
            </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="specialization">Additional skills <span className="text-red-500">*</span></label>
          <input
          onChange={(e) => setSpecialization(e.target.value)}
          className="w-full border border-slate-300 rounded-xl px-3 py-2 bg-white text-sm outline-none transition duration-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 hover:border-teal-400"
          type="text"
          id="specialization"
          required
          />
          {errors.specialization && (
            <p className="text-red-500 text-xs mt-1">
              {errors.specialization}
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