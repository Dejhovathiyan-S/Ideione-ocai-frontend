import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileDown,
  MessageSquare,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  XCircle,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { StatusBadge } from '../components/common/StatusBadge';
import { TiltGlassCard } from '../components/common/TiltGlassCard';
import { EngravedTrophyModal } from '../components/three/EngravedTrophyModal';
import type { TrophyEngraving } from '../components/three/TrophyStage';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage, nominationsApi } from '../services/api';
import type { Nomination, NominationSlots } from '../types';
import { openPrintableCertificate } from '../utils/certificatePrint';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [slots, setSlots] = useState<NominationSlots>({ used: 0, max: 2, remaining: 2 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [engravedTarget, setEngravedTarget] = useState<TrophyEngraving | null>(null);

  useEffect(() => {
    let active = true;
    nominationsApi
      .getMine()
      .then((res) => {
        if (!active) return;
        setNominations(res.data);
        if (res.meta?.slots) setSlots(res.meta.slots);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(() => {
    return {
      accepted: nominations.filter((n) => n.status === 'Accepted').length,
      pending: nominations.filter((n) => n.status === 'Pending').length,
      rejected: nominations.filter((n) => n.status === 'Rejected').length,
    };
  }, [nominations]);

  const quotaPct = Math.round((slots.used / Math.max(1, slots.max)) * 100);

  return (
    <AmbientBackdrop className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Executive Laureate Vault Banner */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 gold-border-glow">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400">
                Nominee Vault &bull; My Nominations
              </span>
              <h1 className="font-display text-3xl font-bold text-slate-50 mt-1">
                Welcome, {user?.name}
              </h1>
              <p className="text-sm text-slate-300/90 mt-1 max-w-xl">
                Track your official OCAI 2026 Nomination IDs, verify public seals, inspect
                personalized 3D trophies, and download laureate certificates.
              </p>
            </div>

            {slots.remaining > 0 && (
              <Link
                to="/nominate"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                Submit New Nomination
              </Link>
            )}
          </div>

          {/* Mini KPI & Quota Progress Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-4 border-t border-white/10">
            <div className="rounded-2xl bg-obsidian-950/75 border border-gold-400/25 p-4 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 uppercase tracking-wider">
                <span>Category Quota</span>
                <span className="font-mono text-gold-200 font-bold">
                  {slots.used}/{slots.max}
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-300 to-gold-500 transition-all"
                  style={{ width: `${quotaPct}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Accepted</p>
                <p className="font-display text-2xl font-bold text-emerald-300 mt-0.5">
                  {summary.accepted}
                </p>
              </div>
              <CheckCircle2 className="w-6 h-6 text-emerald-400/60" />
            </div>

            <div className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Pending</p>
                <p className="font-display text-2xl font-bold text-amber-300 mt-0.5">
                  {summary.pending}
                </p>
              </div>
              <Clock className="w-6 h-6 text-amber-400/60" />
            </div>

            <div className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">Rejected</p>
                <p className="font-display text-2xl font-bold text-rose-300 mt-0.5">
                  {summary.rejected}
                </p>
              </div>
              <XCircle className="w-6 h-6 text-rose-400/60" />
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/35 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-44 rounded-2xl glass-panel animate-pulse" />
            ))}
          </div>
        ) : nominations.length === 0 ? (
          <div className="glass-panel rounded-3xl p-14 text-center space-y-4">
            <Award className="w-12 h-12 text-gold-400 mx-auto" />
            <h2 className="font-display text-2xl font-bold text-slate-100">
              No Nominations Submitted Yet
            </h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              You have {slots.remaining} category slots available for the 2026 OCAI Awards.
              Explore the open award categories to launch your first dossier.
            </p>
            <div className="pt-2">
              <Link
                to="/nominate"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
              >
                Submit Your First Nomination
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {nominations.map((nom) => {
              const awardTitle =
                typeof nom.awardCategory === 'object'
                  ? nom.awardCategory.title
                  : 'Award Category';
              const badgeLabel =
                typeof nom.awardCategory === 'object' ? nom.awardCategory.badgeLabel : '';

              const accentColor =
                typeof nom.awardCategory === 'object'
                  ? nom.awardCategory.accentColor || '#E8A317'
                  : '#E8A317';

              return (
                <TiltGlassCard
                  key={nom._id}
                  accentColor={accentColor}
                  intensity={5}
                  className="rounded-3xl p-6 space-y-4 reveal-item"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-4">
                      {nom.nomineeImage && (
                        <img
                          src={nom.nomineeImage}
                          alt={nom.nomineeName}
                          title={`Portrait uploaded by ${user?.name || 'Submitter'}`}
                          className="w-14 h-14 rounded-2xl object-cover border border-gold-400/45 shrink-0"
                        />
                      )}
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold px-3 py-1 rounded-full bg-gold-400/15 text-gold-200 border border-gold-400/35">
                          {nom.nominationId}
                        </span>
                        {badgeLabel && (
                          <span className="text-[11px] uppercase tracking-widest text-slate-400">
                            {badgeLabel}
                          </span>
                        )}
                        {nom.juryScore && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-400/25">
                            <Award className="w-3 h-3" />
                            Jury Score: {nom.juryScore.composite}/10
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-xl font-bold text-slate-50">
                        {awardTitle}
                      </h2>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <Link
                        to={`/verify/${nom.nominationId}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-white/15 text-slate-200 hover:bg-white/5"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                        Verify Seal
                      </Link>
                      <StatusBadge status={nom.status} />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-xl bg-obsidian-950/70 border border-white/10 p-3.5">
                      <p className="text-slate-400 uppercase tracking-wider text-[10px]">
                        Nominee
                      </p>
                      <p className="text-sm font-semibold text-slate-100 mt-0.5">
                        {nom.nomineeName}
                      </p>
                      <p className="text-slate-400 mt-0.5">
                        {nom.nominateFor} &bull; {nom.ageGroup} yrs
                      </p>
                    </div>

                    <div className="rounded-xl bg-obsidian-950/70 border border-white/10 p-3.5">
                      <p className="text-slate-400 uppercase tracking-wider text-[10px]">
                        Contact &amp; Profile
                      </p>
                      <p className="text-slate-200 mt-0.5 truncate">{nom.email}</p>
                      <a
                        href={nom.socialMediaUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-gold-300 hover:underline mt-0.5"
                      >
                        Social Profile <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <div className="rounded-xl bg-obsidian-950/70 border border-white/10 p-3.5">
                      <p className="text-slate-400 uppercase tracking-wider text-[10px]">
                        Submitted Date
                      </p>
                      <p className="text-slate-100 font-medium mt-0.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold-400" />
                        {new Date(nom.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  {nom.ageGroup === '8-17' && nom.guardianInfo && (
                    <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3.5 flex items-center gap-2.5 text-xs text-amber-200">
                      <ShieldAlert className="w-4 h-4 shrink-0" />
                      <span>
                        <strong>Legal Guardian:</strong> {nom.guardianInfo.name} (
                        {nom.guardianInfo.relationship}) &bull; {nom.guardianInfo.mobile}
                      </span>
                    </div>
                  )}

                  {nom.adminRemarks && (
                    <div className="rounded-xl bg-sky-500/10 border border-sky-400/25 p-3.5 flex items-start gap-2.5 text-xs">
                      <MessageSquare className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-sky-200">Jury / Admin Remarks</p>
                        <p className="text-slate-300 mt-0.5">{nom.adminRemarks}</p>
                      </div>
                    </div>
                  )}

                  {/* 3-Step Dossier Journey Tracker */}
                  <div className="rounded-2xl bg-obsidian-950/60 border border-white/10 p-3.5">
                    <div className="grid grid-cols-3 gap-2 text-[11px] font-medium">
                      <div className="flex items-center gap-2 text-emerald-300">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                        1. Dossier Filed
                      </div>
                      <div className="flex items-center gap-2 text-gold-200">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            nom.status === 'Pending'
                              ? 'bg-amber-400 animate-pulse'
                              : 'bg-emerald-400'
                          }`}
                        />
                        2. Jury Review
                      </div>
                      <div
                        className={`flex items-center gap-2 ${
                          nom.status === 'Accepted'
                            ? 'text-emerald-300'
                            : nom.status === 'Rejected'
                            ? 'text-rose-300'
                            : 'text-slate-500'
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            nom.status === 'Accepted'
                              ? 'bg-emerald-400'
                              : nom.status === 'Rejected'
                              ? 'bg-rose-400'
                              : 'bg-slate-600'
                          }`}
                        />
                        3. {nom.status === 'Pending' ? 'Final Decision' : nom.status}
                      </div>
                    </div>
                  </div>

                  {nom.status === 'Accepted' && (
                    <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setEngravedTarget({
                            nomineeName: nom.nomineeName,
                            awardTitle,
                            nominationId: nom.nominationId,
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        View 3D Engraved Trophy
                      </button>

                      <button
                        type="button"
                        onClick={() => openPrintableCertificate(nom)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border border-gold-400/40 text-gold-200 hover:bg-gold-400/10"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        Download Official Certificate (PDF)
                      </button>
                    </div>
                  )}
                </TiltGlassCard>
              );
            })}
          </div>
        )}
      </div>

      {engravedTarget && (
        <EngravedTrophyModal
          engraving={engravedTarget}
          onClose={() => setEngravedTarget(null)}
        />
      )}
    </AmbientBackdrop>
  );
};
