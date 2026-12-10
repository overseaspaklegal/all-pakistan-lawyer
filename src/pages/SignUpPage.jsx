import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Scale, Mail, Lock, User, Phone, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { signUpLawyer, clearAuthError } from '../features/auth/authSlice';

const SignUpPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error, needsEmailConfirmation } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    whatsappNumber: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

 const handleSubmit = async (e) => {
  e.preventDefault();
  const result = await dispatch(signUpLawyer(form));
  if (signUpLawyer.fulfilled.match(result)) {
    navigate('/lawyer/onboarding');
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

        {/* Post-Signup Email Confirmation Notice */}
        {needsEmailConfirmation ? (
          <div className="bg-paper border border-teal/30 rounded-xl p-6 text-center space-y-3">
            <CheckCircle2 className="mx-auto text-teal" size={36} />
            <h2 className="font-display text-xl font-bold text-ink">
              Verify Your Email
            </h2>
            <p className="text-sm text-ink/80 leading-relaxed">
              We sent a confirmation link to{' '}
              <span className="font-bold text-ink">{form.email}</span>. Click the link
              in your inbox to activate your account and complete your lawyer profile.
            </p>
            <div className="pt-2">
              <Link
                to="/signin"
                className="inline-block text-sm font-bold text-teal hover:text-ink underline"
              >
                Proceed to Sign In →
              </Link>
            </div>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs sm:text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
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
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Advocate Muhammad Hanzala"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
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
                    value={form.email}
                    onChange={handleChange}
                    placeholder="advocate@example.com"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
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
                    value={form.whatsappNumber}
                    onChange={handleChange}
                    placeholder="+923001234567"
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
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
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={6}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 text-sm text-ink bg-paper/60 border border-ink/15 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal focus:border-teal"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-teal hover:bg-ink text-white text-sm font-bold tracking-wide transition-colors duration-150 shadow-sm disabled:opacity-60 cursor-pointer mt-2"
              >
                {loading ? 'Creating Account...' : 'Create Account & Continue'}
              </button>
            </form>
          </>
        )}

        {/* Footer Switch */}
        <p className="mt-6 text-center text-sm text-ink/75">
          Already registered?{' '}
          <Link to="/lawyer-login" className="font-bold text-teal hover:text-ink underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignUpPage;