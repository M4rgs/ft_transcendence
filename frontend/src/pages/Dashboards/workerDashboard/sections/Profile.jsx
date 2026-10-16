import { useState, useEffect } from "react";
import {Save, ShieldCheck, Edit3, Check, Upload, Image, X, Eye} from "lucide-react";

const firstName = "Taha"; //profile
const lastName = "Mounir" //profile
const phoneNumber = "+212 6 19 58 68 93" //profile
const email = "itstaha0000@gmail.com" //profile
const avatar = "https://avatars.githubusercontent.com/u/186235835?s=400&u=f7d9e443d252224f1260ad50af9d437f581cb224&v=4"; //profile
const profession = "Electrician";
const skills = "Repairs"; // should be a map of skills
const locationCity = "Agadir"; //profile
const localitation = "Ait Melloul, Agadir"; //profile


const emailVerified = true;
const identityVerified = true;
const professionalVerified = true;


const experienceTime = 12;
const rating = 4.9;
const completedJobs = 154;

const startingPrice = 150;
const hourlyPrice = 220;
const emergencyPrice = 350;

const Metric = ({label,value,note}) => 
    <div className="bg-white border border-slate-100 rounded-2xl p-4"><p className="text-xs text-slate-400">{label}</p><p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>{note&&<p className="text-[10px] text-emerald-600 mt-1">{note}</p>}
    </div>;

const Button = ({children,primary,onClick,danger}) => 
(
  <button onClick={onClick} className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${primary?'bg-teal-700 text-white hover:bg-teal-800':danger?'bg-red-50 text-red-600':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>{children}</button>
);

function PublicPreview({ onClose }) {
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
                        alt={`${firstName} ${lastName}`}
                        className="w-24 h-24 object-cover rounded-2xl border-4 border-white -mt-20 relative"
                    />

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mt-3">
                        <div>
                            <h3 className="text-2xl font-bold">
                                {firstName} {lastName}
                            </h3>
                            <p className="text-sm text-amber-700 font-semibold">
                                Verified {profession} · {locationCity}
                            </p>
                            <p className="text-sm text-slate-500 mt-1">
                                {localitation}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                        <Metric label="Customer Rating" value={`${rating} ★`} />
                        <Metric label="Experience" value={`${experienceTime} years`} />
                        <Metric label="Jobs Completed" value={completedJobs} />
                    </div>

                    <div className="bg-white rounded-2xl p-5 mt-5">
                        <h4 className="font-bold">About</h4>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                            Professional {profession.toLowerCase()} offering {skills.toLowerCase()}
                            {" "}services in {locationCity}.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function ProfileForm({title, fields, values, endpoint, fieldKeys})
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

            setSavedValues([...formValues]);
            setEditing(false);
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function handleCancel()
    {
        setFormValues([...savedValues]);
        setEditing(false);
        setError("");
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
                {fields.map((x, i) =>
                    <label key={x} className="text-[10px] font-bold text-slate-500">{x}
                        <input
                            value={formValues[i]}
                            readOnly={!editing}
                            onChange={e => setFormValues(prev => prev.map((v, index) => index === i ? e.target.value : v))}
                            className={`block w-full rounded-xl px-3 py-2.5 mt-1 text-xs font-normal outline-none ${editing ? "bg-white border border-amber-300 focus:ring-2 focus:ring-amber-100" : "bg-slate-50 border border-transparent"}`}
                        />
                    </label>
                )}
            </div>

            {error && (
                <p className="text-xs text-red-500 mt-3">{error}</p>
            )}
        </div>
    );
}



export function ProfileSection() {
    const [showPreview, setShowPreview] = useState(false);
    // const [profile, setProfile] = useState({ avatar: "", firstName: "", lastName: "", phone: "", email: "", localisation: ""});

    // useEffect(() => {
    //     fetch("/api/profile/me", {
    //         method: "GET",
    //         credentials: "include"
    //     })
    //         .then(response => {
    //             if (!response.ok) {
    //                 throw new Error("Failed to fetch profile");
    //             }
    //             return response.json();
    //         })
    //         .then(data => {
    //             setProfile({
    //                 avatar: data.avatar || "",
    //                 firstName: data.firstName || "",
    //                 lastName: data.lastName || "",
    //                 phone: data.phone || "",
    //                 email: data.email || "",
    //                 localisation: data.localisation || ""
    //             });
    //         })
    //         .catch(error => {
    //             console.error("Request failed:", error);
    //         });
    // }, []);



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
            <div className="bg-slate-900 text-white rounded-2xl p-5 flex items-center gap-5">
                <img
                    src={avatar}
                    alt="Profile avatar"
                    className="w-20 h-20 rounded-2xl object-cover"
                />

                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="text-xl font-bold">
                            {firstName} {lastName}
                        </h3>
                        <ShieldCheck size={17} className="text-amber-400" />
                    </div>

                    <p className="text-sm text-slate-400 mt-1">{profession} · {locationCity}</p>

                    <div className="flex gap-5 mt-3 text-xs">
                        <span>★ {rating} Rating</span>
                        <span>96% Reliability</span>
                        <span>{completedJobs} Jobs</span>
                    </div>

                </div>
                                
            </div>

            {/* Infromation Bar */}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">

                    <ProfileForm title="Personal Information" fields={['First Name', 'Last Name', 'Phone', 'Email', 'Location']} values={[firstName, lastName, phoneNumber, email, localitation]} endpoint="/api/worker/profile/personal" fieldKeys={['firstName', 'lastName', 'phoneNumber', 'email', 'location']}/>

                    <ProfileForm title="Professional Information" fields={['Professions', 'Skills', 'Service Area', 'Years of Experience']} values={[profession, skills, localitation, experienceTime + ' years']} endpoint="/api/worker/profile/professional" fieldKeys={['profession', 'skills', 'serviceArea', 'yearsOfExperience']}/>

                    <ProfileForm title="Pricing" fields={['Starting Price', 'Hourly Price', 'Emergency Price']} values={[startingPrice, hourlyPrice, emergencyPrice]} endpoint="/api/worker/profile/pricing" fieldKeys={['startingPrice', 'hourlyPrice', 'emergencyPrice']}/>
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
                                    <img  src={avatar} className="h-20 w-80 rounded-xl bg-slate-100 flex items-center "/>  {/* mn b3d ghadi ndir map of igames from backend bach ndirhom hna */}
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

        {showPreview && (
    <PublicPreview onClose={() => setShowPreview(false)} />
)}</div>
    );
}