import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import SignupSidebar from "../../../components/auth/SignupSidebar";
import PasswordStrength from "../../../components/auth/PasswordStrength";
import { ArrowLeft, Eye, EyeOff, MapPin } from "lucide-react";
import PhoneInput, { isValidPhoneNumber } from "react-phone-number-input";
import { WorkerSteps, steps } from "./WorkerSteps";
import EmailVerification from "../EmailVerification/EmailVerification";
import { uploadCertificate } from "./WorkerSteps";

export default function Workersignup() {
  const [searchParams] = useSearchParams();
  
  const oauthMode = !!searchParams.get("oauth");

  const [firstname, setFirstname] = useState("");
  const [lastname, setLastname] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profession, setProfession] = useState("");
  const [location, setLocation] = useState("");
  const [latitude, setLatitude] = useState(0);
  const [longitude, setLongitude] = useState(0);
  const [agree, setAgree] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState({});
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [onboardingData, setOnboardingData] = useState({});
  const [loading, setLoading] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [onboardingError, setOnboardingError] = useState("");
  const [showEmailVerification, setShowEmailVerification] = useState(false);
  const [verificationToken, setVerificationToken] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const navigate = useNavigate();

  useEffect(() => {
      async function getCity() {
          try {
              const response = await fetch("/api/auth/worker/getCity");

              if (!response.ok) {
                  throw new Error(`HTTP ${response.status}`);
              }

              const data = await response.json();

              setLocation(data.city);
              setLatitude(data.latitude);
              setLongitude(data.longitude);

          } catch (error) {
              console.error("Failed to fetch city:", error);
          }
      }

      getCity();
  }, []);

  useEffect(() => {
    if (!oauthMode) 
      return;

    fetch("/api/auth/oauth2/pending", { credentials: "include" })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then(d => {
        setEmail(d.email);
        setFirstname(d.firstname.trim() || "");
        setLastname(d.lastname.trim() || "");
      })
      .catch(() => navigate("/AuthPage/login"));
  }, []);

  async function onSubmit(event) {
    event.preventDefault();
    setErrors({});
    setResult({});

    if (!event.currentTarget.reportValidity()) {
      return;
    }

    if (
      !firstname.trim() ||
      !lastname.trim() ||
      !phone ||
      !email.trim() ||
      (!oauthMode && (!password || !confirmPassword)) ||
      !location.trim() ||
      !agree
    ) {
      setErrors({ required: "Please complete all required fields." });
      return;
    }

    if (!isValidPhoneNumber(phone)) {
      setErrors({ phone: "Invalid phone number." });
      return;
    }

    if (!oauthMode) {
      const passwordChecks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[^A-Za-z0-9]/.test(password)
      };

      if (Object.values(passwordChecks).some(valid => !valid)) {
        setErrors({
          password: "Password does not meet the requirements."
        });
        return;
      }

      if (password !== confirmPassword) {
        setErrors({ confirmPassword: "Passwords do not match." });
        return;
      }
    }

    if (location.trim().length < 2) {
      setErrors({ location: "Invalid location." });
      return;
    }

    setCheckingAvailability(true);
    try {
      const response = await fetch("/api/auth/worker/check-contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          phone: phone.trim()
        })
      });

      if (!response.ok) {
        const message = (await response.text()).trim();
        setErrors({
          availability: message || "Email or phone number is already in use."
        });
        return;
      }
    } catch (error) {
      console.error("Failed to check signup contact details:", error);
      setErrors({
        availability: "Unable to check your email and phone. Please try again."
      });
      return;
    } finally {
      setCheckingAvailability(false);
    }

    setOnboardingData(previous => ({
      ...previous,
      profession
    }));

    setOnboardingStep(0);
    setOnboardingError("");

    if (!oauthMode) {
      setShowEmailVerification(true);
    } else {
      setShowOnboarding(true);
    }

  }

  function handleOnboardingNext() {
    setOnboardingError("");

    if (
      onboardingStep === 2 &&
      Number(onboardingData.minimumRate) > Number(onboardingData.maximumRate)
    ) {
      setOnboardingError(
        "The minimum rate cannot be greater than the maximum rate."
      );
      return;
    }

    if (onboardingStep < steps.length - 1) {
      setOnboardingStep(previous => previous + 1);
      return;
    }

    completeRegistration(verificationToken);
  }

  function handleOnboardingBack() {
    setOnboardingError("");

    if (onboardingStep === 0) {
      setShowOnboarding(false);
      return;
    }

    setOnboardingStep(previous => previous - 1);
  }

  async function completeRegistration(token = null) {

    
      if (!oauthMode && !token) {
          setOnboardingError("Please verify your email first.");
          return;
      }

      if (
          onboardingData.minimumRate !== undefined &&
          onboardingData.maximumRate !== undefined &&
          Number(onboardingData.minimumRate) > Number(onboardingData.maximumRate)
      ) {
          setOnboardingError(
              "The minimum rate cannot be greater than the maximum rate."
          );
          setOnboardingStep(2);
          return;
      }

      setLoading(true);
      setResult({});
      setOnboardingError("");

      try {
          if (!onboardingData.certificate) {
              setOnboardingError("Please upload your professional certificate.");
              setOnboardingStep(3);
              return;
          }

          const certificatePath = await uploadCertificate(onboardingData.certificate, setUploadProgress);

          const workFlow = {
              firstname: firstname.trim(),
              lastname: lastname.trim(),
              phone: phone.trim(),
              email: email.trim(),
              profession: profession.trim(),
              location: location.trim(),
              latitude,
              longitude,
              ...onboardingData,
              certificate: certificatePath,
              ...(oauthMode ? {} : { password, confirmPassword })
          };

          const response = await fetch("/api/auth/worker/register", {
              method: "POST",
              headers: {
                  "Content-Type": "application/json",
                  ...(token && {
                      "X-Registration-Token": token
                  })
              },
              credentials: "include",
              body: JSON.stringify(workFlow)
          });

          const text = await response.text();
          let message = text;

          try {
              const data = JSON.parse(text);
              message = data && typeof data === "object" ? Object.values(data).flat().join("\n") : String(data);
          } catch {}

          if (response.ok) {
              window.location.href = "/workerdashboard";
          } else {
              setOnboardingError(message || "Registration failed.");
          }

      } catch (error) {
          console.error(error);
          setOnboardingError(error.message || "Failed to connect to the server.");
      } finally {
          setLoading(false);
      }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="grid min-h-screen w-full lg:grid-cols-[30%_70%]">
        <SignupSidebar role="worker" />

        <div className="flex flex-col items-center justify-center px-6 py-12">
          <div className="w-full max-w-lg">
            <div className="mb-5 flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={() => {
                  if (showOnboarding) {
                    handleOnboardingBack();
                  } else {
                    navigate(-1);
                  }
                }}
                className="flex items-center gap-1 font-semibold text-[#087f77] hover:text-[#066b65]"
              >
                <ArrowLeft size={16} />
                <span>Back</span>
              </button>
            </div>

            {showOnboarding ? (
              <WorkerSteps
                step={onboardingStep}
                data={onboardingData}
                setData={setOnboardingData}
                onNext={handleOnboardingNext}
                onBack={handleOnboardingBack}
                loading={loading}
                error={onboardingError}
                uploadProgress={uploadProgress}
              />
            ) : (
              <>
                <h2 className="text-2xl font-bold text-[#17243d]">
                  Create your worker account
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Get discovered by customers looking for your skills.
                </p>

                <form onSubmit={onSubmit} className="mt-8">
                  {errors.required && (
                    <p className="mb-4 text-sm text-red-500">
                      {errors.required}
                    </p>
                  )}
                  {errors.availability && (
                    <p className="mb-4 text-sm text-red-500" role="alert">
                      {errors.availability}
                    </p>
                  )}

                  <div className="mb-4 flex gap-3">
                    <div className="w-1/2">
                      <label
                        htmlFor="firstname"
                        className="mb-2 block text-sm font-medium text-slate-600"
                      >
                        First Name: <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="firstname"
                        type="text"
                        value={firstname}
                        onChange={event => setFirstname(event.target.value)}
                        placeholder="First name"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                      />
                    </div>

                    <div className="w-1/2">
                      <label
                        htmlFor="lastname"
                        className="mb-2 block text-sm font-medium text-slate-600"
                      >
                        Last Name: <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="lastname"
                        type="text"
                        value={lastname}
                        onChange={event => setLastname(event.target.value)}
                        placeholder="Last name"
                        required
                        className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                      />
                    </div>
                  </div>

                  <div className="mb-5">
                    <label className="mb-2 block text-sm font-medium text-slate-600">
                      Phone: <span className="text-red-500">*</span>
                    </label>
                    <PhoneInput
                      className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 focus-within:border-[#087f77] focus-within:ring-2 focus-within:ring-teal-100 [&_input]:flex-1 [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-sm [&_input]:outline-none"
                      placeholder="6X XX XX XX"
                      defaultCountry="MA"
                      value={phone}
                      onChange={value => setPhone(value || "")}
                      required
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div className="mb-5">
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-medium text-slate-600"
                    >
                      Email: <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={event => setEmail(event.target.value)}
                      placeholder="example@example.com"
                      required
                      readOnly={oauthMode}
                      className={`w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-700 shadow-sm outline-none focus:border-[#087f77] focus:ring-2 focus:ring-teal-100 ${
                        oauthMode ? "cursor-not-allowed bg-slate-100" : "bg-white"
                      }`}
                    />
                  </div>

                  {!oauthMode && (
                    <>
                      <div className="mb-5">
                        <label
                          htmlFor="password"
                          className="mb-2 block text-sm font-medium text-slate-600"
                        >
                          Password: <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                            placeholder="••••••••"
                            required
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(previous => !previous)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        <PasswordStrength password={password} />
                        {errors.password && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.password}
                          </p>
                        )}
                      </div>

                      <div className="mb-5">
                        <label
                          htmlFor="confirmPassword"
                          className="mb-2 block text-sm font-medium text-slate-600"
                        >
                          Confirm Password: <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={event =>
                              setConfirmPassword(event.target.value)
                            }
                            placeholder="••••••••"
                            required
                            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 shadow-sm outline-none focus:border-[#087f77] focus:ring-2 focus:ring-teal-100"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword(previous => !previous)
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showConfirmPassword
                              ? <EyeOff size={16} />
                              : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.confirmPassword && (
                          <p className="mt-1 text-xs text-red-500">
                            {errors.confirmPassword}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  <div className="mb-6">
                    <label
                      htmlFor="location"
                      className="mb-2 block text-sm font-medium text-slate-600"
                    >
                      Your Location <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        id="location"
                        type="text"
                        value={location}
                        readOnly
                        placeholder="Detecting your location..."
                        required
                        className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 pr-10 text-sm text-slate-700 outline-none"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[#087f77]">
                        <MapPin size={18} />
                      </span>
                    </div>
                  </div>

                  <label className="mb-4 flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={event => setAgree(event.target.checked)}
                      required
                      className="mt-1 rounded accent-teal-600"
                    />
                    <span className="text-sm text-slate-600">
                      I agree to MOQAF&apos;s{" "}
                      <Link
                        to="/terms-of-service"
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline"
                      >
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link
                        to="/privacy-policy"
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 hover:underline"
                      >
                        Privacy Policy
                      </Link>
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={checkingAvailability}
                    className="button button--primary mb-4 w-full"
                  >
                    {checkingAvailability
                      ? "Checking email and phone..."
                      : "Continue to Profile Setup"}
                  </button>
                </form>

                {!oauthMode && (
                  <>
                    <div className="my-1 mb-6 flex items-center gap-3">
                      <div className="h-px flex-1 bg-slate-200" />
                      <span className="text-xs text-slate-400">or continue with</span>
                      <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          window.location.href =
                            "/api/auth/oauth2/start/google?role=worker";
                        }}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <svg viewBox="0 0 24 24" className="h-4 w-4">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18A12 12 0 0 0 1 12c0 1.73.37 3.42 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Continue with Google
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          window.location.href =
                            "/api/auth/oauth2/start/intra?role=worker";
                        }}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M19.581 16.851H24v-4.439ZM24 3.574h-4.419v4.42l-4.419 4.418v4.44h4.419v-4.44L24 7.993Zm-4.419 0h-4.419v4.42zm-6.324 8.838H4.419l8.838-8.838H8.838L0 12.412v3.595h8.838v4.419h4.419z" />
                        </svg>
                        Continue with 42
                      </button>
                    </div>
                  </>
                )}

                <p className="mt-6 text-center text-sm text-slate-500">
                  Already have an account?{" "}
                  <Link
                    to="/AuthPage/login"
                    className="text-teal-700 transition-colors hover:border-b hover:border-teal-400 hover:text-teal-700"
                  >
                    Sign in
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
      {showEmailVerification && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl">

                  <EmailVerification
                    email={email}
                    onVerified={(token) => {
                      setVerificationToken(token);
                      setShowEmailVerification(false);

                      setOnboardingStep(0);
                      setOnboardingError("");
                      setShowOnboarding(true);
                    }}
                    onClose={() => {
                        setShowEmailVerification(false);
                    }}
                  />

              </div>
          </div>
      )}
    </div>
  );
}