import { motion } from "framer-motion";
import { X } from "lucide-react";


export default function  NumberBox ({ email, onclose }) {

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
                <button type="button" onClick={onclose} className="absolute top-4 right-4 p-2 rounded-lg text-slate-400 hover:text-slate-700  hover:bg-slate-100 transition "
                >
                     <X className="w-5 h-5" />
                </button>
                <div className="text-center mb-7">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-teal-50 border border-teal-100">
                        <div className="h-3 w-3  bg-teal-600" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Verify your email
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        We sent an 8-digit verification code to
                    </p>

                    <p className="mt-1 text-sm font-semibold text-teal-700">
                        {email}
                    </p>
                </div>

                <div className="flex justify-center gap-1.5 sm:gap-2 md:gap-3 mb-7">
                    {Array.from({length: 6}).map((_, index) =>(
                        <input
                            key={index}
                            type="te"
                            inputMode="numeric"
                            maxLength={1}
                            onKeyDown={(e) => {
                                if (e.key === "Backspace" && !e.currentTarget.value && index > 0) {
                                    inputRefs.current[index - 1]?.focus();
                                }
                            }}
                            className=" h-12 w-10 rounded-lg border border-slate-300 bg-slate-50 text-center text-lg font-semibold text-slate-900 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-100"
                        />
                    ))}
                </div>

                <button
                    type="button"
                    className=" mb-4 w-full button button--primary !font-semibold "
                >
                    Verify code
                </button>
                <p className="mt-5 text-center text-sm text-slate-500">
                    Didn't receive the code? {" "}
                    <button
                        type="button"
                        className=" !text-teal-700 font-semibold hover:text-teal-800 hover:underline"
                    >
                        Resend code
                    </button>
                </p>
            </motion.div>

        </motion.div>

    );

}