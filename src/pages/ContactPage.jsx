import { Mail, Clock, ShieldCheck, ArrowUpRight, Scale } from "lucide-react";

const SUPPORT_EMAIL =
  import.meta.env.VITE_CONTACT_EMAIL ||
  import.meta.env.VITE_SUPPORT_EMAIL ||
  "support@allpakistanlawyers.com";

const MAILTO_HREF = `mailto:${encodeURIComponent(SUPPORT_EMAIL)}?subject=${encodeURIComponent(
  "Inquiry — APL Legal Assistance"
)}`;

export default function ContactUsPage() {
  return (
    <div className="min-h-screen bg-[#f7f4ed] text-[#142129] pt-8 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Executive Header */}
        <div className="rounded-t-2xl border-b-4 border-[#b47b00] bg-[#142129] px-6 py-9 text-[#f7f4ed] sm:px-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#0f766e]/50 bg-[#0f766e]/25 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#7ee2d8]">
            <Scale className="h-3.5 w-3.5" />
            <span>APL Legal Assistance</span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Contact Us
          </h1>

          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#cbd5db] sm:text-base">
            Questions about advocate verification, directory listings, or general
            platform support? Reach our desk directly by email and we will act on
            your query as soon as possible.
          </p>
        </div>

        {/* Main Content Card */}
        <div className="rounded-b-2xl border border-t-0 border-[#e2dcd0] bg-white px-6 py-8 shadow-sm sm:px-10 sm:py-10 space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#142129]">
              Direct &amp; Priority Response
            </h2>
            <p className="text-sm leading-7 text-[#4a5a64]">
              Every message sent to our team is reviewed in order of urgency. We
              commit to acting on your query as promptly as possible—whether you
              are an advocate completing onboarding, updating credentials, or a
              visitor seeking guidance on how the directory works.
            </p>
          </div>

          {/* Primary Email CTA */}
          <div className="rounded-2xl border border-[#b47b00]/35 bg-[#faf8f3] p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#b47b00]">
                Official Support Desk
              </p>
              <p className="text-base font-bold text-[#142129] break-all">
                {SUPPORT_EMAIL}
              </p>
              <p className="text-xs text-[#526069]">
                Opens your default mail client with a pre-addressed inquiry.
              </p>
            </div>

            <a
              href={MAILTO_HREF}
              
              className="mt-4 inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b5d57] sm:mt-0"
            >
              <Mail className="h-4 w-4" />
              <span>Send Email</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {/* Trust Highlights */}
          <div className="grid grid-cols-1 gap-4 border-t border-[#ece7dc] pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-[#ece7dc] bg-[#f7f4ed]/70 p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e]" />
              <div>
                <h3 className="text-sm font-bold text-[#142129]">
                  Prompt Action
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#526069]">
                  We aim to acknowledge and begin resolving inquiries as quickly
                  as possible during active review hours.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#ece7dc] bg-[#f7f4ed]/70 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#b47b00]" />
              <div>
                <h3 className="text-sm font-bold text-[#142129]">
                  Confidential Handling
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#526069]">
                  Verification notes and correspondence are handled strictly for
                  account support and directory integrity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}