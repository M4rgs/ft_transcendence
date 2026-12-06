import { Link } from "react-router-dom";

const sectionClass = "mt-8";
const headingClass = "text-lg font-semibold text-slate-900";
const paragraphClass = "mt-2 leading-7 text-slate-600";
const listClass = "mt-2 list-disc space-y-2 pl-6 leading-7 text-slate-600";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-700">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold tracking-wide text-teal-800">
            MOQAF
          </Link>
          <Link
            to="/privacy-policy"
            className="text-sm font-medium text-teal-700 hover:underline"
          >
            Privacy Policy
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12 sm:py-16">
        <Link
          to="/"
          className="text-sm font-medium text-teal-700 hover:underline"
        >
          &larr; Back to MOQAF
        </Link>

        <article className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">
            Legal
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: December 3, 2026
          </p>
          <p className={paragraphClass}>
            These Terms explain how you may use MOQAF, a platform that helps
            customers find local skilled workers and helps workers and
            companies connect around service requests and projects. By creating
            an account or using MOQAF, you agree to these Terms.
          </p>

          <section className={sectionClass}>
            <h2 className={headingClass}>1. MOQAF is a marketplace</h2>
            <p className={paragraphClass}>
              MOQAF provides tools for profiles, local discovery, booking
              requests, communication, and reputation information. Unless a
              specific feature says otherwise, MOQAF is not a party to the
              service agreement between a customer and a worker, does not
              perform the work, and does not employ or supervise independent
              workers. Companies may use the platform to discover and coordinate
              workers for their projects.
            </p>
            <p className={paragraphClass}>
              Users are responsible for deciding whether to work together,
              confirming the scope, schedule, location, price, materials, and
              cancellation arrangements, and complying with laws that apply to
              their work. A profile, rating, or verification indicator is
              information to consider, not a guarantee of identity, quality,
              availability, or outcome.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>2. Accounts and accurate information</h2>
            <p className={paragraphClass}>
              You must be legally able to enter into an agreement to use the
              platform. Keep your account information accurate and up to date,
              protect your sign-in credentials, and tell us if you believe
              someone else has accessed your account. You are responsible for
              activity carried out through your account, except where
              applicable law provides otherwise.
            </p>
            <p className={paragraphClass}>
              Do not impersonate another person, create misleading profiles, or
              use contact details or credentials that you are not authorized to
              use. Workers and companies must describe their services and
              qualifications honestly.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>3. Bookings and interactions</h2>
            <p className={paragraphClass}>
              A booking request or message is a way to coordinate through the
              platform; it does not by itself guarantee acceptance or completion
              of a job. Confirm important details directly with the other
              participant before work begins. Any rates displayed on a profile
              are supplied for discovery and discussion. Unless a feature
              expressly states otherwise, MOQAF does not collect, hold, or
              guarantee payment for a service.
            </p>
            <p className={paragraphClass}>
              Be respectful and communicate changes, delays, and cancellations
              promptly. Use the platform’s available status and communication
              features honestly. Users are responsible for resolving
              arrangements between themselves, subject to rights that cannot be
              limited by these Terms.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>4. User content</h2>
            <p className={paragraphClass}>
              You retain your rights to content you submit, such as profile
              details, photos, portfolio items, messages, and reviews. You give
              MOQAF permission to host, display, reproduce, and process that
              content only as reasonably needed to operate, secure, and improve
              the platform and provide its features. You confirm that you have
              the rights and permissions needed to submit it.
            </p>
            <p className={paragraphClass}>
              Do not upload content that is unlawful, deceptive, abusive,
              infringing, or that exposes another person’s private information
              without permission. Reviews should reflect genuine experiences
              and must not be manipulated.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>5. Acceptable use</h2>
            <p className={paragraphClass}>You must not:</p>
            <ul className={listClass}>
              <li>use MOQAF for fraud, harassment, discrimination, or unlawful activity;</li>
              <li>interfere with the platform, attempt unauthorized access, or misuse another user’s account;</li>
              <li>submit false qualifications, ratings, bookings, or project information; or</li>
              <li>copy, distribute, or use another person’s content without the required rights.</li>
            </ul>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>6. Safety, reports, and account action</h2>
            <p className={paragraphClass}>
              Use good judgment when arranging work with someone you meet
              through MOQAF. Report suspected abuse, fraud, or unsafe conduct
              through the support channel available in the platform. We may
              investigate reports and restrict or suspend access when reasonably
              necessary to protect users, comply with law, or address a breach
              of these Terms.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>7. Service availability and liability</h2>
            <p className={paragraphClass}>
              We work to keep MOQAF useful and available, but features may
              change, be interrupted, or be unavailable from time to time.
              Except for obligations that cannot be excluded under applicable
              law, the platform is provided without a promise that it will
              always be uninterrupted, error-free, or suitable for every
              particular purpose.
            </p>
            <p className={paragraphClass}>
              To the extent allowed by applicable law, MOQAF is not responsible
              for the conduct of users or for services arranged directly
              between them. Nothing in these Terms excludes liability or
              consumer rights that applicable law does not allow us to exclude
              or limit.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>8. Changes and contact</h2>
            <p className={paragraphClass}>
              We may update these Terms as the platform develops or the law
              changes. We will post the current version here and update the
              revision date. If a change materially affects your use, we will
              provide notice where required. For questions or concerns, use the
              support or contact channel provided in MOQAF.
            </p>
          </section>

          <div className="mt-10 border-t border-slate-200 pt-5 text-sm text-slate-500">
            See also our{" "}
            <Link
              to="/privacy-policy"
              className="font-medium text-teal-700 hover:underline"
            >
              Privacy Policy
            </Link>
            .
          </div>
        </article>
      </main>
    </div>
  );
}
