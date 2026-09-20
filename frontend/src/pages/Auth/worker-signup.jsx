import { useState } from "react";


export default function Workersignup() {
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
    <div className="relative w-[30%] bg-gradient-to-b from-teal-800 to-teal-500 p-8 flex flex-col justify-center text-white">
      <h1 className="text-5xl font-bold tracking-wide">MOQAF</h1>
      <section>
        <p className="text-lg font-medium mt-4">Find trusted skilled workers near you.</p>
        <ul className="space-y-4 mt-8">
          <li className="text-sm">Find workers on the map</li>
          <li className="text-sm">Trust & reliability scores</li>
          <li className="text-sm">Real-time analytics</li>
          <li className="text-sm">Direct communication</li>
        </ul>
        <p className="text-sm mt-10">Morocco's digital skilled worker marketplace</p>
      </section>
    </div>
    <div className="w-[70%] bg-slate-50 p-8 flex flex-col justify-center items-center text-black">
      <div className="flex items-center justify-between w-full max-w-sm mb-6">
        <button type="button" className="text-xs text-slate-500">← Back</button>
          <div className="flex items-center gap-1 border border-slate-200 rounded-full p-1">
            <button
            type="button"
            className="px-2 py-1 text-xs"
            >EN
            </button>
            <button
            type="button"
            className="px-2 py-1 text-xs"
            >FR
            </button>
          </div>
      </div>
      <h1 className="text-2xl font-bold mb-1">Create your worker account</h1>
      <p className="text-sm text-slate-400 mb-6">
        Get discovered by customers looking for your skills.
      </p>
      <section>

        <form className="w-full max-w-sm space-y-4" onSubmit={(event) => {
          event.preventDefault();
          console.log(fullName)
          console.log(phone)
          console.log(email)
          console.log(password)
          console.log(confirmPassword)
          console.log(profession)
          console.log(location)
          console.log(agree)
          if (fullName === "" || phone === "" || email === "" ||
              password === "" || confirmPassword === "" || profession === ""||
              location === "" || agree === false) {
                console.log("Error : empty line" );
                return;
              }
          if (password !== confirmPassword) {
            console.log("Error :");
            return ;
          }
          console.log("Form is valid")
        }}>
          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="full-name">FullName: </label>
          <input
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
            type="text" 
            id="full-name"
            placeholder="abdessamad bouabbadi"
            onChange={(event) => {
              setFullName(event.target.value);
            }}/>
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="phone"> Phone: </label>
          <input
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="tel"
          id="phone"
          placeholder="0698422187"
          onChange={(event) => {
            setPhone(event.target.value);
          }} />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="email">Email: </label>
          <input
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="email"
          id="email"
          placeholder="example@gmail.com"
          onChange={(event) => {
            setEmail(event.target.value);
          }} />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="password">Password: </label>
          <input
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="password"
          id="password"
          placeholder="xxxxxxxx"
          onChange={(event) => {
            setPassword(event.target.value);
          }} />
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="confirmpassword">Confirm Password</label>
          <input
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="password"
          id="confirmpassword"
          placeholder="xxxxxxxx"
          onChange={(event) => {
            setConfirmPassword(event.target.value);
          }}/>
          </div>

          <div>
          <label className="block text-sm font-medium mb-2" htmlFor="profession">Profession :</label>
          <select
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          id="profession"
          onChange={(event) => {
            setProfession(event.target.value);
          }}>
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
            className="w-full border border-slate-300 rounded-md px-3 py-2 bg-white text-sm"
          type="text"
          id="location"
          placeholder="Casablanca, Maarif"
          onChange={(event) => {
            setLocation(event.target.value);
          }}/>
          </div>

          <div className="flex items-center gap-2">
          <label className="block text-sm font-medium mb-2" htmlFor="i-agree"> I agree to MOQAF's Terms of Service and Privacy Policy  </label>
          <input
          id="i-agree"
          type="checkbox"
          onChange={(event) => {
            setAgree(event.target.checked);
          }}/>
          </div>

          <div>
            <button
            className="w-full py-3 rounded-lg font-medium font-medium bg-slate-900 text-white"
            type="submit">Continue to Profile Setup </button>
          </div>
        </form>
      </section>
    </div>
    </div>
  )
}