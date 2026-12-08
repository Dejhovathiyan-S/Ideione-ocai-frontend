import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Check,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { OcaiCrest3D } from '../components/common/OcaiCrest3D';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    organization: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const passwordRules = useMemo(
    () => [
      { label: '8+ characters', met: form.password.length >= 8 },
      { label: 'Uppercase', met: /[A-Z]/.test(form.password) },
      { label: 'Lowercase', met: /[a-z]/.test(form.password) },
      { label: 'Number', met: /\d/.test(form.password) },
      { label: 'Special symbol', met: /[^A-Za-z\d]/.test(form.password) },
    ],
    [form.password]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (passwordRules.some((r) => !r.met)) {
      setError(
        'Password must be at least 8 characters and include uppercase, lowercase, number, and special symbol.'
      );
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        organization: form.organization.trim(),
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AmbientBackdrop className="pt-28 pb-16 px-4 sm:px-6 lg:px-8 flex items-center">
      <div className="max-w-6xl mx-auto w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Onboarding Highlights */}
        <div className="lg:col-span-5 space-y-6 reveal-item">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-panel-subtle border border-gold-400/35 text-xs font-semibold uppercase tracking-[0.22em] text-gold-200">
            <Award className="w-3.5 h-3.5 text-gold-400" />
            2026 Nominee Onboarding
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-slate-50">
            Claim Your <span className="text-gold-gradient">2026 Membership</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">
            Register once to nominate yourself or inspiring creators across up to 2 distinct
            OCAI 2026 Award categories.
          </p>

          <OcaiCrest3D subtitle="2026 NOMINEE ONBOARDING" />

          <div className="space-y-3 pt-2">
            {[
              'Auto-generated collision-free OCAI-2026-XXXXXX Nomination ID',
              'Dedicated Parent / Legal Guardian verification for ages 8–17',
              'Live Digital Nomination Pass with scannable QR verification seal',
              'Personalized 3D Trophy & Official PDF Certificate upon acceptance',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5 text-xs text-slate-300">
                <ShieldCheck className="w-4 h-4 text-gold-300 shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Registration Card */}
        <div className="lg:col-span-7 flex justify-center lg:justify-end">
          <div className="w-full max-w-xl glass-panel rounded-3xl p-7 sm:p-9 space-y-6 gold-border-glow">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-display text-2xl font-bold text-slate-50">
                Create OCAI Portal Account
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                All fields marked with * are validated on both client and server.
              </p>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Elena Vance"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Mobile Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="+1 415 555 0199"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="elena@example.org"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Organization (Optional)
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={form.organization}
                      onChange={(e) => setForm({ ...form, organization: e.target.value })}
                      placeholder="Horizon Labs"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-gold-300"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400/60"
                    />
                  </div>
                </div>
              </div>

              {/* Live Password Policy Checklist */}
              <div className="flex flex-wrap gap-2 pt-1">
                {passwordRules.map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] border transition-colors ${
                      rule.met
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                        : 'bg-white/5 text-slate-400 border-white/10'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {rule.label}
                  </span>
                ))}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Account & Continue'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <p className="text-center text-xs text-slate-400">
              Already registered?{' '}
              <Link to="/login" className="text-gold-300 font-semibold hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AmbientBackdrop>
  );
};
