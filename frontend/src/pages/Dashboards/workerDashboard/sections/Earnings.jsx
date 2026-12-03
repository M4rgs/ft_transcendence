import { useState, useEffect } from "react";
import { Download, ChevronDown } from "lucide-react";
import Metric from "../../../../components/common/Metric";
import {calculatePercentage} from "./Dashboard"
import {getFormattedJobs} from "../apis/allJobsApi";
import Button from "../../../../components/common/Button";
import {
  ResponsiveContainer,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
function getEarningsExportRows(monthlyEarnings) {
    return [
        ["Month", "Earnings (DH)"],
        ...monthlyEarnings.map(({ month, amount }) => [month, amount]),
        ["Total", monthlyEarnings.reduce((total, month) => total + month.amount, 0)]
    ];
}

async function downloadEarningsPDF(monthlyEarnings, year) {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable")
    ]);
    const doc = new jsPDF();
    const rows = getEarningsExportRows(monthlyEarnings);

    doc.setFontSize(16);
    doc.text("Earnings report", 14, 16);
    doc.setFontSize(10);
    doc.text(`Year: ${year}`, 14, 24);
    autoTable(doc, {
        startY: 30,
        head: [rows[0]],
        body: rows.slice(1).map(row => row.map(String)),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [180, 83, 9] },
    });
    doc.save(`earnings-${year}.pdf`);
}

function downloadEarningsCSV(monthlyEarnings, year) {
    const escapeCSV = value => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = getEarningsExportRows(monthlyEarnings);
    const content = "\uFEFF" + rows.map(row => row.map(escapeCSV).join(",")).join("\r\n");
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `earnings-${year}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function EarningSection ({dataEarning, setTab, setCurrenteNav, selectedEarningsYear, setSelectedEarningsYear}) {
    

    const [allJobs, setAllJobs] = useState([]);
    
    useEffect(() => {
            const fetchJobs = async () => {
                const data = await getFormattedJobs();
                setAllJobs(data);
            };
        
            fetchJobs();
    }, []);

    const completedJobs = allJobs.filter(job => job.status === "COMPLETED").length;    


    const thisMonth = new Date().getMonth();

    const lastMonth = (thisMonth + 11) % 12;

    const thisMonthEarning = dataEarning?.monthlyEarnings?.[thisMonth]?.amount || 0;

    const earningThisMonth = thisMonthEarning;

    const earningLastMonth = dataEarning?.monthlyEarnings?.[lastMonth]?.amount || 0;

    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);

    const avgEarn = dataEarning?.monthlyEarnings ? Math.trunc(dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) / 12) : 0;
    
    const tx = allJobs
        .filter(job => job.status === "COMPLETED")
        .slice(0, 6)
        .map(job => [
            job.id,
            job.date,
            job.customer,
            job.service,
            job.price,
            "Paid"
        ]);
      
    const earningsOverYear = dataEarning?.monthlyEarnings ? dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) : 0;
    
    return (
         <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Earnings
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Track completed work, payments and financial progress.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <label htmlFor="earnings-year" className="text-sm font-medium text-slate-600">
                        
                    </label>
                    <div className="relative">
                    <select
                        id="earnings-year"
                        value={selectedEarningsYear}
                        onChange={event => setSelectedEarningsYear(Number(event.target.value))}
                        className="appearance-none cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-amber-300 hover:shadow-md focus:border-amber-400 focus:outline-none focus:ring-4 focus:ring-amber-100"
                    >
                        {Array.from({ length: 10 }, (_, index) => new Date().getFullYear() - index).map(year => (
                            <option key={year} value={year}>{year}</option>
                        ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
                    <Button
                        onClick={() => downloadEarningsCSV(dataEarning.monthlyEarnings, selectedEarningsYear)}
                        disabled={!dataEarning?.monthlyEarnings}
                        className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 shadow-sm transition-all hover:border-amber-300 hover:bg-amber-100 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-sm"
                    >
                        <Download size={16} />
                        Export CSV
                    </Button>
                    <Button
                        onClick={() => downloadEarningsPDF(dataEarning.monthlyEarnings, selectedEarningsYear)}
                        disabled={!dataEarning?.monthlyEarnings}
                        className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 shadow-sm transition-all hover:border-amber-300 hover:bg-amber-100 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-sm"
                    >
                        <Download size={16} />
                        Export PDF
                    </Button>
                </div>
            </div>

            {/* Earning Chart */}
            <div className="grid grid-cols-3 gap-4">
              <Metric label="This Month" value={earningThisMonth + " DH"}  note={percntChange}/>
              <Metric label="Completed Jobs" value={completedJobs}/>
              <Metric label="Average Earning" value={avgEarn+ " DH"}/>
            </div>

            <div className="w-full h-72 lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100 mt-2">
                  <h3 className="font-bold text-sm mb-4">Earnings Overview</h3>
                  <div className="mt-4 h-[calc(100%-2rem)]">
                   <ResponsiveContainer width="100%" height={230}>
                      <AreaChart data={dataEarning?.monthlyEarnings || []}><defs>
                        <linearGradient id="earn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#FFBF00" stopOpacity=".25"/>
                          <stop offset="1" stopColor="#FFBF00" stopOpacity="0"/>
                        </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#f1f5f9" vertical={false}/>
                          <XAxis dataKey="month" tick={{fontSize:10}} axisLine={false}/>
                          <YAxis tick={{fontSize:10}} axisLine={false}/>
                          <Tooltip/>
                        <Area dataKey="amount" stroke="#FFBF00" fill="url(#earn)" strokeWidth={2}/>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
            </div>

            



            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">

              {/* Payment History */}
              <div className="lg:col-span-3 min-w-0 bg-white border border-slate-100 rounded-2xl overflow-hidden">
                  <div className="p-4 flex justify-between items-center">
                      <h3 className="font-bold text-sm">Payment History</h3>
                      <button
                          onClick={() => {
                              setCurrenteNav("jobs");
                              setTab("Completed");
                          }}
                          className="text-xs text-teal-700 font-bold"
                      >
                          View all
                      </button>
                  </div>
                        
                  <div className="max-h-[350px] overflow-y-auto overflow-x-auto">
                      <table className="w-full min-w-[550px] text-xs text-left">
                          <thead className="bg-slate-50 text-slate-400 sticky top-0">
                              <tr>
                                  <th className="p-3">Date</th>
                                  <th>Customer</th>
                                  <th>Service</th>
                                  <th>Amount</th>
                                  <th>Status</th>
                              </tr>
                          </thead>
                        
                          <tbody className="divide-y divide-slate-100">
                              {tx.map(x => (
                                  <tr key={x[0]}>
                                      {x.slice(1).map((y, i) => (
                                          <td
                                              key={i}
                                              className={`p-3 whitespace-nowrap ${i === 3? 'font-bold text-slate-800': 'text-slate-600'}`} >
                                              {y}
                                          </td>
                                      ))}
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
                            
              {/* Total Earnings */}
              <div className="lg:col-span-1 space-y-4">
                  <div className="bg-amber-700 text-white rounded-2xl p-5">
                      <p className="text-xs text-amber-100">
                          Total Earnings Over Year
                      </p>
                            
                      <p className="text-2xl font-bold mt-2">
                          {earningsOverYear.toLocaleString()} DH
                      </p>
                            
                      <p className="text-[10px] text-amber-200 mt-2">
                          Since January {selectedEarningsYear}
                      </p>
                  </div>
              </div>
                            
          </div>


        </div>
    );
}