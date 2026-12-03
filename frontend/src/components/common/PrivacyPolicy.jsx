import { Link } from "react-router-dom";

const sectionClass = "mt-8";
const headingClass = "text-lg font-semibold text-slate-900";
const paragraphClass = "mt-2 leading-7 text-slate-600";
const listClass = "mt-2 list-disc space-y-2 pl-6 leading-7 text-slate-600";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-700">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link to="/" className="text-xl font-bold tracking-wide text-teal-800">
            MOQAF
          </Link>
          <Link
            to="/terms-of-service"
            className="text-sm font-medium text-teal-700 hover:underline"
          >
            Terms of Service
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Last updated: December 3, 2026
          </p>
          <p className={paragraphClass}>
            This Policy describes how MOQAF handles personal information when
            customers, independent workers, and companies use the platform to
            discover services, manage profiles, communicate, and coordinate
            bookings or projects. We process information to provide these
            features and explain below how it may be used and shared.
          </p>

          <section className={sectionClass}>
            <h2 className={headingClass}>1. Information we handle</h2>
            <p className={paragraphClass}>
              Depending on how you use MOQAF, information may include:
            </p>
            <ul className={listClass}>
              <li>
                account and contact details, such as your name, email address,
                phone number, role, and sign-in information;
              </li>
              <li>
                profile and work details, such as profession, skills,
                experience, service area, rates, portfolio images, and
                qualifications you choose to provide;
              </li>
              <li>
                location or service-area information used to show nearby
                workers and coordinate a service;
              </li>
              <li>
                booking, project, and communication details, including
                requests, status updates, messages, reviews, and information
                you share with other participants; and
              </li>
              <li>
                information needed to maintain account security and diagnose
                service issues, such as session and request data.
              </li>
            </ul>
            <p className={paragraphClass}>
              If you choose Google or 42 sign-in, we receive account
              information made available by that provider to complete
              authentication. We do not receive your provider password.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>2. How we use information</h2>
            <p className={paragraphClass}>We use information to:</p>
            <ul className={listClass}>
              <li>create and secure accounts and authenticate users;</li>
              <li>show worker profiles and help users discover relevant local services;</li>
              <li>support booking requests, messages, project coordination, and reviews;</li>
              <li>respond to support requests, investigate misuse, and maintain the platform; and</li>
              <li>meet legal obligations and protect the rights and safety of users and MOQAF.</li>
            </ul>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>3. Who may see information</h2>
            <p className={paragraphClass}>
              MOQAF is a marketplace, so some information is shared with other
              users to make the service work. Worker profile details, such as
              profession, skills, service area, rates, and portfolio content,
              may be shown to customers or companies. Booking participants may
              see details needed to coordinate their request, and conversation
              participants can see messages sent to them. Please avoid putting
              sensitive information in a public profile or message unless it is
              needed and you are comfortable sharing it.
            </p>
            <p className={paragraphClass}>
              We may also share information with service providers that help
              operate MOQAF, such as hosting, email delivery, authentication,
              and technical support providers. They may process information
              only to provide services to us and as permitted by applicable
              law. We may disclose information when required by law or
              necessary to address security, fraud, or serious harm.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>4. Location and third-party services</h2>
            <p className={paragraphClass}>
              Location and service-area details help users find nearby workers
              and arrange bookings. The platform may use location information
              you provide or an approximate area suggested during signup.
              Location estimates can be inaccurate; confirm service locations
              with the other participant before relying on them.
            </p>
            <p className={paragraphClass}>
              When you use an external sign-in provider, that provider handles
              information according to its own privacy policy. Links to
              third-party services are not controlled by MOQAF, and their
              privacy practices may differ from ours.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>5. Retention and security</h2>
            <p className={paragraphClass}>
              We keep information for as long as needed to provide the
              platform, maintain account and transaction records, resolve
              disputes, protect users, and meet legal obligations. Retention
              periods depend on the type of information and why it was
              collected.
            </p>
            <p className={paragraphClass}>
              We use safeguards intended to protect information, including
              controls around account access and authentication. No online
              service can guarantee absolute security, so use a strong,
              unique password and contact us through the platform if you
              suspect unauthorized access.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>6. Your choices and requests</h2>
            <p className={paragraphClass}>
              You can review and update certain profile information through
              your account. Depending on applicable law, you may also be able
              to request access to, correction of, or deletion of personal
              information, or object to certain processing. Use the support or
              contact channel provided in MOQAF to make a privacy request. We
              may need to verify your identity before responding.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>7. Cookies and account sessions</h2>
            <p className={paragraphClass}>
              MOQAF uses session technologies, including cookies, to keep you
              signed in and protect account access. Blocking these technologies
              may prevent some parts of the platform from working correctly.
            </p>
          </section>

          <section className={sectionClass}>
            <h2 className={headingClass}>8. Updates and contact</h2>
            <p className={paragraphClass}>
              We may update this Policy when our services or legal
              requirements change. The latest version and its revision date
              will be available on this page. For questions or privacy
              requests, use the support or contact channel provided in MOQAF.
            </p>
          </section>

          <div className="mt-10 border-t border-slate-200 pt-5 text-sm text-slate-500">
            See also our{" "}
            <Link
              to="/terms-of-service"
              className="font-medium text-teal-700 hover:underline"
            >
              Terms of Service
            </Link>
            .
          </div>
        </article>
      </main>
    </div>
  );
}
