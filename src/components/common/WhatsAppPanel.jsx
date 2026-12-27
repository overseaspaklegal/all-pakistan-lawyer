import { useEffect, useState } from "react";
import { MessageCircle, X, Minus, Scale, CheckCircle2 } from "lucide-react";
import { supabase } from "../../lib/supabaseClient"; // Update path to your Supabase client

const AUTO_CLOSE_MS = 10000;

export default function WhatsAppPanel({
  onClose,
  whatsappNumber,
  cities = [],      // Pass your cities JSON array as prop
  categories = [],  // Pass your categories JSON array as prop
}) {
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [submittedOpen, setSubmittedOpen] = useState(false);

  // Clean number: remove non-digits, replace leading 0 with 92
  const formattedNumber = String(whatsappNumber)
    .replace(/\D/g, "")
    .replace(/^0/, "92");

  const instructions = [
    "Apna city select karein",
    "Apna naam likhein",
    "Apna WhatsApp number likhein",
    "Apny case ki category select karein",
    "Aur neechy button py click karein",
  ];

  const resetAndCloseAll = () => {
    setSubmittedOpen(false);
    setCity("");
    setName("");
    setPhone("");
    setCategory("");
    onClose?.();
  };

  useEffect(() => {
    if (!submittedOpen) return;

    const timer = setTimeout(() => {
      resetAndCloseAll();
    }, AUTO_CLOSE_MS);

    return () => clearTimeout(timer);
  }, [submittedOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city || !name.trim() || !phone.trim() || !category || loading) return;

    setLoading(true);
    const cleanPhone = phone.replace(/\D/g, "");

    try {
      const { error } = await supabase.from("clients").insert([
        {
          city,
          name: name.trim(),
          phone: cleanPhone,
          category,
        },
      ]);

      if (error) {
        console.error("Supabase insert error:", error.message);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
    } finally {
      setLoading(false);
      setSubmittedOpen(true);
    }
  };

  return (
    <div className="fixed bottom-24 right-5 z-[100] w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-200">
      {/* Header */}
      <div className="flex items-center gap-3 bg-[#087F70] px-4 py-3.5 text-white">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
          <Scale size={20} />
        </div>

        <div className="flex-1">
          <h3 className="text-sm font-bold">APL Legal Assistance</h3>
          <p className="text-xs text-white/80">Online</p>
        </div>

        <button onClick={onClose} aria-city="Minimize" className="cursor-pointer">
          <Minus size={20} />
        </button>

        <button onClick={resetAndCloseAll} aria-city="Close" className="cursor-pointer">
          <X size={20} />
        </button>
      </div>

      {/* Body (scrollable on small screens so box height stays compact) */}
      <div className="relative max-h-[75vh] overflow-y-auto bg-[#F7F5EF] p-4">
        <div className="mb-3 text-center">
          <div className="mb-1.5 flex justify-center">
            <MessageCircle size={26} className="text-[#16A34A]" />
          </div>

          <h3 className="text-lg font-bold text-[#087F70]">
            Hum se baat karein
          </h3>

          <p className="mt-1 text-s leading-5 text-slate-700">
            <span className="font-bold text-[#087F70]">
              Koi fees nahi, koi intezar nahi!
            </span>{" "}
            Bas neeche apni tafseelat darj karein,{" "}
            <span className="font-semibold text-slate-900">
              aur whatsapp kar dein!
            </span>{" "}
          </p>
        </div>

        {/* 4 Form Fields */}
        <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
          {/* 1. City Dropdown */}
          <select
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#087F70]"
          >
            <option value="" disabled className="bg-white text-slate-800">
              City select karein
            </option>
            {cities.map((item, idx) => {
              const label = typeof item === "string" ? item : item.city;
              return (
                <option key={idx} value={label} className="bg-white text-slate-800">
                  {label}
                </option>
              );
            })}
          </select>

          {/* 2. Name Input */}
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Apna naam likhein"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#087F70]"
          />

          {/* 3. Phone Number Input */}
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="WhatsApp number (e.g. 03001234567)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#087F70]"
          />

          {/* 4. Category Dropdown */}
          <select
            required
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#087F70]"
          >
            <option value="" disabled className="bg-white text-slate-400">
              Case ki category select karein
            </option>
            {categories.map((item, idx) => {
              const label = typeof item === "string" ? item : item.category;
              return (
                <option key={idx} value={label} className="bg-white text-slate-800">
                  {label}
                </option>
              );
            })}
          </select>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#16C767] px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#12B85B] disabled:opacity-60 cursor-pointer"
          >
            <MessageCircle size={20} />
            {loading ? "Saving..." : "Send Message"}
          </button>
        </form>

        <p className="mt-2.5 text-center text-[11px] text-slate-500">
          Free initial response
        </p>

        {/* Confirmation Popup */}
            {submittedOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-[#142129]/60 px-5 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="relative w-full max-w-[340px] rounded-2xl border border-[#b47b00]/30 bg-white p-6 text-center shadow-2xl">

                        {/* Close */}
                        <button
                            type="button"
                            onClick={resetAndCloseAll}
                            aria-label="Close confirmation"
                            className="absolute right-3 top-3 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X size={19} />
                        </button>

                        {/* Success Icon */}
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e5f5ec] text-[#087F70] ring-4 ring-[#e5f5ec]/60">
                            <CheckCircle2 size={34} strokeWidth={2} />
                        </div>

                        <h2 className="mt-5 text-lg font-extrabold text-[#142129]">
                            Request Received!
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            Your legal assistance request has been submitted successfully.
                        </p>

                        <div className="mt-4 rounded-xl border border-[#d9e9df] bg-[#f2f8f3] px-4 py-3">
                            <MessageCircle
                                size={21}
                                className="mx-auto mb-2 text-[#087F70]"
                            />

                            <p className="text-sm font-semibold leading-6 text-[#087F70]">
                                Our lawyer will contact you shortly on WhatsApp.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={resetAndCloseAll}
                            className="mt-5 w-full rounded-xl bg-[#087F70] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#066b5e]"
                        >
                            OK, Thank You
                        </button>

                    </div>
                </div>
            )}
      </div>
    </div>
  );
}