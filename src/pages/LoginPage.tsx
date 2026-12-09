import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { IdiaOneEventsLogo } from '../components/common/IdiaOneEventsLogo';
import { OcaiCrest3D } from '../components/common/OcaiCrest3D';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export const LoginPage: React.FC = () => {
  const { login, complete2faLogin, recover2faLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [temp2faToken, setTemp2faToken] = useState('');
  const [twoFaCode, setTwoFaCode] = useState('');
  const [recover2faMode, setRecover2faMode] = useState(false);
  const [recoveryMobile, setRecoveryMobile] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedDemoRole, setSelectedDemoRole] = useState<'user' | 'admin' | null>(null);

  const navigateAfterAuth = (role: string) => {
    if (fromPath && fromPath !== '/') {
      navigate(fromPath, { replace: true });
    } else if (role === 'admin') {
      navigate('/admin', { replace: true });
    } else {
      navigate('/dashboard', { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const outcome = await login(email.trim(), password);
      if (outcome.requires2FA) {
        setTemp2faToken(outcome.tempToken);
        return;
      }
      navigateAfterAuth(outcome.user.role);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!twoFaCode.trim()) {
      setError('Please enter your 6-digit authenticator or backup code.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedInUser = await complete2faLogin(temp2faToken, twoFaCode.trim());
      navigateAfterAuth(loggedInUser.role);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecover2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!recoveryMobile.trim()) {
      setError('Please enter your registered mobile number to disable and bypass 2FA.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedInUser = await recover2faLogin(temp2faToken, password, recoveryMobile.trim());
      navigateAfterAuth(loggedInUser.role);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoRole: 'user' | 'admin', demoEmail: string, demoPassword: string) => {
    setSelectedDemoRole(demoRole);
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <AmbientBackdrop className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Executive Showcase Panel */}
        <div className="lg:col-span-6 space-y-6 reveal-item">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://idiaone.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Visit IdiaOne™ Official Website"
              className="hover:opacity-90 transition-opacity"
            >
              <IdiaOneEventsLogo size="sm" variant="dark" />
            </a>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel-subtle border border-gold-400/35 text-xs font-semibold uppercase tracking-[0.22em] text-gold-200">
              <Award className="w-3.5 h-3.5 text-gold-400" />
              IdiaOne Events &bull; OCAI Awards 2026
            </div>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-slate-50">
            Executive <span className="text-gold-gradient">Portal Access</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-lg">
            Sign in to submit verified nominations, track real-time adjudication status,
            inspect personalized 3D engraved trophies, or manage Cycle 2026 categories.
          </p>

          <div className="max-w-lg">
            <OcaiCrest3D subtitle="HOLOGRAPHIC CREDENTIAL GATEWAY" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2 max-w-lg">
            {[
              {
                icon: Award,
                title: '2-Category Quota',
                desc: 'Submit nominations in up to 2 distinct award categories with instant IDs.',
              },
              {
                icon: ShieldCheck,
                title: 'Verified Credentials',
                desc: 'QR-backed passes, public verification seals, and Accepted certificates.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="glass-panel-subtle rounded-2xl p-4 space-y-1.5">
                  <Icon className="w-5 h-5 text-gold-300" />
                  <p className="text-sm font-bold text-slate-100">{item.title}</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Glassmorphic Login Form */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div className="w-full max-w-md glass-panel rounded-3xl p-7 sm:p-9 space-y-6 gold-border-glow">
            <div className="flex items-center gap-3.5 border-b border-white/10 pb-5">
              <div className="w-12 h-12 rounded-2xl bg-ocai-plum/80 border border-gold-400/40 flex items-center justify-center shrink-0">
                <KeyRound className="w-6 h-6 text-gold-300" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-slate-50">Sign In</h2>
                <p className="text-xs text-slate-400">
                  Enter your registered OCAI 2026 credentials
                </p>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            {temp2faToken ? (
              recover2faMode ? (
                <form onSubmit={handleRecover2fa} className="space-y-4">
                  <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-3.5 text-xs text-amber-100 leading-relaxed">
                    Lost your 6-digit authenticator code and backup codes? Confirm your{' '}
                    <strong>registered mobile number</strong> to verify ownership, turn off 2FA,
                    and sign in.
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Registered Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        autoFocus
                        required
                        value={recoveryMobile}
                        onChange={(e) => setRecoveryMobile(e.target.value)}
                        placeholder="+91 98201 55102"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-obsidian-950/90 border border-gold-400/40 text-sm text-slate-100 focus:outline-none focus:border-gold-400"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
                    >
                      {submitting ? 'Recovering...' : 'Reset 2FA & Sign In'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRecover2faMode(false);
                        setError('');
                      }}
                      className="px-4 py-3.5 rounded-xl text-xs border border-white/15 text-slate-300"
                    >
                      Back
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerify2fa} className="space-y-4">
                  <div className="rounded-2xl bg-gold-400/10 border border-gold-400/30 p-3.5 text-xs text-gold-200 leading-relaxed">
                    Two-Factor Authentication is active on this account. Enter your 6-digit
                    authenticator code (±60s sync window) or a backup recovery code (e.g.{' '}
                    <code className="font-mono">OCAI-XXXX-XXXX</code>).
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Authenticator / Backup Code
                    </label>
                    <input
                      type="text"
                      autoFocus
                      required
                      value={twoFaCode}
                      onChange={(e) => setTwoFaCode(e.target.value)}
                      placeholder="123456 or OCAI-XXXX-XXXX"
                      className="w-full px-4 py-3 rounded-xl bg-obsidian-950/90 border border-gold-400/40 font-mono text-center tracking-widest text-sm text-gold-200 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
                    >
                      {submitting ? 'Verifying...' : 'Verify & Sign In'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTemp2faToken('');
                        setTwoFaCode('');
                        setRecover2faMode(false);
                        setError('');
                      }}
                      className="px-4 py-3.5 rounded-xl text-xs border border-white/15 text-slate-300"
                    >
                      Back
                    </button>
                  </div>
                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setRecover2faMode(true);
                        setError('');
                      }}
                      className="text-xs text-gold-300 hover:underline font-medium"
                    >
                      6-digit code not working or forgot backup codes? Recover 2FA
                    </button>
                  </div>
                </form>
              )
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@organization.org"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-medium text-slate-300">Password</label>
                    <Link
                      to="/forgot-password"
                      className="text-xs text-gold-300 hover:underline font-medium"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-11 py-3 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-gold-300"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {submitting ? 'Authenticating...' : 'Enter OCAI Portal'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* Quick Seed Demo Credentials */}
            <div className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Seeded Quick-Fill Accounts
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => fillDemo('user', 'user@ocaiawards2026.org', 'User@2026!')}
                  className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                    selectedDemoRole === 'user'
                      ? 'bg-gold-400/20 border-gold-400 text-gold-200 font-semibold shadow-gold'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                  }`}
                >
                  User (Nominee)
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin', 'admin@ocaiawards2026.org', 'Admin@2026!')}
                  className={`px-3 py-2 rounded-lg border text-xs transition-all ${
                    selectedDemoRole === 'admin'
                      ? 'bg-gold-400/20 border-gold-400 text-gold-200 font-semibold shadow-gold'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-slate-400">
              New to OCAI Awards 2026?{' '}
              <Link to="/register" className="text-gold-300 font-semibold hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AmbientBackdrop>
  );
};
