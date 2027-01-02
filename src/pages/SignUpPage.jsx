
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { secureInputValue } from "../utils/inputSecurity";
import {
  Scale,
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  LoaderCircle,
} from "lucide-react";

import {
  signUpLawyer,
  clearAuthError,
} from "../features/auth/authSlice";

const getFriendlyError = (error) => {
  const message = String(error || "").toLowerCase();

  if (
    message.includes("already registered") ||
    message.includes("user already exists")
  ) {
    return "This email is already registered. Please sign in instead.";
  }

  if (message.includes("password")) {
    return "Your password does not meet the security requirements.";
  }

  if (
    message.includes("too many requests") ||
    message.includes("rate limit")
  ) {
    return "Too many attempts. Please wait a while and try again.";
  }

  if (
    message.includes("failed to fetch") ||
    message.includes("network") ||
    message.includes("fetch")
  ) {
    return "Unable to connect. Please check your internet connection.";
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

  return "Unable to create your account right now. Please try again later.";
};

const SignUpPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    whatsappNumber: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleChange = (e) => {
  const { name, value } = e.target;
  const secureValue = secureInputValue(name, value);

  setForm((prev) => ({
    ...prev,
    [name]: secureValue,
  }));

  setValidationError("");
  dispatch(clearAuthError());
};

  const validateForm = () => {
    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const whatsapp = form.whatsappNumber.replace(/[\s()-]/g, "");
    const password = form.password;

    // Full Name
    if (!fullName) {
      return "Full name is required.";
    }

    if (fullName.length < 3 || fullName.length > 100) {
      return "Full name must be between 3 and 100 characters.";
    }

    if (!/^[\p{L}\p{M}\s.'-]+$/u.test(fullName)) {
      return "Please enter a valid name.";
    }

    // Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return "Please enter a valid email address.";
    }

    if (email.length > 254) {
      return "Email address is too long.";
    }

    // WhatsApp Number
    const phoneRegex = /^\+?[1-9]\d{9,14}$/;

    if (!phoneRegex.test(whatsapp)) {
      return "Please enter a valid WhatsApp number with country code, e.g. +923001234567.";
    }

    // Password
    if (password.length < 8) {
      return "Password must contain at least 8 characters.";
    }

    if (password.length > 72) {
      return "Password cannot exceed 72 characters.";
    }

    if (/\s/.test(password)) {
      return "Password cannot contain spaces.";
    }

    if (!/[a-zA-Z]/.test(password)) {
      return "Password must contain at least one letter.";
    }

    if (!/[0-9]/.test(password)) {
      return "Password must contain at least one number.";
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setValidationError("");
    dispatch(clearAuthError());

    const validation = validateForm();

    if (validation) {
      setValidationError(validation);
      return;
    }

    const result = await dispatch(
      signUpLawyer({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        whatsappNumber: form.whatsappNumber.replace(/[\s()-]/g, ""),
      })
    );

    if (signUpLawyer.fulfilled.match(result)) {
      if (result.payload.session) {
        navigate("/lawyer/onboarding", { replace: true });
      } else {
        setValidationError(
          "Your account was created, but an active login session was not returned. Please sign in."
        );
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
            Advocate Registration
          </h1>

          <p className="text-sm text-ink/70 mt-1.5">
            Create your account to list your practice in the directory
          </p>
        </div>

        {/* Validation Error */}
        {validationError && (
          <div
            role="alert"
            className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs sm:text-sm"
          >
            {validationError}
          </div>
        )}

        {/* Server Error */}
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
          noValidate
        >

          {/* Full Name */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink/75 mb-1.5">
              Full Name (with Title)
            </label>

            <div className="relative">
              <User
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45"
              />

              <input
                type="text"
                name="fullName"
                required
                minLength={3}
                maxLength={100}
                autoComplete="name"
                value={form.fullName}
                onChange={handleChange}
                disabled={loading}
                placeholder="e.g. Advocate Muhammad Hanzala"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal disabled:opacity-60"
              />
            </div>
          </div>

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
                name="email"
                required
                maxLength={254}
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                disabled={loading}
                placeholder="advocate@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal disabled:opacity-60"
              />
            </div>
          </div>

          {/* WhatsApp Number */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-ink/75 mb-1.5">
              WhatsApp Number
            </label>

            <div className="relative">
              <Phone
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/45"
              />

              <input
                type="tel"
                name="whatsappNumber"
                required
                autoComplete="tel"
                value={form.whatsappNumber}
                onChange={handleChange}
                disabled={loading}
                placeholder="+923001234567"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal disabled:opacity-60"
              />
            </div>

            <p className="text-xs text-ink/50 mt-1">
              Include your country code, e.g. +92 for Pakistan.
            </p>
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
                name="password"
                required
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                disabled={loading}
                placeholder="Minimum 8 characters"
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

            <p className="text-xs text-ink/50 mt-1">
              Use at least 8 characters, including letters and numbers.
            </p>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-teal hover:bg-ink text-white text-sm font-bold tracking-wide transition-colors duration-150 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Creating Account...
              </>
            ) : (
              "Create Account & Continue"
            )}
          </button>
        </form>

        {/* Footer Switch */}
        <p className="mt-6 text-center text-sm text-ink/75">
          Already registered?{" "}
          <Link
            to="/lawyer-login"
            className="font-bold text-teal hover:text-ink underline"
          >
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
};

export default SignUpPage;
