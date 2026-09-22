import { useState } from "react";
import PhoneInput from 'react-phone-number-input'
import SignupSidebar from "../../components/auth/SignupSidebar";
import { useForm } from "react-hook-form"

export default function Workersignup() {
  const {
    register,
    handleSubmit,
  } = useForm();
  const onSubmit = (data) => {
    console.log(data);
  };
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [agree, setAgree] = useState(false);

  const workerFlow = {
    fullName: fullName,
    phone: phone,
    email: email,
    password: password,
    confirmPassword: confirmPassword,
    profession: profession,
    location: location,
    agree: agree
  }
  return (
    <div className="flex h-screen">
    <SignupSidebar />
    <div className="w-[80%] bg-slate-50 p-8 flex flex-col justify-center items-center text-black">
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

        <form className="w-full max-w-sm space-y-4"
          onSubmit = {handleSubmit(onSubmit)}>
          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="full-name">FullName: </label>
          <input
            {...register("fullName")}
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
            type="text" 
            id="full-name"
            placeholder="abdessamad bouabbadi"
            />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="phone"> Phone: </label>
          <input
          {...register("phone")}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="tel"
          id="phone"
          placeholder="0698422187"
          />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="email">Email: </label>
          <input
          {...register("email")}
          className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="email"
          id="email"
          placeholder="example@gmail.com"
          />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="password">Password: </label>
          <input
          {...register("password")}
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="password"
          id="password"
          placeholder="••••••••"
          />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="confirmpassword">Confirm Password</label>
          <input
          {...register("confirmPassword")}
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="password"
          id="confirmpassword"
          placeholder="••••••••"
          />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="profession">Profession :</label>
          <select
          {...register("profession")}
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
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
          <label className="block text-sm font-medium mb-2" htmlFor="location">Location :</label>
          <input
          {...register("location")}
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="text"
          id="location"
          placeholder="Casablanca, Maarif"
          />
          </div>

          <div className="flex items-center gap-2">
          <input
          {...register("agee")}
          id="i-agree"
          type="checkbox"
          />
          <label className="text-sm text-slate-500" htmlFor="i-agree"> I agree to MOQAF's Terms of Service and Privacy Policy  </label>
          </div>

          <div>
            <button
            className="w-full py-3 rounded-lg font-medium font-medium bg-teal-600 text-white text-sm flex items-center justify-center gap-2 hover:bg-teal-700 transition-colors duration-300"
            type="submit">
              <span>Continue to Profile Setup</span>
            <span>→</span>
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