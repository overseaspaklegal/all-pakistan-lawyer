
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Scale,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import {
  signInLawyer,
  clearAuthError,
} from "../features/auth/authSlice";
import { secureInputValue } from "../utils/inputSecurity";
// Convert technical errors into user-friendly messages
const getFriendlyError = (error) => {
  const message = String(error || "").toLowerCase();

  if (
    message.includes("invalid login credentials") ||
    message.includes("invalid_credentials")
  ) {
    return "Incorrect email address or password. Please try again.";
  }

  if (
    message.includes("too many requests") ||
    message.includes("rate limit")
  ) {
    return "Too many login attempts. Please wait a while and try again.";
  }

  if (
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("fetch")
  ) {
    return "Unable to connect. Please check your internet connection and try again.";
  }

  if (
    message.includes("500") ||
    message.includes("502") ||
    message.includes("503") ||
    message.includes("504") ||
    message.includes("internal server") ||
    message.includes("database")
  ) {
    return "Our service is temporarily unavailable. Please try again later.";
  }

  return "Unable to sign in right now. Please try again later.";
};

const SignInPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [validationError, setValidationError] = useState("");
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    console.log("SIGN IN SUBMITTED");
    e.preventDefault();

    if (loading) return;

    setValidationError("");
    dispatch(clearAuthError());

    const cleanEmail = email.trim();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    // Password validation
    if (!password.trim()) {
      setValidationError("Password is required.");
      return;
    }

    if (password.length < 6) {
      setValidationError("Password must be at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setValidationError("Password cannot exceed 72 characters.");
      return;
    }

    const result = await dispatch(
      signInLawyer({
        email: cleanEmail,
        password,
      })
    );
    if (signInLawyer.fulfilled.match(result)) {
      if (result.payload.hasLawyerProfile) {
        navigate("/", { replace: true });
      } else {
        navigate("/lawyer/onboarding", { replace: true });
      }
    }
  };


  return (
    <div className="min-h-screen bg-paper flex items-center justify-center px-4 py-12 font-sans">
      <div className="w-full max-w-md bg-white border border-ink/10 rounded-2xl p-8 shadow-soft">

        {/* Top Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-teal/10 text-teal mb-3">
            <Scale size={24} />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Advocate Sign In
          </h1>

          <p className="text-sm text-ink/70 mt-1.5">
            Access your profile and manage your directory listing
          </p>
        </div>

        {/* Friendly Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs sm:text-sm"
          >
            {getFriendlyError(error)}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          aria-busy={loading}
        >
          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink/75 mb-1.5">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45"
              />

              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(secureInputValue("email", e.target.value))}
                placeholder="advocate@example.com"
                disabled={loading}
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal disabled:opacity-60"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink/75 mb-1.5">
              Password
            </label>

            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45"
              />

              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(secureInputValue("password", e.target.value))}
                placeholder="Enter your password"
                disabled={loading}
                className="w-full pl-10 pr-10 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={loading}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink disabled:opacity-50"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={16} />
                ) : (
                  <Eye size={16} />
                )}
              </button>
            </div>
          </div>
          {/* Forgot Password */}
          <div className="flex justify-end -mt-1">
            <Link
              to="/password-reset"
              className="text-sm font-bold text-teal hover:text-ink transition-colors"
            >
              Forgot Password?
            </Link>
          </div>
          {/* Sign In Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-teal hover:bg-ink text-white text-sm font-bold tracking-wide transition-colors duration-150 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Footer Switch */}
        <p className="mt-6 text-center text-sm text-ink/75">
          New to the directory?{" "}
          <Link
            to="/signup"
            className="font-bold text-teal hover:text-ink underline"
          >
            Register as a Lawyer
          </Link>
        </p>

      </div>
    </div>
  );
};

export default SignInPage;
