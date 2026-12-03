import { useState } from "react";

import { CalendarDays, CreditCard, User, AlertCircle, ChevronDown, LifeBuoy, CheckCircle2 } from "lucide-react";

import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import Field from "../../../../components/common/Field";
 

export const supportRequests = [
  {
    id: "MQ-S-1062",
    customerId: "customer-001",
    bookingId: "BK-2391",
    subject: "Refund clarification",
    category: "PAYMENT",
    status: "IN_REVIEW",
    createdAt: "2026-05-19T10:30:00",
    updatedAt: "2026-05-21T14:00:00",
  },
  {
    id: "MQ-S-1063",
    customerId: "customer-001",
    bookingId: null,
    subject: "Unable to update profile photo",
    category: "ACCOUNT",
    status: "OPEN",
    createdAt: "2026-05-22T09:00:00",
    updatedAt: "2026-05-22T09:00:00",
  },
];



export default function SupportPage({demoBookings}) {

  const [faq, setFaq] = useState(0);
  const [sent, setSent] = useState(false);

  const faqs = [
    [
      "How do I reschedule a booking?",
      "Open My Bookings, select an eligible upcoming booking, then choose Reschedule.",
    ],
    [
      "When is payment collected?",
      "Payment status is shown in booking details. MOQAF only marks payments as collected after verification.",
    ],
    [
      "How do I report a service problem?",
      "Open the related booking and choose Report a Problem, or submit a support request below.",
    ],
    [
      "Can I change the service address?",
      "Yes, when the booking status and worker availability allow it. Your default address does not apply automatically.",
    ],
  ];

  const supportCards = [
    [
      CalendarDays,
      "Booking Help",
      "Rescheduling, cancellations and service status",
    ],
    [
      CreditCard,
      "Payment Help",
      "Receipts, payment status and refunds",
    ],
    [User, "Account Help", "Profile, security and saved addresses"],
    [
      AlertCircle,
      "Report a Problem",
      "Service quality, safety or a dispute",
    ],
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Help & Support"
        subtitle="Find answers, report a problem or track an existing support request."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {supportCards.map(([Icon, title, text]) => (
            <button
              key={title}
              className="rounded-2xl border border-slate-100 bg-white p-4 text-left hover:border-teal-200"
            >
              <Icon size={18} className="text-teal-700" />
              <div className="mt-3 text-sm font-bold">{title}</div>
              <p className="mt-1 text-[10px] text-slate-400">{text}</p>
            </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Frequently Asked Questions</div>
          <div className="mt-3 divide-y divide-slate-100">
            {faqs.map(([question, answer], index) => (
              <button
                key={question}
                onClick={() => setFaq(faq === index ? -1 : index)}
                className="w-full py-4 text-left"
              >
                <div className="flex justify-between text-xs font-bold">
                  {question}
                  <ChevronDown size={14} />
                </div>
                {faq === index && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {answer}
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold">
            <LifeBuoy size={17} className="text-teal-700" /> Contact Support
          </div>

          {sent ? (
            <div className="mt-8 rounded-2xl bg-emerald-50 p-6 text-center">
              <CheckCircle2 size={28} className="mx-auto text-emerald-600" />
              <div className="mt-3 font-bold text-emerald-800">
                Request submitted
              </div>
              <p className="mt-1 text-xs text-emerald-600">
                Ticket MQ-S-1084 is now open.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">
                Related booking
                <select className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-normal">
                  <option>No related booking</option>
                  {demoBookings.map((booking) => (
                    <option key={booking.id}>
                      {booking.id} · {booking.service}
                    </option>
                  ))}
                </select>
              </label>

              <Field label="Subject" value="" />

              <label className="block text-xs font-semibold text-slate-600">
                How can we help?
                <textarea
                  className="mt-1.5 h-28 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-normal"
                  placeholder="Describe the issue and include any helpful details."
                />
              </label>

              <Button
                primary
                onClick={() => setSent(true)}
                className="w-full"
              >
                Submit Support Request
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="text-sm font-bold">My Support Requests</div>

        <div className="mt-3 space-y-3">
          {supportRequests.map((request) => (
            <div
              key={request.id}
              className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-center"
            >
              <span className="font-mono">{request.id}</span>

              <span className="font-semibold">{request.subject}</span>

              <span className="text-slate-500">
                Updated {new Date(request.updatedAt).toLocaleDateString()}
              </span>

              <span
                className={`w-fit rounded-full px-2 py-1 text-[9px] font-bold ${
                  request.status === "OPEN"
                    ? "bg-blue-50 text-blue-700"
                    : request.status === "IN_REVIEW"
                    ? "bg-amber-50 text-amber-700"
                    : request.status === "RESOLVED"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {request.status.replace("_", " ")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}