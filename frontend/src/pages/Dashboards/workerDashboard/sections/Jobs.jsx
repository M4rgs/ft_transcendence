import { useState, useEffect } from "react";
import {LayoutDashboard, Settings,Bell, Calendar} from "lucide-react";

export function  JobsSection () {
    const [tab, setTab] = useState('All'); 

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Jobs
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Manage your job requests and active work.
                    </p>
                </div>
            </div>

            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                {['All','Requests','Upcoming','In Progress','Completed','Cancelled'].map(t=><button key={t} onClick={()=>setTab(t)} 
                    className={`px-4 py-2 rounded-lg text-xs font-semibold ${tab===t?'bg-white text-teal-700 shadow-sm':'text-slate-500'}`}>{t}</button>
                )}
            </div>


        </div>
    );
}