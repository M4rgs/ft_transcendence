import { useState, useRef } from "react";
import {Save, ShieldCheck, Edit3, Check, Upload, Image, X, Eye, ArrowUp, ArrowDown, Pencil} from "lucide-react";
import { handleAvatarChange } from "../components/uploadApi";

const email = "itstaha0000@gmail.com" //profile


const emailVerified = true;
const identityVerified = true;
const professionalVerified = true;

export const Metric = ({label,value,note}) => 
    <div className="bg-white border border-slate-100 rounded-2xl p-4"><p className="text-xs text-slate-400">{label}</p><p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>{note&&<div className="mt-3 flex items-center gap-1.5 text-xs text-amber-200">{note > 0 ? <ArrowUp size={12} className="text-green-300" /> : <ArrowDown size={12} className="text-red-300" /> }{note > 0 ? <span className="text-green-300 font-semibold">{note} %</span> : <span className="text-red-300 font-semibold">{note} %</span>}</div>}
    </div>;


const Button = ({children,primary,onClick,danger}) => 
(
  <button onClick={onClick} className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${primary?'bg-teal-700 text-white hover:bg-teal-800':danger?'bg-red-50 text-red-600':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{children}</button>
);

function PublicPreview({ onClose, profile , jobStats}) {

    const avatar = `/api/worker/profile/avatar/${profile.avatar}`;
    return (
        <div className="fixed inset-0 z-50 bg-slate-950/50 p-4 sm:p-8 overflow-y-auto">
            <div className="max-w-3xl mx-auto bg-slate-50 rounded-3xl overflow-hidden">
                <div className="bg-amber-700 h-28 relative">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-xl"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-7">
                    <img
                        src={avatar}
                        alt={`${profile?.firstname} ${profile?.lastname}`}
                        className="w-24 h-24 object-cover rounded-2xl border-4 border-white -mt-20 relative"
                    />

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mt-3">
                        <div>
                            <h3 className="text-2xl font-bold">
                                {profile?.firstname} {profile?.lastname}
                            </h3>
                            <p className="text-sm text-amber-700 font-semibold">
                                {profile?.profession} · {profile?.location}
                            </p>
                            <p className="text-sm text-slate-500 mt-1">
                                {profile?.location}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                        <Metric label="Customer Rating" value={`${profile.rating} ★`} />
                        <Metric label="Experience" value={`${profile.experience} years`} />
                        <Metric label="Jobs Completed" value={jobStats.completed} />
                    </div>

                    <div className="bg-white rounded-2xl p-5 mt-5">
                        <h4 className="font-bold">About</h4>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{profile.about}.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ProfileForm({title, fields, values, endpoint, fieldKeys, updateProfile})
{
    const [formValues, setFormValues] = useState(values.map(String));
    const [savedValues, setSavedValues] = useState(values.map(String));
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    
    async function handleSave()
    {
        setSaving(true);
        setError("");

        const data = {};

        fieldKeys.forEach((key, i) => {
            data[key] = formValues[i];
        });

        try {
            const response = await fetch(endpoint, {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                throw new Error("Failed to save changes");
            }

            const updatedValues = {};

            fieldKeys.forEach((key, i) => {
              const value = formValues[i];
            
            
                if (key === "yearsofExperience") 
                    updatedValues.experienceTime = Number(value);

                else if (key === "serviceArea")
                    updatedValues.location = value;

                else
                    updatedValues[key] = value;
            });

            updateProfile(updatedValues);

            setSavedValues([...formValues]);
            setEditing(false);
        } 
        catch (err) {
            setError(err.message);
        } 
        finally {
            setSaving(false);
        }
    }

    function handleCancel()
    {
        setFormValues([...savedValues]);
        setEditing(false);
        setError("");
    }

    function renderField(x, i) {
      const isExperience = fieldKeys[i] === "yearsofExperience";
      const isProfession = fieldKeys[i] === "profession";
      const isFirstName = fieldKeys[i] === "firstname";
      const isLastName = fieldKeys[i] === "lastname";
        
      const isReadOnly = !editing || isFirstName || isLastName;
        
      if (isProfession && editing) {
        return (
          <select
            value={formValues[i]}
            onChange={e =>
              setFormValues(prev =>
                prev.map((v, index) =>
                  index === i ? e.target.value : v
                )
              )
            }
            className="block w-full rounded-xl px-3 py-2.5 mt-1 text-xs bg-white border border-amber-300"
            required
          >
            <option value="">Select profession...</option>
            <option value="Electrician">Electrician</option>
            <option value="Plumber">Plumber</option>
            <option value="Painter">Painter</option>
            <option value="Mason">Mason</option>
            <option value="Carpenter">Carpenter</option>
            <option value="Welder">Welder</option>
            <option value="Other">Other</option>
          </select>
        );
      }
    
      return (
        <input
          type={isExperience && editing ? "number" : "text"}
          min={isExperience && editing ? 0 : undefined}
          value={isExperience && !editing ? (formValues[i] !== "" ? `${formValues[i]} years` : "") : formValues[i]}
          readOnly={isReadOnly}
          onChange={e =>
            setFormValues(prev =>
              prev.map((v, index) =>
                index === i ? e.target.value : v
              )
            )
          }
          className={`block w-full rounded-xl px-3 py-2.5 mt-1 text-xs font-normal outline-none ${
            isReadOnly ? "bg-slate-50 border border-transparent text-gray-500 cursor-not-allowed" : "bg-white border border-amber-300 focus:ring-2 focus:ring-amber-100"
          }`}
        />
      );


}   


    return (
        <div className="bg-white border border-slate-100 rounded-2xl p-5">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm">{title}</h3>

                {editing ? (
                    <div className="flex items-center gap-3">
                        <button type="button" onClick={handleCancel} className="text-xs text-slate-500">
                            Cancel
                        </button>
                        <button type="button" onClick={handleSave} disabled={saving} className="flex items-center gap-1 text-xs text-amber-700 font-semibold">
                            <Save size={14}/>
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                ) : (
                    <button type="button" onClick={() => setEditing(true)} className="text-slate-400 hover:text-amber-700">
                        <Edit3 size={14}/>
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
                {fields.map((x, i) => (
                    <label
                        key={x}
                        className="text-[10px] font-bold text-slate-500"
                    >
                        {x}
                        {renderField(x, i)}
                    </label>
                ))}
            </div>

            {error && (<p className="text-xs text-red-500 mt-3">{error}</p>)}
        </div>
    );
}



export function ProfileSection({profile, updateProfile, jobsData}) {

    const [showPreview, setShowPreview] = useState(false);
    const avatar = profile?.avatar ? `/api/worker/profile/avatar/${profile.avatar}` : "/default-avatar.png";
    const fileInputRef = useRef(null);

    const jobStats = (jobsData?.monthlyJobs || []).reduce(
        (total, month) => ({
            completed: total.completed + Number(month.completed || 0),
            cancelled: total.cancelled + Number(month.cancelled || 0),
            noShow: total.noShow + Number(month.noShow || 0),
            pending: total.pending + Number(month.pending || 0)
        }),
        {
            completed: 0,
            cancelled: 0,
            noShow: 0,
            pending: 0
        }
    );
    return (  
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        My Profile
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Keep your information complete and accurate.
                    </p>
                </div>

                <Button onClick={()=>setShowPreview(true)}> Preview Public Profile</Button>
            </div>

            {/* Profile Bar */}
            <div className="bg-amber-700 text-white rounded-2xl p-5 flex items-center gap-5">
                <div className="relative w-20 h-20 group">
                    <img
                        src={avatar}
                        alt="Profile avatar"
                        className="w-20 h-20 rounded-2xl object-cover"
                    />

                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={(e) => handleAvatarChange(e, updateProfile)}
                    />

                    <button
                        type="button"
                        onClick={() => fileInputRef.current.click()}
                        className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4
                        bg-blue-600 text-white p-1.5 rounded-full shadow-md
                        opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                        <Pencil size={10} />
                    </button>
                </div>

                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold">
                            {profile.firstname} {profile.lastname}
                        </h3>
                        <ShieldCheck size={17} className="text-green-500" />
                    </div>

                    <p className="text-sm text-amber-400 mt-1">{profile.profession} · {profile.location}</p>

                    <div className="flex gap-5 mt-3 text-xs">
                        <span>★ {profile.rating} Rating</span>
                        <span>96% Reliability</span>
                        <span>{jobStats.completed} Jobs</span>
                    </div>

                </div>
                                
            </div>

            {/* Infromation Bar */}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">

                    <ProfileForm title="Personal Information" fields={['First Name', 'Last Name', 'Phone', 'Email', 'Location', 'About']} values={[profile.firstname, profile.lastname, profile.phone, email, profile.location, (profile.about || '...')]} endpoint="/api/worker/profile/personal" fieldKeys={['firstname', 'lastname', 'phone', 'email', 'location', 'about']} updateProfile={updateProfile}/>

                    <ProfileForm title="Professional Information" fields={['Professions', 'Skills', 'Service Area', 'Years of Experience']} values={[profile.profession, profile.primarySkills, profile.location, profile.experience]} endpoint="/api/worker/profile/profession" fieldKeys={['profession', 'primarySkills', 'serviceArea', 'experience']} updateProfile={updateProfile}/>

                    <ProfileForm title="Pricing" fields={['Minimum Price', 'Maximum Price', 'Emergency Price']} values={[profile.minimumRate, profile.maximumRate, profile.emergencyPrice]} endpoint="/api/worker/profile/pricing" fieldKeys={['minimumRate', 'maximumRate', 'emergencyPrice']} updateProfile={updateProfile}/>
                </div>

                {/* Right Column*/}
                <div className="space-y-6">

                    {/* Verification */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-5">
                        <h3 className="font-bold text-sm">Verification</h3>

                        {[
                            { label: "Email verified", verified: emailVerified },
                            { label: "Identity verified", verified: identityVerified },
                            { label: "Professional verification", verified: professionalVerified }
                        ].map(({ label, verified }) => (
                            <div key={label} className="flex items-center gap-2 mt-3 text-xs text-slate-600">
                                {verified ? (
                                    <Check size={14} className="text-emerald-600 shrink-0" />
                                ) : (
                                    <X size={14} className="text-red-500 shrink-0" />
                                )}
                                {label}
                            </div>
                        ))}
                    </div>
                    

                    {/* Portfolio */}
                    <div className="bg-white border border-slate-100 rounded-2xl p-5">
                        <h3 className="font-bold text-sm">Portfolio</h3>
                    
                        <div className="grid grid-cols-2 gap-2 mt-3">
                            {[1, 2, 3].map(x => (
                                <div key={x} className="h-20 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                                    <img  className="h-20 w-80 rounded-xl bg-slate-100 flex items-center "/>  {/* mn b3d ghadi ndir map of igames from backend bach ndirhom hna */}
                                </div>
                            ))}

                            <button className="h-20 rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-[10px]">
                                <Upload size={17} />
                                Upload
                            </button>
                        </div>
                    </div>
                </div>
                        
            </div>

        {showPreview && (<PublicPreview onClose={() => setShowPreview(false)} profile={profile} jobStats={jobStats} />)}

        </div>
    );
}