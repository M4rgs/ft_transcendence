import React, { useState } from 'react';
import {
  AlertCircle,
  Clock,
  CheckCircle,
  FileX,
  MessageSquare,
  Phone,
  Camera,
  ChevronRight,
} from 'lucide-react';

const TabNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = ['Open', 'Investigation', 'Resolved', 'Closed'];

  return (
    <div className="inline-flex items-center gap-1 p-1 bg-[#f4f5f8] rounded-xl border border-slate-100">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border ${
              isActive
                ? 'bg-white !text-emerald-600 shadow-xs border-slate-200/50'
                : 'bg-transparent text-slate-500 hover:text-slate-800 border-transparent'
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};

const statusConfig = {
  Open: {
    classes: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  Investigation: {
    classes: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  Resolved: {
    classes: 'bg-green-50 text-green-700 border-green-200',
  },
  Closed: {
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

const StatusBadge = ({ status }) => {
  const cfg = statusConfig[status];
  if (!cfg) return null;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-[11px] font-semibold rounded-full border ${cfg.classes}`}
    >
      {status}
    </span>
  );
};

const disputes = [
  {
    id: 'D-1024',
    title: 'Incomplete electrical repair',
    description:
      'Customer claims the worker did not complete the requested repair.',
    customer: 'Amal Rami',
    worker: 'Khalid Tazi',
    booking: 'MQ-24781',
    amount: '480 DH',
    status: 'Open',
    timeline: [
      { date: '24 May · 10:12', title: 'Customer opened dispute', description: 'Three photos uploaded as evidence.' },
      { date: '24 May · 11:04', title: 'Worker response', description: 'Main fault was repaired; replacement part was unavailable.' },
      { date: '24 May · 12:30', title: 'Support review', description: 'Conversation and booking timeline attached.' },
    ],
  },
  {
    id: 'D-1023',
    title: 'Worker no-show after payment',
    description:
      'Customer paid in advance but the worker never arrived for the appointment.',
    customer: 'Aisha Bennani',
    worker: 'Karim Cleaning Co.',
    booking: 'MQ-20445',
    amount: '450 DH',
    status: 'Open',
    timeline: [
      { date: '22 May · 14:00', title: 'Customer opened dispute', description: 'Reported worker no-show after scheduled 13:00 appointment.' },
      { date: '22 May · 18:30', title: 'No worker response', description: 'Automated reminder sent twice. No reply within 24h.' },
      { date: '23 May · 09:15', title: 'Support escalated', description: 'Refund of 450 DH initiated to customer wallet.' },
    ],
  },
  {
    id: 'D-1022',
    title: 'Poor quality plumbing work',
    description:
      'Leaks reappeared two days after the plumbing job was completed.',
    customer: 'Youssef Alaoui',
    worker: 'Hassan Electric',
    booking: 'MQ-20438',
    amount: '800 DH',
    status: 'Open',
    timeline: [
      { date: '20 May · 16:42', title: 'Customer opened dispute', description: 'Uploaded video of leak under kitchen sink.' },
      { date: '21 May · 08:10', title: 'Worker disputed claim', description: 'Stated sealant used was per industry standard; offered re-visit.' },
      { date: '21 May · 11:55', title: 'Customer rejected re-visit', description: 'Requested partial refund of 400 DH instead.' },
    ],
  },
  {
    id: 'D-1021',
    title: 'Overcharged by 200 DH',
    description:
      'Customer disputes the final invoice amount vs. the quoted price.',
    customer: 'Fatima Zahra',
    worker: 'QuickFix Services',
    booking: 'MQ-20431',
    amount: '200 DH',
    status: 'Open',
    timeline: [
      { date: '18 May · 13:20', title: 'Customer opened dispute', description: 'Quoted 500 DH, charged 700 DH on receipt.' },
      { date: '18 May · 17:00', title: 'Worker acknowledged', description: 'Admitted to extra materials not previously discussed.' },
      { date: '19 May · 10:00', title: 'Partial refund agreed', description: '200 DH refunded; dispute pending closure.' },
    ],
  },
  {
    id: 'D-1020',
    title: 'Device returned damaged',
    description:
      'Laptop screen cracked while in custody of the repair service.',
    customer: 'Omar El Idrissi',
    worker: 'TechRepair Pro',
    booking: 'MQ-20429',
    amount: '1,200 DH',
    status: 'Open',
    timeline: [
      { date: '15 May · 09:30', title: 'Customer opened dispute', description: 'Photos show new crack not present at drop-off.' },
      { date: '15 May · 15:45', title: 'Worker denied responsibility', description: 'Claimed device was already cracked; CCTV requested.' },
      { date: '16 May · 12:00', title: 'CCTV review', description: 'Footage inconclusive; case escalated to senior admin.' },
    ],
  },
];

const AdminDisputes = () => {
  const [activeTab, setActiveTab] = useState('Open');
  const [selectedId, setSelectedId] = useState('D-1024');

  const selected = disputes.find((d) => d.id === selectedId) || disputes[0];

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Disputes
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Investigate booking issues with complete context and evidence.
          </p>
        </div>
      </div>

      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="grid grid-cols-12 gap-6">
        {/* Left: dispute list */}
        <div className="col-span-4 space-y-3">
          {disputes.map((d) => {
            const isActive = d.id === selectedId;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className={`w-full text-left p-5 rounded-2xl border transition-all ${
                  isActive
                    ? 'bg-white border-emerald-200 shadow-sm'
                    : 'bg-white border-slate-100 hover:border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="text-xs font-mono text-slate-400">
                    {d.id}
                  </span>
                  <StatusBadge status={d.status} />
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mb-1.5 line-clamp-1">
                  {d.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {d.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Right: detail */}
        <div className="col-span-8 space-y-6">
          {/* Dispute summary */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-mono text-slate-400">
                  {selected.id}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-1">
                  {selected.title}
                </h2>
                <p className="text-sm text-slate-500 mt-1.5">
                  {selected.description}
                </p>
              </div>
              <StatusBadge status={selected.status} />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Customer
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {selected.customer}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Worker
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {selected.worker}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Booking
                </p>
                <p className="text-sm font-mono font-semibold text-slate-900">
                  {selected.booking}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <p className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Amount held
                </p>
                <p className="text-sm font-semibold text-slate-900">
                  {selected.amount}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-6">
              <button
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Contact customer
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Contact worker
              </button>
            </div>
          </div>

          {/* Case investigation timeline */}
          <div className="bg-white border border-slate-100 rounded-2xl p-6">
            <h3 className="text-base font-bold text-slate-900 mb-6">
              Case investigation
            </h3>

            <div className="relative pl-6">
              {/* vertical line */}
              <div className="absolute left-2 top-2 bottom-2 w-px bg-slate-100" />

              <div className="space-y-6">
                {selected.timeline.map((evt, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[18px] top-1.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-sm" />
                    <p className="text-[11px] font-semibold text-slate-400 mb-1">
                      {evt.date}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mb-1">
                      {evt.title}
                    </p>
                    <p className="text-sm text-slate-500">
                      {evt.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Photo evidence placeholders */}
            <div className="grid grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-100">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="aspect-video bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center"
                >
                  <Camera className="w-5 h-5 text-slate-300" />
                </div>
              ))}
            </div>

            <div className="flex justify-end mt-6">
              <button
                type="button"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
              >
                Request information
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDisputes;
