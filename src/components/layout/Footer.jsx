import { Link } from "react-router-dom";
import { Download } from "lucide-react";
import Brand from "../brand/Brand";

const ANDROID_APP_URL = import.meta.env.VITE_ANDROID_APP_URL;

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl items-start gap-10 px-5 py-14 md:grid-cols-[1.35fr_0.95fr_1fr_auto] lg:px-8">
        <div>
          <Brand light />
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
            A professional directory designed to help people connect with legal professionals across Pakistan.
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold">Explore</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
            <Link
              to="/"
              onClick={() => {
                window.scrollTo({
                  top: 0,
                  behavior: "smooth",
                });
              }}
              className="hover:text-white"
            >
              Find a lawyer
            </Link>
            <Link to="/lawyers-directory" className="hover:text-white">Lawyers directory</Link>
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold">For professionals</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
            <Link to="/lawyer-login" className="hover:text-white">Lawyer login</Link>
            <Link to="/for-lawyers" className="hover:text-white">For lawyers</Link>
            <Link to="/signup" className="hover:text-white">Join the directory</Link>
            <Link to="/contact" className="hover:text-white">Contact us</Link>
          </div>
        </div>

        {/* {ANDROID_APP_URL && (
          <div className="md:justify-self-end">
            <a
              href={ANDROID_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex shrink-0 items-center gap-3.5 rounded-2xl border border-[#b47b00]/40 bg-[#101c23] px-4 py-3 text-left shadow-sm transition hover:border-[#0f766e] hover:bg-[#162731]"
            >
              <img
                src="/apl-w.jpeg"
                alt="APL golden monogram logo"
                className="h-11 w-11 shrink-0 rounded-xl border border-[#b47b00]/45 object-cover"
              />

              <div className="leading-tight">
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#e2b44f]">
                  Android APK · Free
                </span>
                <span className="mt-0.5 block text-sm font-bold text-[#f7f4ed]">
                  Get the APL Advocate App
                </span>
                <span className="block text-[11px] text-[#b7c4cc]">
                  Instant leads &amp; 100 bonus points inside
                </span>
              </div>

              <Download
                size={18}
                className="ml-1 shrink-0 text-[#cbd5db] transition group-hover:translate-y-0.5 group-hover:text-[#7ee2d8]"
              />
            </a>
          </div>
        )} */}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>© {new Date().getFullYear()} All Pakistan Lawyers. All rights reserved.</span>
          <span>Independent legal directory · Not a law firm</span>
        </div>
      </div>
    </footer>
  );
}