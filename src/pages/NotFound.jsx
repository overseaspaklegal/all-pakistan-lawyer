import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-32 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-teal">404</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold text-ink">Page not found</h1>
      <p className="mt-3 text-slate-500">The page you're looking for hasn't been added yet.</p>
      <Link to="/" className="mt-7 inline-flex rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white">Back to home</Link>
    </div>
  );
}