
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, X } from "lucide-react";
import WhatsAppPanel from "./WhatsAppPanel";
import cities from "../../../public/jsonData/JudicialCities.json";
import categories from "../../../public/jsonData/PracticeAreas.json";

export default function WhatsAppButton() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const hiddenPaths = [
    "/whatsapp-contact",
    "/lawyer/profile",
    "/lawyer/onboarding",
  ];

  if (hiddenPaths.includes(location.pathname)) {
    return null;
  }

  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Talk to a Lawyer on WhatsApp"
        className="group fixed bottom-6 right-6 z-[101] flex min-w-[250px] items-center gap-3.5 rounded-2xl border border-emerald-300/40 bg-gradient-to-r from-[#077a48] via-[#0a8f4c] to-[#087F70] px-5 py-3.5 text-white shadow-[0_14px_34px_-6px_rgba(7,122,72,0.55)] ring-4 ring-emerald-500/20 transition-all duration-200 hover:-translate-y-1 hover:from-[#06693e] hover:via-[#087d42] hover:to-[#076c60] hover:shadow-[0_18px_40px_-6px_rgba(7,122,72,0.68)] active:translate-y-0"
      >
        <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 shadow-inner backdrop-blur-sm transition-transform duration-200 group-hover:scale-105">
          {isOpen ? (
            <X className="h-6 w-6 text-white" strokeWidth={2.5} />
          ) : (
            <MessageCircle className="h-6 w-6 text-white" strokeWidth={2.3} />
          )}

          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-300 opacity-80" />
            <span className="relative inline-flex h-3 w-3 rounded-full border border-[#077a48] bg-lime-400" />
          </span>
        </span>

        <span className="flex flex-col text-left">
          <span className="flex items-center gap-2">
            <span className="text-base font-extrabold tracking-tight text-white">
              Talk to a Lawyer
            </span>

            <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950 shadow-sm">
              FREE
            </span>
          </span>

          <span className="mt-0.5 text-xs font-medium text-emerald-50/95">
            Instant WhatsApp • Replies in minutes
          </span>
        </span>
      </button>

      {isOpen && (
        <WhatsAppPanel
          onClose={() => setIsOpen(false)}
          whatsappNumber={whatsappNumber}
          cities={cities}
          categories={categories}
        />
      )}
    </>
  );
}
