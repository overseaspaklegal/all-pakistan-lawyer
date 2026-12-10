import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Scale, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { signInLawyer, clearAuthError } from '../features/auth/authSlice';

const SignInPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const result = await dispatch(signInLawyer({ email, password }));

    if (signInLawyer.fulfilled.match(result)) {
      if (result.payload.hasLawyerProfile) {
        navigate('/lawyer/dashboard'); // Already has a profile
      } else {
        navigate('/lawyer/onboarding'); // Needs to complete directory profile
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

        {error && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs sm:text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="advocate@example.com"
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
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {/* Footer Switch */}
        <p className="mt-6 text-center text-sm text-ink/75">
          New to the directory?{' '}
          <Link to="/signup" className="font-bold text-teal hover:text-ink underline">
            Register as a Lawyer
          </Link>
        </p>
      </div>
    </div>
  );
};

export default SignInPage;