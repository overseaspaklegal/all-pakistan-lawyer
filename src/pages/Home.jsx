import { ArrowRight, BadgeCheck, Building2, FileText, Landmark, ShieldCheck, Users, BriefcaseBusiness, HeartHandshake, House, Gavel } from "lucide-react";
import HeroSearch from "../components/home/HeroSearch";
import SectionHeading from "../components/home/SectionHeading";
import { Link } from "react-router-dom";

const practices = [
  { name: "Family Law", detail: "Marriage, divorce, custody and family matters", icon: HeartHandshake },
  { name: "Property Law", detail: "Ownership, possession and property disputes", icon: House },
  { name: "Criminal Law", detail: "Criminal defence and court representation", icon: Gavel },
  { name: "Civil Law", detail: "Civil disputes, claims and legal remedies", icon: Landmark },
  { name: "Corporate Law", detail: "Business, company and commercial matters", icon: Building2 },
  { name: "Employment Law", detail: "Workplace rights and employment disputes", icon: BriefcaseBusiness }
];

const steps = [
  { number: "01", title: "Tell us what you need", text: "Choose a legal practice area and the city relevant to your matter." },
  { number: "02", title: "Explore legal professionals", text: "Review lawyer profiles and the information they make available." },
  { number: "03", title: "Make an informed connection", text: "Contact a suitable lawyer to discuss your matter and next steps." }
];

export default function Home() {
  return (
    <>

      <section className="relative isolate overflow-hidden bg-paper">
            <div id="find-a-lawyer"><HeroSearch /></div>
        <div className="absolute -right-24 -top-28 -z-10 h-[32rem] w-[32rem] rounded-full bg-teal/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-24 -z-10 h-[28rem] w-[28rem] rounded-full bg-gold/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-10 pt-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pb-10 lg:pt-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal/15 bg-white/80 px-4 py-2 text-xs font-bold text-teal shadow-sm">
              <span className="h-2 w-2 rounded-full bg-teal" /> A nationwide legal directory
            </div>
            <h1 className="mt-7 max-w-3xl font-display text-4xl font-extrabold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[3.65rem]">
              The right legal connection can make <span className="text-teal">all the difference.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Discover legal professionals across Pakistan by location and area of practice. Start with the information you need to make a confident next step.
            </p>
            {/* <div id="find-a-lawyer"><HeroSearch /></div> */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-teal" /> Clear lawyer profiles</span>
              <span className="inline-flex items-center gap-2"><MapPinIcon /> Nationwide discovery</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-4 rounded-[2rem] border border-teal/10" />
            <div className="relative overflow-hidden rounded-[1.7rem] bg-ink p-7 text-white shadow-soft sm:p-10">
              <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
              <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/10" />
              <div className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-gold"><Landmark size={29} /></div>
                <p className="mt-10 text-xs font-bold uppercase tracking-[0.22em] text-gold">Legal access, made clearer</p>
                <h2 className="mt-3 max-w-sm font-display text-3xl font-bold leading-tight">A better starting point for finding legal support.</h2>
                <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">Explore by practice area, narrow your search by city, and connect directly with legal professionals.</p>
                <div className="mt-10 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4"><Users className="text-gold" size={21} /><p className="mt-3 text-sm font-bold">Lawyer discovery</p><p className="mt-1 text-xs text-slate-400">Search by location</p></div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-4"><BadgeCheck className="text-gold" size={21} /><p className="mt-3 text-sm font-bold">Useful profiles</p><p className="mt-1 text-xs text-slate-400">Compare information</p></div>
                </div>
              </div>
            </div>
            {/* <div className="absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-xl bg-white p-4 shadow-soft sm:flex">
              <div className="rounded-lg bg-teal/10 p-2 text-teal"><FileText size={20} /></div>
              <div><p className="text-xs font-bold text-ink">Start with your legal need</p><p className="mt-1 text-[11px] text-slate-500">Find a relevant practice area</p></div>
            </div> */}
          </div>
        </div>
      </section>

      <section id="practice-areas" className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
        <SectionHeading eyebrow="Explore legal services" title="Find support by practice area" description="Start with the type of legal matter you need help with. You can narrow your search by city and explore relevant lawyer profiles." />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {practices.map(({ name, detail, icon: Icon }) => (
            <a key={name} href="#find-a-lawyer" className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-teal/30 hover:shadow-soft">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal/10 text-teal transition group-hover:bg-teal group-hover:text-white"><Icon size={23} /></div>
              <h3 className="mt-5 font-display text-lg font-bold text-ink">{name}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{detail}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal">Explore <ArrowRight size={15} /></span>
            </a>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-paper py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <SectionHeading centered eyebrow="A simple starting point" title="How APL works" description="A straightforward way to begin exploring legal professionals and understand your options." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="rounded-2xl border border-slate-200/80 bg-white p-7">
                <span className="font-display text-4xl font-extrabold text-gold">{step.number}</span>
                <h3 className="mt-5 font-display text-xl font-bold text-ink">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="directory-preview" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="rounded-3xl bg-[#EAF2F0] p-8 sm:p-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-teal">For the legal community</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Are you a lawyer in Pakistan?</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">Build your professional presence and help people discover your legal practice. Lawyer registration and profile management can be developed as a dedicated part of APL.</p>
          </div>
          <Link id="for-lawyers" to="/signup" className="mt-8 inline-flex shrink-0 items-center gap-2 rounded-lg bg-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-teal lg:mt-0">Register your interest <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}

function MapPinIcon() {
  return <span aria-hidden="true" className="inline-block h-3.5 w-3.5 rounded-full border-2 border-teal" />;
}
