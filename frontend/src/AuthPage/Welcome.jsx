import { Logo } from "../Home/LandingPage";
import React from "react";



export default function Welcome(){

    return (

        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/30 ">
            <div className="fixed top-0 left-0 right-0 z-[2000] px-0 py-[18px]">
                <div className="mx-auto w-[min(1320px,calc(100%-48px))] px-5">
                    <Logo />
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
                <div className="text-center mb-12 max-w-lg">
                    <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-100 text-teal-700 text-xs font-semibold px-4 py-2 rounded-full mb-6 tracking-wide uppercase">
                        <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                        Morocco's Skilled Worker Marketplace
                    </div>
                </div>

            </div>
        </div>
    );

}