
import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import WhatsAppPanel from "./WhatsAppPanel";

export default function WhatsAppButton() {
  const [isOpen, setIsOpen] = useState(false);

  // Replace with your actual WhatsApp Business number
  const whatsappNumber = "00923287094320";

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[101] flex items-center gap-3 rounded-full bg-[#0a8537] px-5 py-3 text-white shadow-xl transition hover:-translate-y-1 hover:bg-[#2d503a]"
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={25} />}

        <span className="flex flex-col text-left">
          <span className="text-sm font-bold leading-tight">
            Talk to a Lawyer
          </span>
          <span className="mt-1 text-[10px] font-medium">
            Free. replies in minutes
          </span>
        </span>
      </button>

      {/* Side Panel */}
      {isOpen && (
        <WhatsAppPanel
          onClose={() => setIsOpen(false)}
          whatsappNumber={whatsappNumber}
        />
      )}
    </>
  );
}
