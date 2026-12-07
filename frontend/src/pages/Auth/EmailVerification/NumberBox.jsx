import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useRef, useState } from "react";
import {verifyEmailOtp, sendEmailOtp } from "./api/emailVerificationService";


export default function  NumberBox ({ email, onVerified,  onclose, setShowBox, verifyLoginCode }) {

    const inputRefs = useRef([]);
    const [code, setCode] = useState(Array(6).fill(""));
    const [Succ, setSucc] = useState("");
    const [Error, setError] = useState("");
    const [busy, setBusy] = useState(false);



    const handleResendCode = async () => {

        setError("");
        setSucc("");

        setBusy(true);
        try {
            const data = await sendEmailOtp(email);

            setSucc(data.message || "A new verification code has been sent.");

        } catch (error) {
            const message =
                error.response?.data?.message ||
                "Failed to resend verification code.";
            setError(message);
        } finally {
            setBusy(false);
        }
    };

    const handleVerify = async () => {

        const verificationCode = code.join("");

        setError("");
        setSucc("");

        if (verificationCode.length !== 6) {
            setError("Please enter the complete 6-digit code.");
            return;
        }

        setBusy(true);
        try {
            if (verifyLoginCode) {
                onVerified(await verifyLoginCode(verificationCode));
            } else {
                const data = await verifyEmailOtp(email, verificationCode);
                if (!data.verified || !data.verificationToken) {
                    setError("Incorrect verification code.");
                    return;
                }
                onVerified(data.verificationToken);
                setShowBox?.(false);
            }
        } catch (error) {
            setError(error.response?.data?.message || error.message || "Failed to verify the code.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4"
        >
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => e.stopPropagation()}
                className=" relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl p-8"
            >
                <button type="button" aria-label="Close verification" disabled={busy} onClick={onclose} className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700  hover:bg-slate-100 transition "
                >
                     <X className="w-5 h-5" />
                </button>
                <div className="text-center mb-7">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 border border-teal-100">
                        <div className="h-3 w-3  bg-teal-600" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                        {verifyLoginCode ? "Verify sign-in" : "Verify your email"}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        We sent a 6-digit verification code to
                    </p>

                    <p className="mt-1 text-sm font-semibold text-teal-700">
                        {email}
                    </p>
                    {Error && (
                        <p className="text-sm text-red-600 mb-4">{Error}</p>
                    )}
                    {Succ && (
                        <p className="text-sm text-green-600 mb-4">{ Succ }</p>
                    )}
                </div>

                <div className="flex justify-center gap-1.5 sm:gap-2 md:gap-3 mb-7">
                    {code.map((value, index) =>(
                        <input
                            key={index}
                            ref={(el) => {
                                inputRefs.current[index] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            aria-label={`Code digit ${index + 1}`}
                            autoComplete={index === 0 ? "one-time-code" : "off"}
                            maxLength={1}
                            value={value}

                            onChange={(e) => {
                                const value = e.target.value;

                                if (!/^\d?$/.test(value)) {
                                    return;
                                }

                                const newCode = [...code];
                                newCode[index] = value;

                                setCode(newCode);

                                // Move to next box
                                if (value && index < 5) {
                                    inputRefs.current[index + 1]?.focus();
                                }
                            }}

                            onKeyDown={(e) => {
                                // Backspace
                                if (e.key === "Backspace") {

                                    if (code[index]) {
                                        const newCode = [...code];
                                        newCode[index] = "";
                                        setCode(newCode);

                                    } else if (index > 0) {
                                        inputRefs.current[index - 1]?.focus();
                                    }
                                }
                            }}

                            onPaste={(e) => {
                                e.preventDefault();

                                const pasted = e.clipboardData
                                    .getData("text")
                                    .replace(/\D/g, "")
                                    .slice(0, 6);

                                if (!pasted) {
                                    return;
                                }

                                const newCode = Array(6).fill("");

                                pasted.split("").forEach((digit, i) => {
                                    newCode[i] = digit;
                                });

                                setCode(newCode);

                                // Focus after the last pastd digit
                                const nextIndex = Math.min(pasted.length, 6) - 1;

                                inputRefs.current[nextIndex]?.focus();
                            }}
                            className="  h-12 w-full max-w-10 aspect-square rounded-lg border border-slate-300 bg-slate-50 text-center text-lg font-semibold text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
                        />
                    ))}
                </div>
                <button
                    type="button"
                    onClick={handleVerify}
                    disabled={busy}
                    className=" mb-4 w-full button button--primary !font-semibold "
                >
                    {busy ? "Please wait…" : "Verify code"}
                </button>
                {verifyLoginCode ? (
                    <p className="mt-5 text-center text-sm text-slate-500">
                        Need a new code? Close this window and sign in again.
                    </p>
                ) : <p className="mt-5 text-center text-sm text-slate-500">
                    Didn't receive the code? {" "}
                    <button
                        type="button"
                        onClick={handleResendCode}
                        disabled={busy}
                        className=" !text-teal-700 font-semibold hover:text-teal-800 hover:underline"
                    >
                        Resend code
                    </button>
                </p>}
            </motion.div>

        </motion.div>

    );

}