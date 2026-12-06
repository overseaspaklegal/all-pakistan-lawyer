
import { MessageCircle, X, Minus, Scale } from "lucide-react";

export default function WhatsAppPanel({ onClose, whatsappNumber }) {
  const message = "Mujhe lawyer ki zarorat hy.";

  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  return (
    <div className="fixed bottom-24 right-5 z-[100] w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">

      {/* Header */}
      <div className="flex items-center gap-3 bg-[#087F70] px-4 py-4 text-white">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
          <Scale size={23} />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-bold">
            APL Legal Assistance
          </h3>
          <p className="text-xs text-white/80">Online</p>
        </div>

        <button onClick={onClose} aria-label="Minimize">
          <Minus size={21} />
        </button>

        <button onClick={onClose} aria-label="Close">
          <X size={21} />
        </button>
      </div>

      {/* Body */}
      <div className="bg-[#F7F5EF] p-6">

        <div className="mb-6 text-center">
          <div className="mb-3 flex justify-center">
            <MessageCircle size={34} className="text-[#16A34A]" />
          </div>

          <h3 className="text-xl font-bold text-[#087F70]">
            Hum se baat karein
          </h3>

          <p className="mt-3 text-sm leading-7 text-slate-700">
            WhatsApp par apna paigham bhej dein.
            Hamara lawyer chand minutes mein aap se
            rabta karega.
          </p>
        </div>

        {/* Instructions */}
        <div className="space-y-4 border-t border-slate-200 py-5">

          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
              1
            </span>
            <p className="text-sm text-slate-700">
              Neeche diye gaye button par click karein.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
              2
            </span>
            <p className="text-sm text-slate-700">
              WhatsApp par yehi message send kar dein.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
              3
            </span>
            <p className="text-sm text-slate-700">
              Related lawyer chand minutes mein aap se rabta karega.
            </p>
          </div>

        </div>

        {/* WhatsApp Button */}
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#16C767] px-4 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-[#12B85B]"
        >
          <MessageCircle size={22} />
          Open WhatsApp & Send
        </a>

        <p className="mt-4 text-center text-xs text-slate-500">
          Free initial response
        </p>

      </div>
    </div>
  );
}
