
import { useState } from "react";
import { MessageCircle, X, CheckCircle2 } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import cities from "../../public/jsonData/JudicialCities.json";
import categories from "../../public/jsonData/PracticeAreas.json";

export default function WhatsAppContact() {
    const [city, setCity] = useState("");
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(false);
    const [submittedOpen, setSubmittedOpen] = useState(false);

    const resetAndClose = () => {
        setSubmittedOpen(false);
        setCity("");
        setName("");
        setPhone("");
        setCategory("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!city || !name.trim() || !phone.trim() || !category || loading) {
            return;
        }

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
                alert("Your request could not be submitted. Please try again.");
                return;
            }

            setSubmittedOpen(true);

        } catch (err) {
            console.error("Unexpected error:", err);
            alert("Something went wrong. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#dcefe5] via-[#edf6ef] to-[#d5e9dc] px-4 py-8">

            {/* Background decoration */}
            <div className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full bg-[#087F70]/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#16C767]/10 blur-3xl" />

            <div className="relative z-10 w-full max-w-[360px]">

                {/* APL Branding */}
                <div className="mb-4 text-center">
                    <h1 className="text-xl font-extrabold tracking-wide text-[#142129]">
                        APL <span className="text-[#b47b00]">Legal Assistance</span>
                    </h1>
                    <p className="mt-1 text-[11px] text-slate-500">
                        All Pakistan Lawyers
                    </p>
                </div>

                {/* Main Card */}
                <div className="overflow-hidden rounded-2xl border border-[#d9e9df] bg-white shadow-xl">

                    <div className="bg-[#087F70] px-5 py-5 text-center text-white">

                        <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-white/15">
                            <MessageCircle size={27} />
                        </div>

                        <h1 className="text-lg font-bold">
                            WhatsApp
                        </h1>

                        <p className="mt-1 text-xs text-white/85">
                            Online · Free Legal Assistance
                        </p>

                    </div>

                    <div className="bg-[#f7f5ef] p-5">

                        <div className="mb-4 text-center">
                            <h2 className="text-lg font-bold text-[#142129]">
                                Assalamu Alaikum!
                            </h2>

                            <p className="mt-1 text-xs leading-5 text-slate-600">
                                Qanooni mashwaray ke liye apni tafseelat darj karein.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-3">

                            {/* City */}
                            <select
                                required
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-[#087F70]"
                            >
                                <option value="" disabled>
                                    City select karein
                                </option>

                                {cities.map((item, idx) => {
                                    const label =
                                        typeof item === "string" ? item : item.city;

                                    return (
                                        <option key={idx} value={label}>
                                            {label}
                                        </option>
                                    );
                                })}
                            </select>

                            {/* Name */}
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Apna naam likhein"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#087F70]"
                            />

                            {/* Phone */}
                            <input
                                type="tel"
                                required
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="WhatsApp number (03001234567)"
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-[#087F70]"
                            />

                            {/* Category */}
                            <select
                                required
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-800 outline-none focus:border-[#087F70]"
                            >
                                <option value="" disabled>
                                    Case ki category select karein
                                </option>

                                {categories.map((item, idx) => {
                                    const label =
                                        typeof item === "string" ? item : item.category;

                                    return (
                                        <option key={idx} value={label}>
                                            {label}
                                        </option>
                                    );
                                })}
                            </select>

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16C767] px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#12B85B] disabled:opacity-60"
                            >
                                <MessageCircle size={20} />

                                {loading ? "Please wait..." : "Send Message"}
                            </button>

                        </form>

                        <p className="mt-4 text-center text-[11px] text-slate-500">
                            Free Initial Legal Assistance
                        </p>

                    </div>
                </div>
            </div>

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
                            onClick={resetAndClose}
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
                            onClick={resetAndClose}
                            className="mt-5 w-full rounded-xl bg-[#087F70] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#066b5e]"
                        >
                            OK, Thank You
                        </button>

                    </div>
                </div>
            )}

        </main>
    );
}
