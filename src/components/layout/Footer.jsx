import { Link } from "react-router-dom";
import Brand from "../brand/Brand";

export default function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Brand light />
          <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
            A professional directory designed to help people connect with legal professionals across Pakistan.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold">Explore</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
            <Link to="/find-lawyer" className="hover:text-white">Find a lawyer</Link>
            <Link to="/lawyers-directory" className="hover:text-white">Lawyers directory</Link>
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          </div>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold">For professionals</h3>
          <div className="mt-4 flex flex-col gap-3 text-sm text-slate-300">
          <Link to="/lawyer-login" className="hover:text-white">Lawyer login</Link>
            <Link to="/for-lawyers" className="hover:text-white">For lawyers</Link>
            <Link to="/for-lawyers" className="hover:text-white">Join the directory</Link>
            <Link  to="/contact" className="hover:text-white">Contact us</Link>
          </div>
        </div>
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