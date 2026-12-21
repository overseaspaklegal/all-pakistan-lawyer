import { useState } from "react";
import { Link } from "react-router-dom";
import {
    Scale,
    ShieldCheck,
    Search,
    MessageCircle,
    Smartphone,
    Check,
    ChevronDown,
    ArrowRight,
    Clock,
    FileCheck2,
    Award,
    Globe,
    Gift,
} from "lucide-react";
const PLANS = [
    {
        name: "Basic Plan",
        badge: "BASIC",
        badgeStyle: "bg-[#E8F1FF] text-[#2563EB]",
        price: "3,000",
        period: "/12 months",
        tagline: "Receive app leads for 2 cities & 2 practice categories.",
        highlighted: false,
        features: [
            "Verified Advocate profile in the APL Directory",
            "Bar License & CNIC verification badge",
            "App leads from up to 2 cities & 2 categories",
            "Direct WhatsApp consultation button on profile",
            "Basic visibility in city & court search filters",
        ],
        ctaLabel: "Get Started with Basic",
    },
    {
        name: "Silver Plan",
        badge: "SILVER",
        badgeStyle: "bg-[#EEF1F5] text-[#475569]",
        price: "5,000",
        period: "/12 months",
        tagline: "More reach—receive app leads across 5 cities & 5 categories.",
        highlighted: false,
        features: [
            "Everything in the Basic Plan",
            "Priority placement above Basic listings",
            "App leads from up to 5 cities & 5 categories",
            "Direct client lead alerts via APL Mobile App",
            "Full education & court experience timeline",
            "Priority profile update reviews",
        ],
        ctaLabel: "Choose Silver Plan",
    },
    {
        name: "Gold Plan",
        badge: "GOLD",
        badgeStyle: "bg-[#FFF5DC] text-[#A87918]",
        price: "10,000",
        period: "/12 months",
        tagline: "Maximum leads—unlimited cities & categories with top priority.",
        highlighted: true,
        features: [
            "Everything in the Silver Plan",
            "Top-tier featured placement in city & category results",
            "App leads from unlimited cities & categories",
            "Gold Advocate badge for instant client trust",
            "Instant WhatsApp & mobile app lead notifications",
            "Dedicated support from the APL Desk",
        ],
        ctaLabel: "Join with Gold Plan",
    },
];

const FAQS = [
    {
        q: "How long does profile verification take?",
        a: "Once you complete onboarding and upload your CNIC and Bar Council license, our team reviews your credentials promptly. Your profile goes live in the directory immediately after approval.",
    },
    {
        q: "How do clients contact me after finding my profile?",
        a: "Clients can message you directly on WhatsApp from your public profile, or submit their case details through the APL Legal Assistance desk. We do not charge any commission on your cases—100% of the fee goes directly to you.",
    },
    {
        q: "Why should I download the APL mobile app?",
        a: "The mobile app lets you receive client leads instantly, track your membership tier and account status, and stay connected with new inquiries on the go. You can find the app link at the bottom of the website.",
    },
    {
        q: "Can I update my profile details later?",
        a: "Yes. You can update your photo, chambers address, bio, court history, education, and practice areas anytime from your onboarding workspace without going through initial document verification again.",
    },
    {
        q: "What documents are required to get listed?",
        a: "To maintain directory integrity and client trust, we require clear images or PDFs of the front and back of your CNIC and your Bar Council license.",
    },
    {
        q: "Do I have to buy a plan before receiving or viewing leads?",
        a: "No. Every new advocate starts on the Free Plan with 100 bonus points. Sign up, complete your profile, download the APL app, and reveal leads using your bonus points first. You can upgrade to Basic, Silver, or Gold inside the app only after you see the value.",
    },
    {
        q: "How do bonus points work compared to a paid plan?",
        a: "Bonus points let you test lead revelation risk-free on the app. Upgrading to a paid plan unlocks higher visibility, broader city and practice-category matching, and stronger ongoing lead capacity.",
    },
    {
        q: "Can I upgrade my membership plan later?",
        a: "Yes. You can start with the Basic Plan and upgrade to Silver or Gold at any time to unlock higher directory placement and stronger lead visibility.",
    },
];

const ONLINE_INSIGHTS = [
    {
        icon: Search,
        title: "Clients Search Online First",
        text: "Before visiting a chamber, litigants across Pakistan search online by city, court level, and case type—checking experience and credentials before making a call.",
    },
    {
        icon: ShieldCheck,
        title: "Verified Trust Wins Inquiries",
        text: "Profiles displaying a Bar License, court standing, education history, and a clean chambers profile immediately stand out from unverified social media pages.",
    },
    {
        icon: MessageCircle,
        title: "Direct WhatsApp Consultations",
        text: "Modern clients prefer quick, frictionless communication. A verified WhatsApp button turns directory visitors directly into serious consultation inquiries.",
    },
];

const STEPS = [
    {
        step: "01",
        icon: Globe,
        title: "Create Your Profile",
        text: "Add your practice cities, legal categories, court level, bio, education, and chamber details in a few minutes.",
    },
    {
        step: "02",
        icon: FileCheck2,
        title: "Submit Verification",
        text: "Upload your CNIC and Bar License (front & back). Our team reviews every application carefully to protect directory quality.",
    },
    {
        step: "03",
        icon: Smartphone,
        title: "Go Live & Receive Leads",
        text: "Once approved, your profile goes live immediately. Download the APL app to receive client leads and inquiries right away.",
    },
];

export default function ForLawyersPage() {
    const [openFaq, setOpenFaq] = useState(0);

    return (
        <div className="min-h-screen bg-[#f7f4ed] text-[#142129]">
            {/* Hero Section */}
            <section className="border-b-4 border-[#b47b00] bg-[#142129] text-[#f7f4ed]">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#0f766e]/50 bg-[#0f766e]/25 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#7ee2d8]">
                            <Scale className="h-3.5 w-3.5" />
                            <span>For Advocates &amp; Legal Chambers</span>
                        </div>

                        <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
                            Build a Verified Online Presence &amp; Connect with Serious Clients
                        </h1>

                        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#cbd5db] sm:text-base">
                            Today, clients look for legal assistance online before stepping into
                            court. Join the All Pakistan Lawyers (APL) directory to showcase your
                            verified credentials, rank by city and court, and receive direct
                            WhatsApp consultations—we charge nothing on your cases, so 100% of
                            your fee is yours.
                        </p>

                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Link
                                to="/signup"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b5d57]"
                            >
                                <span>Create Your Advocate Profile</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>

                            <a
                                href="#plans"
                                className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-bold text-[#f7f4ed] transition hover:bg-white/10"
                            >
                                View Membership Plans
                            </a>
                        </div>
                    </div>

                    {/* Key Value Strip */}
                    <div className="mt-12 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
                        <div className="flex items-center gap-3">
                            <ShieldCheck className="h-5 w-5 shrink-0 text-[#b47b00]" />
                            <span className="text-xs font-medium text-[#e6edf0] sm:text-sm">
                                Bar License &amp; CNIC Verified Directory
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <MessageCircle className="h-5 w-5 shrink-0 text-[#7ee2d8]" />
                            <span className="text-xs font-medium text-[#e6edf0] sm:text-sm">
                                0% Commission — 100% of Case Fee Is Yours
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <Gift className="h-5 w-5 shrink-0 text-[#7ee2d8]" />
                            <span className="text-xs font-medium text-[#e6edf0] sm:text-sm">
                                Start Free — Upgrade Only If You See Value
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Why Online Presence Matters Today */}
            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="max-w-2xl">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#b47b00]">
                        The Shift in Legal Discovery
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142129] sm:text-3xl">
                        How Clients Find Lawyers Today
                    </h2>
                    <p className="mt-2.5 text-sm leading-7 text-[#4a5a64]">
                        Word of mouth still matters, but the first impression now happens on a
                        phone screen. Families, business owners, and individuals looking for
                        urgent legal guidance search online for advocates they can verify and
                        contact immediately.
                    </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {ONLINE_INSIGHTS.map((item) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-[#e2dcd0] bg-white p-6 shadow-sm"
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0f766e]/10 text-[#0f766e]">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h3 className="mt-4 text-base font-bold text-[#142129]">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-[#526069]">
                                    {item.text}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* How It Works */}
            <section className="border-y border-[#e2dcd0] bg-white">
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-[#0f766e]">
                            Simple Onboarding
                        </p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142129] sm:text-3xl">
                            How to Join the APL Directory
                        </h2>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                        {STEPS.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.step}
                                    className="relative rounded-2xl border border-[#e2dcd0] bg-[#faf8f3] p-6"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-extrabold tracking-widest text-[#b47b00]">
                                            STEP {item.step}
                                        </span>
                                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#142129] text-[#f7f4ed]">
                                            <Icon className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <h3 className="mt-4 text-base font-bold text-[#142129]">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2 text-sm leading-6 text-[#526069]">
                                        {item.text}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
            {/* Risk-Free Free Start Banner */}
            <div className="mx-auto mt-6 max-w-4xl rounded-2xl border border-[#0f766e]/35 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-1.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-[#0f766e]/10 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0f766e]">
                            <Gift className="h-3.5 w-3.5" />
                            <span>No Upfront Purchase Required</span>
                        </div>
                        <h3 className="text-lg font-bold text-[#142129]">
                            Start Free with 100 Bonus Points — Upgrade Only If You See Value
                        </h3>
                        <p className="text-xs leading-relaxed text-[#4a5a64] sm:text-sm">
                            You do <span className="font-semibold text-[#142129]">not</span> need to
                            buy a Basic, Silver, or Gold plan first. Sign up, complete your profile,
                            download the APL app, and use your{" "}
                            <span className="font-bold text-[#b47b00]">100 bonus points</span> to
                            reveal real client leads. If the leads fit your practice, upgrade to a
                            plan anytime inside the app.
                        </p>
                    </div>

                    <Link
                        to="/signup"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0b5d57]"
                    >
                        <span>Claim 100 Bonus Points</span>
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

                {/* 4-Step Bonus-to-Upgrade Flow */}
                <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#ece7dc] pt-4 sm:grid-cols-4">
                    {[
                        { step: "1. Sign Up", desc: "Create your advocate account" },
                        { step: "2. Complete Profile", desc: "Verify CNIC & Bar License" },
                        { step: "3. Reveal Leads", desc: "Use 100 bonus pts in the app" },
                        { step: "4. Upgrade Later", desc: "Pick a plan only if worth it" },
                    ].map((item) => (
                        <div
                            key={item.step}
                            className="rounded-xl border border-[#e2dcd0] bg-[#faf8f3] px-3 py-2.5"
                        >
                            <p className="text-xs font-extrabold text-[#142129]">{item.step}</p>
                            <p className="mt-0.5 text-[11px] text-[#526069]">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
            {/* 3 Membership Plans */}
            <section
                id="plans"
                className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8"
            >
                <div className="mx-auto max-w-2xl text-center">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-[#b47b00]">
                        Directory Membership
                    </p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142129] sm:text-3xl">
                        Choose the Plan That Fits Your Practice
                    </h2>

                    <p className="mt-2.5 text-sm leading-7 text-[#4a5a64]">
                        Start with a verified listing or upgrade for priority placement and
                        faster client reach across cities and practice areas.
                    </p>

                </div>

                <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {PLANS.map((plan) => (
                        <div
                            key={plan.name}
                            className={`flex flex-col rounded-2xl border p-7 shadow-sm transition ${plan.highlighted
                                ? "border-[#b47b00] bg-white ring-2 ring-[#b47b00]/20"
                                : "border-[#e2dcd0] bg-white"
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <span
                                    className={`inline-block rounded-md px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${plan.badgeStyle}`}
                                >
                                    {plan.badge} PLAN
                                </span>
                                {plan.highlighted && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#b47b00]">
                                        <Award className="h-3.5 w-3.5" />
                                        Recommended
                                    </span>
                                )}
                            </div>

                            <h3 className="mt-4 text-xl font-bold text-[#142129]">
                                {plan.name}
                            </h3>
                            <p className="mt-1.5 text-xs leading-5 text-[#526069]">
                                {plan.tagline}
                            </p>

                            <div className="mt-5 flex items-baseline gap-1 border-y border-[#ece7dc] py-4">
                                <span className="text-2xl font-extrabold text-[#142129]">
                                    {plan.price}
                                </span>
                                <span className="text-xs font-medium text-[#526069]">
                                    {plan.period}
                                </span>
                            </div>

                            <ul className="mt-5 flex-1 space-y-3">
                                {plan.features.map((feature) => (
                                    <li
                                        key={feature}
                                        className="flex items-start gap-2.5 text-sm text-[#4a5a64]"
                                    >
                                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0f766e]" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Link
                                to="/signup"
                                className={`mt-7 inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-bold transition ${plan.highlighted
                                    ? "bg-[#142129] text-white hover:bg-[#0f766e]"
                                    : "bg-[#0f766e] text-white hover:bg-[#0b5d57]"
                                    }`}
                            >
                                {plan.ctaLabel}
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            {/* FAQ Section */}
            <section className="border-t border-[#e2dcd0] bg-white">
                <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
                    <div className="text-center">
                        <p className="text-[11px] font-bold uppercase tracking-widest text-[#0f766e]">
                            Frequently Asked Questions
                        </p>
                        <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#142129] sm:text-3xl">
                            Everything You Need to Know
                        </h2>
                    </div>

                    <div className="mt-10 divide-y divide-[#ece7dc] rounded-2xl border border-[#e2dcd0] bg-[#faf8f3]">
                        {FAQS.map((faq, idx) => {
                            const isOpen = openFaq === idx;
                            return (
                                <div key={faq.q}>
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition hover:bg-white/60 cursor-pointer"
                                    >
                                        <span className="text-sm font-bold text-[#142129] sm:text-base">
                                            {faq.q}
                                        </span>
                                        <ChevronDown
                                            className={`h-5 w-5 shrink-0 text-[#0f766e] transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                                }`}
                                        />
                                    </button>
                                    {isOpen && (
                                        <div className="px-6 pb-5 text-sm leading-7 text-[#4a5a64]">
                                            {faq.a}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="rounded-2xl border-b-4 border-[#b47b00] bg-[#142129] px-6 py-10 text-center text-[#f7f4ed] sm:px-10">
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Ready to List Your Verified Profile?
                    </h2>
                    <p className="mx-auto mt-2.5 max-w-xl text-sm leading-relaxed text-[#cbd5db]">
                        Complete your onboarding in minutes. Your profile goes live right after
                        approval so clients can find and contact you directly.
                    </p>
                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            to="/signup"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f766e] px-7 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b5d57]"
                        >
                            <span>Join as an Advocate</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                            to="/contact"
                            className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-7 py-3 text-sm font-bold text-[#f7f4ed] transition hover:bg-white/10"
                        >
                            Contact Support
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}