
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  toggleMobileMenu,
  setMobileMenuOpen,
} from "../../features/ui/uiSlice";
import {
  signOutUser,
} from "../../features/auth/authSlice";
import { supabase } from "../../lib/supabaseClient";
import Brand from "../brand/Brand";

const links = [
  { label: "Home", href: "/" },
  { label: "Lawyers directory", href: "/lawyers-directory" },
  // { label: "Find a Lawyer", href: "/find-lawyer" },  
  { label: "For Lawyers", href: "/for-lawyers" },
  { label: "Contact us", href: "/contact" },
];

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [id, setId] = useState()
  const mobileMenuOpen = useSelector(
    (state) => state.ui.mobileMenuOpen
  );

  const {
    user,
    hasLawyerProfile,
    initializing,
  } = useSelector((state) => state.auth);

  const [lawyerName, setLawyerName] = useState("");

  const closeMenu = () => {
    dispatch(setMobileMenuOpen(false));
  };

  // Generate initials from email
  const getInitials = (email) => {
    if (!email) return "U";

    const username = email.split("@")[0];

    const parts = username
      .split(/[._\-\s]+/)
      .filter(Boolean);

    if (parts.length >= 2) {
      return (
        parts[0][0] + parts[1][0]
      ).toUpperCase();
    }

    return username.slice(0, 2).toUpperCase();
  };

  // Fetch actual lawyer name from database
  useEffect(() => {
    let active = true;

    const fetchLawyerName = async () => {
      setLawyerName("");

      if (!user?.id || !hasLawyerProfile) return;

      const { data, error } = await supabase
        .from("lawyers")
        .select()
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error("Error fetching lawyer name:", error.message);
        return;
      }

      setLawyerName(data?.name || "");
      setId(data?.id)
    };

    fetchLawyerName();

    return () => {
      active = false;
    };
  }, [user?.id, hasLawyerProfile]);

  // Logout
  const handleLogout = async () => {
    try {
      await dispatch(signOutUser()).unwrap();

      closeMenu();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Authentication label
  const authLabel = hasLawyerProfile && lawyerName
    ? lawyerName
    : getInitials(user?.email);

 
const [profileMenuOpen, setProfileMenuOpen] = useState(false);





const initials = (authLabel || "L")
  .split(" ")
  .map((word) => word[0])
  .join("")
  .slice(0, 2)
  .toUpperCase();

const authContent = (
  <div className="relative shrink-0">
    {/* Responsive Profile Trigger: Compact on mobile, full pill on desktop */}
    <button
      type="button"
      onClick={() => setProfileMenuOpen((prev) => !prev)}
      aria-expanded={profileMenuOpen}
      className="group flex max-w-full items-center gap-2 rounded-full border border-[#142129]/15 bg-[#f7f4ed] py-1 pl-1 pr-2.5 text-left transition-all duration-200 hover:border-[#0f766e]/50 hover:bg-white hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0f766e]/25 sm:gap-2.5 sm:py-1.5 sm:pl-1.5 sm:pr-3.5"
    >
      {/* Initials Avatar */}
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#142129] text-[11px] font-bold tracking-wider text-[#f7f4ed] ring-1 ring-[#b47b00]/60 transition-transform duration-200 group-hover:scale-105 sm:h-8 sm:w-8 sm:text-xs">
        {initials}
      </span>

      {/* User Name */}
      <span className="max-w-[84px] truncate text-xs font-semibold text-[#142129] sm:max-w-[130px] sm:text-sm">
        {authLabel}
      </span>

      {/* Smooth Rotating Chevron */}
      <svg
        className={`h-3.5 w-3.5 shrink-0 text-[#142129]/60 transition-transform duration-200 sm:h-4 sm:w-4 ${
          profileMenuOpen ? "rotate-180 text-[#0f766e]" : ""
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2.2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    {/* Dropdown Menu: Compact & safe on mobile, spacious on desktop */}
    {profileMenuOpen && (
      <>
        <button
          type="button"
          aria-label="Close profile menu"
          className="fixed inset-0 z-40 cursor-default"
          onClick={() => setProfileMenuOpen(false)}
        />

        <div className="absolute right-auto top-full z-50 mt-2 w-52 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-[#142129]/10 bg-white shadow-[0_14px_34px_-10px_rgba(20,33,41,0.18)] sm:mt-2.5 sm:w-60 sm:max-w-none">
          {/* Subtle Account Header */}
          <div className="border-b border-[#142129]/10 bg-[#f7f4ed]/75 px-3.5 py-2.5 sm:px-4 sm:py-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#b47b00] sm:text-[11px]">
              Advocate Portal
            </p>
            <p className="mt-0.5 truncate text-xs font-bold text-[#142129] sm:text-sm">
              {authLabel}
            </p>
          </div>

          {/* Menu Actions */}
          <div className="p-1.5">
            <Link
              to={hasLawyerProfile ? `/lawyer/profile/${id}` : "/lawyer/onboarding"}
              onClick={() => {
                setProfileMenuOpen(false);
                closeMenu();
              }}
              className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#142129] transition-colors hover:bg-[#0f766e]/10 hover:text-[#0f766e] sm:gap-3 sm:px-3 sm:py-2.5 sm:text-sm"
            >
              <svg
                className="h-4 w-4 shrink-0 text-[#0f766e]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="truncate">
                {hasLawyerProfile ? "My Profile" : "Complete Profile"}
              </span>
            </Link>

            <div className="my-1 border-t border-[#142129]/8" />

            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 sm:gap-3 sm:px-3 sm:py-2.5 sm:text-sm"
            >
              <svg
                className="h-4 w-4 shrink-0 text-red-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </>
    )}
  </div>
);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">

        <Brand />

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-8 lg:flex"
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.label}
              to={link.href}
              onClick={() => {
                if (link.href === "/") {
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }
              }}
              className="text-sm font-semibold text-slate-600 transition hover:text-teal"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-3 lg:flex">
          {!initializing && (
            user ? (
              authContent
            ) : (
              <Link
                to="/lawyer-login"
                className="px-3 py-2 text-sm font-bold text-ink hover:text-teal"
              >
                Lawyer login
              </Link>
            )
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="rounded-lg p-2 text-ink hover:bg-slate-100 lg:hidden"
          onClick={() => dispatch(toggleMobileMenu())}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-slate-100 bg-white px-5 py-4 lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-4">

            {links.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => {
                  closeMenu();

                  if (link.href === "/") {
                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }
                }}
                className="text-sm font-semibold text-slate-700"
              >
                {link.label}
              </Link>
            ))}

            {!initializing && (
              user ? (
                <div className="flex items-center gap-3 border-t border-slate-100 pt-4">
                  {authContent}
                </div>
              ) : (
                <Link
                  to="/lawyer-login"
                  onClick={closeMenu}
                  className="text-sm font-bold text-teal"
                >
                  Lawyer login
                </Link>
              )
            )}

          </div>
        </nav>
      )}
    </header>
  );
}
