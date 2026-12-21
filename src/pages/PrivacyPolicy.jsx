
import React from "react";
import { Link } from "react-router-dom";

const sections = [
  {
    title: "1. Information We Collect",
    content: (
      <>
        When you contact All Pakistan Lawyers through WhatsApp, we may receive:
        <ul className="mt-3 list-disc space-y-2 pl-6">
          <li>Your WhatsApp profile name.</li>
          <li>Your WhatsApp phone number.</li>
        </ul>
        We do not intentionally store the contents of your WhatsApp
        conversations in our website database.
      </>
    ),
  },
  {
    title: "2. How We Use Your Information",
    content:
      "We use your name and phone number solely to identify enquiries, communicate with you, respond to requests for legal assistance, and provide relevant follow-up regarding our services.",
  },
  {
    title: "3. WhatsApp and Third-Party Services",
    content:
      "Our website provides a link that allows visitors to contact us through WhatsApp. When you choose to send a message, you interact with WhatsApp, a service operated by Meta Platforms. WhatsApp and Meta may independently collect and process information according to their own privacy policies.",
  },
  {
    title: "4. Data Storage and Security",
    content:
      "Contact information received through our WhatsApp integration may be stored in our secure database for business communication and enquiry management. We take reasonable technical and organisational measures to protect this information against unauthorised access, misuse, or disclosure.",
  },
  {
    title: "5. Data Sharing",
    content:
      "We do not sell, rent, or trade your personal information. Information may be processed by service providers supporting our website, database, and WhatsApp communication services, where necessary for operating our services.",
  },
  {
    title: "6. Data Retention and Deletion",
    content:
      "We retain personal information only for as long as reasonably necessary for the purposes described in this policy or where retention is required by law. You may contact us to request access to or deletion of your personal information, subject to applicable legal obligations.",
  },
  {
    title: "7. Your Privacy Rights",
    content:
      "You may request information about the personal data we hold about you, ask us to correct inaccurate information, or request its deletion by contacting us.",
  },
  {
    title: "8. Changes to This Policy",
    content:
      "We may update this Privacy Policy from time to time. Any changes will be published on this page with an updated revision date.",
  },
  {
    title: "9. Contact Us",
    content: (
      <>
        If you have questions about this Privacy Policy or your personal
        information, please contact All Pakistan Lawyers:
        <p className="mt-3">
          <strong>Email:</strong>{" "}
          <a
            href="mailto:allpakistanlawyers@gmail.com"
            className="text-[#c6a56a] hover:underline"
          >
            allpakistanlawyers@gmail.com
          </a>
        </p>
        <p>
          <strong>Website:</strong>{" "}
          <a
            href="https://pakistanlawyers.vercel.app"
            className="text-[#c6a56a] hover:underline"
          >
            pakistanlawyers.vercel.app
          </a>
        </p>
      </>
    ),
  },
];

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-[#101f32] text-slate-200">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
          <Link to="/" className="text-xl font-semibold text-white">
            All <span className="text-[#c6a56a]">Pakistan Lawyers</span>
          </Link>

          <Link
            to="/"
            className="text-sm text-slate-300 transition hover:text-[#c6a56a]"
          >
            Back to Home
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-12">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#c6a56a]">
            Your Privacy Matters
          </p>

          <h1 className="font-serif text-4xl font-semibold text-white md:text-5xl">
            Privacy Policy
          </h1>

          <div className="mt-5 h-1 w-16 bg-[#c6a56a]" />

          <p className="mt-6 leading-8 text-slate-400">
            This Privacy Policy explains how All Pakistan Lawyers collects,
            uses, stores, and protects personal information when visitors
            interact with our website and WhatsApp communication services.
          </p>

          <p className="mt-4 text-sm text-slate-500">
            Last updated: December 9, 2026
          </p>
        </div>

        <div className="space-y-9">
          {sections.map((section, index) => (
            <article
              key={index}
              className="border-b border-white/10 pb-8 last:border-0"
            >
              <h2 className="mb-4 text-xl font-semibold text-white">
                {section.title}
              </h2>

              <div className="text-[15px] leading-8 text-slate-400">
                {section.content}
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 px-6 py-8 text-center">
        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} All Pakistan Lawyers. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
