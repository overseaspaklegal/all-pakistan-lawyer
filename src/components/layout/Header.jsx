import { Menu, X, ArrowUpRight } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleMobileMenu, setMobileMenuOpen } from "../../features/ui/uiSlice";
import Brand from "../brand/Brand";

const links = [
  { label: "Home", href: "/" },
  { label: "Lawyers directory", href: "/lawyers-directory" },
  { label: "Find a Lawyer", href: "/find-lawyer" },
  { label: "For Lawyers", href: "/for-lawyers" },
  { label: "Contact us", href: "/contact" }
];

export default function Header() {
  const dispatch = useDispatch();
  const mobileMenuOpen = useSelector((state) => state.ui.mobileMenuOpen);

  const closeMenu = () => dispatch(setMobileMenuOpen(false));

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
        <Brand />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
  {links.map((link) => (
    <Link
      key={link.label}
      to={link.href}
      onClick={() => {
        if (link.href === "/") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
      className="text-sm font-semibold text-slate-600 transition hover:text-teal"
    >
      {link.label}
    </Link>
  ))}
</nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/lawyer-login" className="px-3 py-2 text-sm font-bold text-ink hover:text-teal">Lawyer login</Link>
          {/* <a href="#find-a-lawyer" className="inline-flex items-center gap-2 rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-teal">
            Find legal help <ArrowUpRight size={16} />
          </a> */}
        </div>
        <button className="rounded-lg p-2 text-ink hover:bg-slate-100 lg:hidden" onClick={() => dispatch(toggleMobileMenu())} aria-label="Toggle navigation">
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>
      {mobileMenuOpen && (
        <nav className="border-t border-slate-100 bg-white px-5 py-4 lg:hidden" aria-label="Mobile navigation">
          <div className="flex flex-col gap-4">
            {links.map((link) => <a key={link.label} href={link.href} onClick={closeMenu} className="text-sm font-semibold text-slate-700">{link.label}</a>)}
            <Link to="/lawyer-login" onClick={closeMenu} className="text-sm font-bold text-teal">Lawyer login</Link>
          </div>
        </nav>
      )}
    </header>
  );
}