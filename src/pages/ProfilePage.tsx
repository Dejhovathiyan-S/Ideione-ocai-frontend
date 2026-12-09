import React, { useState } from 'react';
import QRCode from 'qrcode';
import {
  Building2,
  CheckCircle2,
  Copy,
  KeyRound,
  Lock,
  Phone,
  ShieldAlert,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { TiltGlassCard } from '../components/common/TiltGlassCard';
import { useAuth } from '../context/AuthContext';
import { authApi, extractErrorMessage } from '../services/api';

export const ProfilePage: React.FC = () => {
  const { user, updateLocalUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  // 2FA Setup state
  const [setupData, setSetupData] = useState<{
    secret: string;
    otpauthUrl: string;
    qrDataUrl: string;
  } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [disablePassword, setDisablePassword] = useState('');
  const [regenPassword, setRegenPassword] = useState('');
  const [loading2fa, setLoading2fa] = useState(false);

  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({ name, mobile, organization });
      updateLocalUser(res.data.user);
      showToast('Profile information updated and saved.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmNewPassword) {
      setError('New password and confirmation do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Account password updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleStart2faSetup = async () => {
    setError('');
    setLoading2fa(true);
    try {
      const res = await authApi.setup2fa();
      const qrDataUrl = await QRCode.toDataURL(res.data.otpauthUrl, {
        width: 220,
        margin: 1,
        color: { dark: '#140812', light: '#FAF7F2' },
      });
      setSetupData({
        secret: res.data.secret,
        otpauthUrl: res.data.otpauthUrl,
        qrDataUrl,
      });
      setBackupCodes([]);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading2fa(false);
    }
  };

  const handleEnable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading2fa(true);
    try {
      const res = await authApi.enable2fa(totpCode.trim());
      updateLocalUser(res.data.user);
      setBackupCodes(res.data.backupCodes);
      setSetupData(null);
      setTotpCode('');
      showToast('Two-Factor Authentication (2FA) is now active!');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading2fa(false);
    }
  };

  const handleDisable2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading2fa(true);
    try {
      const res = await authApi.disable2fa(disablePassword);
      updateLocalUser(res.data.user);
      setDisablePassword('');
      setBackupCodes([]);
      showToast('Two-Factor Authentication has been disabled.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading2fa(false);
    }
  };

  const handleRegenerateBackupCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading2fa(true);
    try {
      const res = await authApi.regenerateBackupCodes(regenPassword);
      setBackupCodes(res.data.backupCodes);
      setRegenPassword('');
      showToast('New one-time backup recovery codes generated. Save them securely.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading2fa(false);
    }
  };

  return (
    <AmbientBackdrop className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-7">
        {/* Profile Header */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 gold-border-glow reveal-item">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400">
              Account &amp; Security Center
            </span>
            <h1 className="font-display text-3xl font-bold text-slate-50 mt-1">
              {user?.name}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              {user?.email} &bull; Role:{' '}
              <span className="text-gold-300 uppercase font-semibold">{user?.role}</span>
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border ${
              user?.twoFactorEnabled
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                : 'bg-amber-500/15 text-amber-200 border-amber-400/35'
            }`}
          >
            {user?.twoFactorEnabled ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                2FA Protected
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" />
                2FA Not Enabled
              </>
            )}
          </div>
        </div>

        {toast && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/35 px-4 py-3 text-xs text-emerald-200 font-medium">
            {toast}
          </div>
        )}
        {error && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left: Profile & Password */}
          <div className="lg:col-span-6 space-y-6">
            <TiltGlassCard intensity={4} className="rounded-3xl p-6 space-y-4 reveal-item">
              <h2 className="font-display text-lg font-bold text-slate-50">
                Personal Details
              </h2>
              <form onSubmit={handleProfileSave} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1">Full Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Mobile Number *</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Organization</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 rounded-xl font-bold bg-gradient-to-r from-gold-300 to-gold-500 text-obsidian-950 shadow-gold"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            </TiltGlassCard>

            <TiltGlassCard intensity={4} className="rounded-3xl p-6 space-y-4 reveal-item">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-50 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-gold-300" />
                    Password &amp; Access Security
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Optional credential rotation and session protection.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswordSection((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    showPasswordSection
                      ? 'bg-gold-400/15 border-gold-400/45 text-gold-200'
                      : 'bg-white/5 border-white/15 text-slate-300 hover:border-gold-400/35 hover:text-gold-200'
                  }`}
                >
                  {showPasswordSection ? 'Hide Change Password' : 'Change Password'}
                </button>
              </div>

              {showPasswordSection ? (
                <form
                  onSubmit={handlePasswordChange}
                  className="space-y-3 text-xs pt-2 border-t border-white/10"
                >
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New strong password (8+ chars, symbol, number)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                  />
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                  />
                  <div className="flex items-center gap-2.5">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="px-5 py-2.5 rounded-xl font-bold bg-gradient-to-r from-gold-300 to-gold-500 text-obsidian-950 shadow-gold"
                    >
                      {savingPassword ? 'Updating...' : 'Update Password'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPasswordSection(false)}
                      className="px-4 py-2.5 rounded-xl border border-white/15 text-slate-300 hover:bg-white/5"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="rounded-2xl bg-obsidian-950/70 border border-white/10 px-4 py-3 flex items-center justify-between text-xs text-slate-400">
                  <span>Password protection is active. Change password anytime when needed.</span>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-300 shrink-0 ml-2">
                    Secured
                  </span>
                </div>
              )}
            </TiltGlassCard>
          </div>

          {/* Right: Two-Factor Authentication (TOTP 2FA) */}
          <div className="lg:col-span-6">
            <TiltGlassCard
              accentColor="#E8A317"
              intensity={4}
              className="rounded-3xl p-6 space-y-5 gold-border-glow reveal-item"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-slate-50 flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-gold-300" />
                    Two-Factor Authentication (2FA)
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Protect your OCAI account with Google Authenticator, Authy, or 1Password
                    TOTP codes.
                  </p>
                </div>
              </div>

              {user?.twoFactorEnabled ? (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-4 flex items-start gap-3 text-xs text-emerald-200">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <div>
                      <p className="font-bold">2FA is Active</p>
                      <p className="text-emerald-200/80 mt-0.5">
                        Every login requires your 6-digit authenticator code or a one-time
                        backup recovery code.
                      </p>
                    </div>
                  </div>

                  {backupCodes.length > 0 && (
                    <div className="rounded-2xl bg-obsidian-950/90 border border-gold-400/35 p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-gold-200">
                          Save Your One-Time Backup Recovery Codes:
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(backupCodes.join('\n'));
                            showToast('All backup recovery codes copied.');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-slate-200 border border-white/10"
                        >
                          <Copy className="w-3 h-3 text-gold-300" />
                          Copy All
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 font-mono text-xs text-slate-200">
                        {backupCodes.map((c) => (
                          <div
                            key={c}
                            className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-center"
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <form
                    onSubmit={handleRegenerateBackupCodes}
                    className="space-y-3 pt-2 border-t border-white/10"
                  >
                    <label className="block text-xs text-slate-300">
                      Forgot or used backup codes? Confirm password to generate 6 fresh codes:
                    </label>
                    <input
                      type="password"
                      required
                      value={regenPassword}
                      onChange={(e) => setRegenPassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                    />
                    <button
                      type="submit"
                      disabled={loading2fa}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-gold-400/15 border border-gold-400/35 text-gold-200 hover:bg-gold-400/25"
                    >
                      {loading2fa ? 'Generating...' : 'Regenerate Backup Codes'}
                    </button>
                  </form>

                  <form onSubmit={handleDisable2fa} className="space-y-3 pt-2 border-t border-white/10">
                    <label className="block text-xs text-slate-300">
                      Confirm password to disable 2FA
                    </label>
                    <input
                      type="password"
                      required
                      value={disablePassword}
                      onChange={(e) => setDisablePassword(e.target.value)}
                      placeholder="Enter account password"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                    />
                    <button
                      type="submit"
                      disabled={loading2fa}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 border border-rose-400/35 text-rose-200 hover:bg-rose-500/25"
                    >
                      {loading2fa ? 'Disabling...' : 'Disable 2FA'}
                    </button>
                  </form>
                </div>
              ) : setupData ? (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-obsidian-950/80 border border-white/10 rounded-2xl p-4">
                    <img
                      src={setupData.qrDataUrl}
                      alt="2FA Authenticator QR"
                      className="w-36 h-36 rounded-xl border border-gold-400/40 bg-ocai-ivory p-1"
                    />
                    <div className="space-y-2 text-xs min-w-0 flex-1">
                      <p className="font-semibold text-gold-200">
                        1. Scan QR in Authenticator App
                      </p>
                      <p className="text-slate-400">
                        Or enter this manual secret key:
                      </p>
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-[11px] bg-white/5 px-2.5 py-1.5 rounded-lg text-gold-200 break-all">
                          {setupData.secret}
                        </code>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(setupData.secret);
                            showToast('Secret copied to clipboard.');
                          }}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 shrink-0"
                          title="Copy secret"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleEnable2fa} className="space-y-3 text-xs">
                    <label className="block text-slate-300 font-medium">
                      2. Enter the 6-digit code from your app to activate:
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={totpCode}
                      onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-gold-400/40 font-mono text-lg tracking-[0.35em] text-center text-gold-200"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={loading2fa || totpCode.length !== 6}
                        className="flex-1 py-2.5 rounded-xl font-bold bg-gradient-to-r from-gold-300 to-gold-500 text-obsidian-950 shadow-gold disabled:opacity-50"
                      >
                        {loading2fa ? 'Verifying...' : 'Verify & Enable 2FA'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSetupData(null)}
                        className="px-4 py-2.5 rounded-xl border border-white/15 text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 text-xs text-slate-300 leading-relaxed">
                    Adding Two-Factor Authentication ensures only you can access your OCAI
                    nominations, jury dashboard, or award configuration—even if your password is
                    compromised.
                  </div>
                  <button
                    type="button"
                    disabled={loading2fa}
                    onClick={handleStart2faSetup}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {loading2fa ? 'Generating Secret...' : 'Setup 2FA Authenticator'}
                  </button>
                </div>
              )}
            </TiltGlassCard>
          </div>
        </div>
      </div>
    </AmbientBackdrop>
  );
};
