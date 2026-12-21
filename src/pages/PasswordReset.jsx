
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function PasswordReset() {
  const navigate = useNavigate();

  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [email, setEmail] = useState("");
const [emailLoading, setEmailLoading] = useState(false);
const [emailSent, setEmailSent] = useState(false);

 useEffect(() => {
  let active = true;
  let recoveryVerified = false;

  const verifyRecovery = async () => {
    try {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");

      if (code) {
        const { data, error } =
          await supabase.auth.exchangeCodeForSession(code);

        if (error) throw error;

        if (active && data.session) {
          recoveryVerified = true;
          setVerified(true);
          setError("");
          setChecking(false);
        }

        return;
      }

      // Check existing recovery session
      const { data, error } = await supabase.auth.getSession();

      if (error) throw error;

      if (active && data.session) {
  setError("");
} else if (active) {
  setError("");
}
    } catch (err) {
      if (active) {
        setError(
          err.message || "Invalid or expired password reset link."
        );
      }
    } finally {
      if (active && !recoveryVerified) {
        setChecking(false);
      }
    }
  };

  const { data: listener } = supabase.auth.onAuthStateChange(
    (event, session) => {
      if (event === "PASSWORD_RECOVERY" && session && active) {
        recoveryVerified = true;
        setVerified(true);
        setChecking(false);
        setError("");
      }
    }
  );

  verifyRecovery();

  return () => {
    active = false;
    listener.subscription.unsubscribe();
  };
}, []);

const handleSendReset = async (e) => {
  e.preventDefault();
  setError("");
  setEmailSent(false);

  try {
    setEmailLoading(true);

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/password-reset`,
      }
    );

    if (error) throw error;

    setEmailSent(true);
  } catch (err) {
    setError(err.message || "Unable to send reset email.");
  } finally {
    setEmailLoading(false);
  }
};
  const handleReset = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password.length > 72) {
      setError("Password cannot exceed 72 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccess(true);
      setPassword("");
      setConfirmPassword("");

      await supabase.auth.signOut();
    } catch (err) {
      setError(err.message || "Unable to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f2eb] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white border border-[#e5e2dc] rounded-2xl p-8 shadow-sm">

        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-xl bg-[#0f766e]/10 flex items-center justify-center text-3xl text-[#0f766e]">
            ⚖
          </div>

          <h1 className="text-2xl font-bold text-[#172b42] mt-4">
            Reset Password
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            All Pakistan Lawyers
          </p>
        </div>

        {checking ? (
          <p className="text-center text-slate-500">
            Verifying your reset link...
          </p>
        ) : success ? (
          <div className="text-center">
            <div className="text-green-600 font-semibold mb-3">
              Password updated successfully!
            </div>

            <p className="text-sm text-slate-600 mb-6">
              Your password has been changed. You can now return to the
              All Pakistan Lawyers app and sign in with your new password.
            </p>

            <button
              onClick={() => navigate("/lawyer-login")}
              className="w-full bg-[#0f766e] text-white py-3 rounded-xl font-semibold cursor-pointer"
            >
              Go to Login
            </button>
          </div>
        ) : verified ? (
          <form onSubmit={handleReset} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-2">
                New Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-[#0f766e]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-2">
                Confirm Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-[#0f766e]"
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show passwords
            </label>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0f766e] hover:bg-[#0b625b] text-white py-3 rounded-xl font-semibold disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        ) : (
          <div>
  <form onSubmit={handleSendReset} className="space-y-5">

    <div>
      <label className="block text-sm font-semibold text-slate-600 mb-2">
        Email Address
      </label>

      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your registered email"
        required
        className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:border-[#0f766e]"
      />
    </div>

    {error && (
      <div className="bg-red-50 border border-red-200 text-red-600 text-sm p-3 rounded-lg">
        {error}
      </div>
    )}

    {emailSent && (
      <div className="bg-green-50 border border-green-200 text-green-700 text-sm p-3 rounded-lg">
        Please check your email. Password reset link has been sent.
      </div>
    )}

    <button
      type="submit"
      disabled={emailLoading}
      className="w-full bg-[#0f766e] hover:bg-[#0b625b] text-white py-3 rounded-xl font-semibold disabled:opacity-60 cursor-pointer"
    >
      {emailLoading ? "Sending..." : "Send Reset Link"}
    </button>

    <button
      type="button"
      onClick={() => navigate("/lawyer-login")}
      className="w-full text-[#0f766e] font-semibold cursor-pointer"
    >
      Return to Login
    </button>

  </form>
</div>
        )}

        <p className="text-center text-xs text-slate-400 mt-8">
          All Pakistan Lawyers
        </p>
      </div>
    </div>
  );
}
