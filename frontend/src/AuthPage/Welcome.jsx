import { Logo } from "../Home/LandingPage";
import React, { useState } from "react";
import {ArrowRight} from "lucide-react";
import { useNavigate } from "react-router-dom"



const cards = [
    {
        role: 'customer',
        title: 'Find a Worker',
        sub: 'Find trusted skilled workers near you.',
        icon: (
            <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
                <circle cx="24" cy="16" r="8" fill="#0f766e" opacity="0.15" />
                <circle cx="24" cy="16" r="5" fill="#0f766e" />

                <path
                    d="M8 40c0-8.837 7.163-16 16-16s16 7.163 16 16"
                    stroke="#0f766e"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                />

                <path
                    d="M32 28l4 3-4 3"
                    stroke="#0f766e"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        ),
        color: 'from-teal-50 to-white border-teal-100 hover:border-teal-300',
        accent: '#0f766e',
    },
     {
      role: 'worker',
      title: 'Offer Your Skills',
      sub: 'Find local jobs and grow your reputation.',
      icon: (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
          <rect x="14" y="20" width="20" height="20" rx="3" fill="#f59e0b" opacity="0.15" />
          <path d="M18 20v-4a6 6 0 0112 0v4" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="14" y="20" width="20" height="20" rx="3" stroke="#f59e0b" strokeWidth="2.5" fill="none" />
          <path d="M21 29h6M24 26v6" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
      color: 'from-amber-50 to-white border-amber-100 hover:border-amber-300',
      accent: '#f59e0b',
    },
    {
      role: 'company',
      title: 'Hire for Your Business',
      sub: 'Find reliable workers for your projects.',
      icon: (
        <svg viewBox="0 0 48 48" fill="none" className="w-12 h-12">
          <rect x="8" y="20" width="32" height="22" rx="2" fill="#6366f1" opacity="0.12" />
          <path d="M8 22l16-14 16 14" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <rect x="8" y="20" width="32" height="22" rx="2" stroke="#6366f1" strokeWidth="2.5" fill="none" />
          <rect x="19" y="30" width="10" height="12" rx="1" stroke="#6366f1" strokeWidth="2" fill="none" />
          <rect x="12" y="26" width="6" height="5" rx="1" fill="#6366f1" opacity="0.4" />
          <rect x="30" y="26" width="6" height="5" rx="1" fill="#6366f1" opacity="0.4" />
        </svg>
      ),
      color: 'from-indigo-50 to-white border-indigo-100 hover:border-indigo-300',
      accent: '#6366f1',
    },
]

export default function Welcome() {
    const [selectRole, setSelectRole] = useState("customer");
    const navigate = useNavigate();

    const handleLogin = () => {
        navigate("/login");
    };

    const handleAdmin = () => {
        navigate("/admin/login");
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 to-white flex flex-col">

            {/* Logo */}
            <header className="px-6 py-5 sm:px-8 sm:py-6">
                <div className="mx-auto w-full max-w-[1320px]">
                    <Logo />
                </div>
            </header>

            {/* Main content */}
            <main className="flex-1 flex flex-col items-center px-5 py-8 sm:px-6 sm:py-12">

                {/* Hero */}
                <div className="text-center mb-8 sm:mb-10 max-w-lg">
                    <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-100 text-teal-700 text-[10px] sm:text-xs font-semibold px-3 sm:px-4 py-2 rounded-full mb-5 sm:mb-6 tracking-wide uppercase">
                        <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                        <span>Morocco's Skilled Worker Marketplace</span>
                    </div>

                    <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 mb-3 sm:mb-4 leading-tight font-display">
                        MOQAF
                    </h1>

                    <p className="text-base sm:text-lg text-slate-500 leading-relaxed px-2">
                        Find trusted skilled workers near you.
                    </p>
                </div>

                {/* Question */}
                <p className="text-sm sm:text-base font-semibold text-slate-700 mb-5 sm:mb-6 text-center">
                    How will you use MOQAF?
                </p>

                {/* Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 w-full max-w-3xl mb-7 sm:mb-8">

                    {cards.map(({ role, title, sub, icon, color }) => (
                        <button
                            key={role}
                            onClick={() => setSelectRole(role)}
                            className={`
                                group relative
                                bg-gradient-to-b ${color}
                                border-2 rounded-2xl
                                p-5 sm:p-7
                                text-left
                                transition-all duration-200
                                hover:shadow-lg hover:-translate-y-0.5
                                cursor-pointer
                                min-h-[170px] sm:min-h-[190px]
                            `}
                        >
                            <div className="mb-4 sm:mb-5">
                                {icon}
                            </div>

                            <div className="mb-1 pr-7">
                                <span className="text-base sm:text-lg font-bold text-slate-900 block">
                                    {title}
                                </span>

                                <span className="text-xs sm:text-sm text-slate-500 mt-1 block leading-relaxed">
                                    {sub}
                                </span>
                            </div>

                            <div className="absolute bottom-4 sm:bottom-6 right-4 sm:right-6 opacity-40 group-hover:opacity-100 transition-opacity">
                                <ArrowRight
                                    size={18}
                                    className="text-slate-400 group-hover:translate-x-0.5 transition-transform"
                                />
                            </div>
                        </button>
                    ))}

                </div>

                {/* Login */}
                <p className="text-xs sm:text-sm text-slate-500 text-center">
                    Already have an account?{" "}
                    <button
                        onClick={handleLogin}
                        className="text-teal-700 font-semibold hover:text-teal-800 hover:underline transition-colors"
                    >
                        Log in
                    </button>
                </p>

                {/* Admin */}
                <button
                    onClick={handleAdmin}
                    className="mt-3 sm:mt-4 text-xs sm:text-sm font-medium text-slate-300 hover:text-teal-800 hover:underline transition-colors"
                >
                    Admin access
                </button>

            </main>

            {/* Footer */}
            <footer className="border-t border-slate-100 py-4 px-5 sm:px-8">
                <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 text-center sm:text-left">

                    <span>
                        © 2026 MOQAF — Morocco's Skilled Worker Platform
                    </span>

                    <div className="flex gap-4">
                        <span className="hover:text-slate-600 cursor-pointer">
                            Privacy
                        </span>

                        <span className="hover:text-slate-600 cursor-pointer">
                            Terms
                        </span>

                        <span className="hover:text-slate-600 cursor-pointer">
                            Support
                        </span>
                    </div>

                </div>
            </footer>

        </div>
    );
}