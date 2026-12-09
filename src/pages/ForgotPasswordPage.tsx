import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldOff,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { authApi, extractErrorMessage } from '../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<'verify' | 'reset' | 'done'>('verify');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [accountHas2fa, setAccountHas2fa] = useState(false);
  const [disable2fa, setDisable2fa] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [twoFactorCleared, setTwoFactorCleared] = useState(false);

  const passwordRules = useMemo(
    () => [
      { label: '8+ characters', met: newPassword.length >= 8 },
      { label: 'Uppercase', met: /[A-Z]/.test(newPassword) },
      { label: 'Lowercase', met: /[a-z]/.test(newPassword) },
      { label: 'Number', met: /\d/.test(newPassword) },
      { label: 'Special symbol', met: /[^A-Za-z\d]/.test(newPassword) },
    ],
    [newPassword]
  );

  const handleVerifyIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword({
        email: email.trim(),
        mobile: mobile.trim(),
      });
      setResetToken(res.data.resetToken);
      setAccountHas2fa(res.data.twoFactorEnabled);
      setStep('reset');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (passwordRules.some((r) => !r.met)) {
      setError('Please meet all password strength requirements.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.resetPassword({
        resetToken,
        newPassword,
        disable2fa,
      });
      setTwoFactorCleared(Boolean(res.data.twoFactorDisabled));
      setStep('done');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AmbientBackdrop className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-lg mx-auto">
        <div className="glass-panel rounded-3xl p-7 sm:p-9 space-y-6 gold-border-glow">
          <div className="flex items-center gap-3.5 border-b border-white/10 pb-5">
            <div className="w-12 h-12 rounded-2xl bg-ocai-plum/80 border border-gold-400/40 flex items-center justify-center shrink-0">
              <KeyRound className="w-6 h-6 text-gold-300" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-50">
                Reset Account Password
              </h1>
              <p className="text-xs text-slate-400">
                Verify your email &amp; registered mobile number to set a new password
              </p>
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
              {error}
            </div>
          )}

          {step === 'verify' && (
            <form onSubmit={handleVerifyIdentity} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Registered Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@ocaiawards2026.org"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Registered Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98201 55102"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? 'Verifying Identity...' : 'Verify & Continue'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Identity verified for <strong>{email}</strong>. Create your new password below.
                </span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-gold-300"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Confirm New Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                {passwordRules.map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-full border ${
                      rule.met
                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {rule.label}
                  </span>
                ))}
              </div>

              {accountHas2fa && (
                <label className="flex items-start gap-2.5 rounded-xl bg-gold-400/10 border border-gold-400/30 p-3.5 text-xs text-gold-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={disable2fa}
                    onChange={(e) => setDisable2fa(e.target.checked)}
                    className="mt-0.5 accent-amber-400"
                  />
                  <span>
                    <strong className="flex items-center gap-1.5">
                      <ShieldOff className="w-3.5 h-3.5 text-gold-300" />
                      Also turn off Two-Factor Authentication (2FA)
                    </strong>
                    <span className="text-slate-300 block mt-0.5">
                      Check this if you lost your 6-digit authenticator app or backup recovery codes.
                    </span>
                  </span>
                </label>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStep('verify');
                    setError('');
                  }}
                  className="px-4 py-3 rounded-xl text-xs border border-white/15 text-slate-300 hover:bg-white/5"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all disabled:opacity-60"
                >
                  {submitting ? 'Updating Password...' : 'Save New Password'}
                </button>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="space-y-4 text-center py-2">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-300" />
              </div>
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-slate-50">
                  Password Updated Successfully
                </h2>
                <p className="text-xs text-slate-300">
                  You can now sign in with your new password
                  {twoFactorCleared ? ' (and Two-Factor Authentication has been reset)' : ''}.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110"
              >
                Return to Sign In
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {step !== 'done' && (
            <div className="pt-2 border-t border-white/10 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs text-gold-300 hover:underline font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </div>
    </AmbientBackdrop>
  );
};
