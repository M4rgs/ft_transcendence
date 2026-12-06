import { useState, useRef, useEffect} from "react";
import {ShieldCheck, Check, Upload, Pencil, Trash2, X, ChevronLeft, ChevronRight} from "lucide-react";
import { handleAvatarChange } from "../apis/uploadApi";
import {ProfileForm} from "../components/profileComponents/profileForm";
import Button from "../../../../components/common/Button";
import {PublicPreview} from "../components/profileComponents/publicPreview"
import defaultAvatar from "../../../../assets/images/default.jpg";
import {handlePortfolioUpload} from "../apis/portfolioApi"
import {getPortfolio} from "../apis/portfolioApi";
import {handlePortfolioDelete} from "../apis/portfolioApi";
import {changePassword} from "../apis/meApi";


const emailVerified = true;
const identityVerified = true;
const professionalVerified = true;


export function ProfileSection({profile, setProfile, jobsData}) {

    const [showPreview, setShowPreview] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const [passwordError, setPasswordError] = useState("");
    const [passwordSuccess, setPasswordSuccess] = useState("");
    const [savingPassword, setSavingPassword] = useState(false);
    const [selectedPortfolioImage, setSelectedPortfolioImage] = useState(null);
    const fileInputRef = useRef(null);
    const [portfolio, setPortfolio] = getPortfolio();

    const portfolioIndex = portfolio?.findIndex((image) => {
        const imageUrl = `/api/worker/profile/portfolio/${image.workerId}/${image.imagePath.split('/').pop()}`;
        return imageUrl === selectedPortfolioImage;
    }) ?? -1;

    const goToPortfolioImage = (direction) => {
        if (!portfolio || portfolio.length === 0) return;

        const nextIndex = (portfolioIndex + direction + portfolio.length) % portfolio.length;
        const nextImage = portfolio[nextIndex];
        const nextImageUrl = `/api/worker/profile/portfolio/${nextImage.workerId}/${nextImage.imagePath.split('/').pop()}`;
        setSelectedPortfolioImage(nextImageUrl);
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError("New passwords do not match.");
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordError("New password must be at least 8 characters.");
            return;
        }

        setSavingPassword(true);
        setPasswordError("");
        setPasswordSuccess("");

        try {
            await changePassword(passwordForm.oldPassword, passwordForm.newPassword);
            setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
            setShowPasswordForm(false);
            setPasswordSuccess("Password changed successfully.");
        } catch (error) {
            setPasswordError(error.message || "Failed to change password.");
        } finally {
            setSavingPassword(false);
        }
    };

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
    useEffect(() => {
        if (!selectedPortfolioImage)
            return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape")
                setSelectedPortfolioImage(null);
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [selectedPortfolioImage]);    
    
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
                        src={profile?.avatar ? profile.avatar : defaultAvatar}
                        alt="Profile avatar"
                        className="w-20 h-20 rounded-2xl object-cover"
                    />

                    <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={(e) => handleAvatarChange(e, setProfile)}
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
                        <span>{profile.reliability ?? 0}% Reliability</span>
                        <span>{jobStats.completed} Jobs</span>
                    </div>

                </div>
                                
            </div>

            {/* Infromation Bar */}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">

                    <ProfileForm title="Personal Information" fields={['First Name', 'Last Name', 'Phone', 'Email', 'Location', 'About']} values={[profile.firstname, profile.lastname, profile.phone, profile.email, profile.location, (profile.about || '...')]} endpoint="/api/worker/profile/personal" fieldKeys={['firstname', 'lastname', 'phone', 'email', 'location', 'about']} setProfile={setProfile}/>

                    <ProfileForm title="Professional Information" fields={['Professions', 'Skills', 'Service Area', 'Years of Experience']} values={[profile.profession, profile.primarySkills, profile.location, profile.experience]} endpoint="/api/worker/profile/profession" fieldKeys={['profession', 'primarySkills', 'serviceArea', 'experience']} setProfile={setProfile}/>

                    <ProfileForm title="Pricing" fields={['Minimum Price', 'Maximum Price', 'Emergency Price']} values={[profile.minimumRate, profile.maximumRate, profile.emergencyPrice]} endpoint="/api/worker/profile/pricing" fieldKeys={['minimumRate', 'maximumRate', 'emergencyPrice']} setProfile={setProfile}/>

                    <div className="bg-white border border-slate-100 rounded-2xl p-5">
                        {!showPasswordForm ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setPasswordError("");
                                    setPasswordSuccess("");
                                    setShowPasswordForm(true);
                                }}
                                className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-600"
                            >
                                Change Password
                            </button>
                        ) : (
                            <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                <h3 className="font-bold text-sm">Change Password</h3>
                                {[
                                    { name: "oldPassword", label: "Old password", autocomplete: "current-password" },
                                    { name: "newPassword", label: "New password", autocomplete: "new-password" },
                                    { name: "confirmPassword", label: "Confirm new password", autocomplete: "new-password" },
                                ].map(({ name, label, autocomplete }) => (
                                    <label key={name} className="block text-sm font-medium text-slate-700">
                                        {label}
                                        <input
                                            type="password"
                                            name={name}
                                            autoComplete={autocomplete}
                                            required
                                            value={passwordForm[name]}
                                            onChange={(event) => {
                                                setPasswordForm((previous) => ({
                                                    ...previous,
                                                    [name]: event.target.value,
                                                }));
                                                setPasswordError("");
                                                setPasswordSuccess("");
                                            }}
                                            className="mt-2 w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
                                        />
                                    </label>
                                ))}

                                {passwordError && <p role="alert" className="text-sm text-red-600">{passwordError}</p>}
                                {passwordSuccess && <p role="status" className="text-sm text-emerald-600">{passwordSuccess}</p>}

                                <div className="flex gap-3">
                                    <button
                                        type="submit"
                                        disabled={savingPassword}
                                        className="rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {savingPassword ? "Saving..." : "Save Password"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
                                            setPasswordError("");
                                            setPasswordSuccess("");
                                            setShowPasswordForm(false);
                                        }}
                                        disabled={savingPassword}
                                        className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        )}
                        {passwordSuccess && !showPasswordForm && (<p role="status" className="mt-3 text-sm text-emerald-600">{passwordSuccess}</p>)}
                    </div>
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
                            {portfolio?.map((image, index) => {

                                return (
                                    <div key={image.id} className="relative w-full aspect-square overflow-hidden rounded-xl border border-slate-300 bg-slate-100 group">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedPortfolioImage(image.imagePath)}
                                            className="block h-full w-full"
                                            aria-label={`Open portfolio image ${index + 1}`}
                                        >
                                            <img
                                                src={image.imagePath}
                                                alt={`Portfolio ${index + 1}`}
                                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                            />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => handlePortfolioDelete(image.id, setPortfolio)}
                                            className="absolute top-2 right-2 p-2 bg-white/90 text-red-500 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"
                                            title="Delete photo"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                );
                            })}

                            <label className="w-full aspect-square rounded-xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 text-[10px] cursor-pointer hover:bg-slate-50">
                                <Upload size={17} />
                                Upload
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="hidden"
                                    onChange={(e) => handlePortfolioUpload(e, setPortfolio)}
                                />
                            </label>
                        </div>
                    </div>
                </div>
                        
            </div>

        {selectedPortfolioImage && (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
                onClick={() => setSelectedPortfolioImage(null)}
            >
                <div
                    className="relative max-h-[90vh] max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                >
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPortfolioImage(null);
                        }}
                        className="absolute right-3 top-3 z-10 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900"
                        aria-label="Close image preview"
                    >
                        <X size={18} />
                    </button>
                    

                    {portfolio && portfolio.length > 1 && (
                        <>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    goToPortfolioImage(-1);
                                }}
                                className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900"
                                aria-label="Previous portfolio image"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    goToPortfolioImage(1);
                                }}
                                className="absolute right-12 top-1/2 z-10 -translate-y-1/2 rounded-full bg-slate-900/70 p-2 text-white hover:bg-slate-900"
                                aria-label="Next portfolio image"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </>
                    )}

                    <img
                        src={selectedPortfolioImage}
                        alt="Portfolio preview"
                        className="max-h-[90vh] max-w-full object-contain"
                        onClick={(e) => e.stopPropagation()}
                    />
                </div>
            </div>
        )}

        {showPreview && (<PublicPreview onClose={() => setShowPreview(false)} profile={profile} jobStats={jobStats} />)}

        </div>
    );
}