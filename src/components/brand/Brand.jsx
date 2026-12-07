import { Link } from "react-router-dom";

export default function Brand({ light = false }) {
  const goToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};
  return (
    <Link to="/" onClick={goToTop} className="inline-flex items-center gap-3" aria-label="All Pakistan Lawyers home">
      <span className={`grid h-12 w-12 place-items-center rounded-xl border ${light ? "border-white/25 bg-white/10" : "border-teal/20 bg-teal/10"}`}>
        <span className={`font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink"}`}>APL</span>
      </span>
      <span className="leading-tight">
        <span className={`block font-display text-sm font-extrabold tracking-[0.12em] ${light ? "text-white" : "text-ink"}`}>ALL PAKISTAN</span>
        <span className={`block text-[11px] font-bold tracking-[0.28em] ${light ? "text-white/75" : "text-slate-500"}`}>LAWYERS</span>
      </span>
    </Link>
  );
}