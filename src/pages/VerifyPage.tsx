import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Award, Calendar, CheckCircle2, Search, ShieldCheck, XCircle } from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { IdiaOneEventsLogo } from '../components/common/IdiaOneEventsLogo';
import { StatusBadge } from '../components/common/StatusBadge';
import { TiltGlassCard } from '../components/common/TiltGlassCard';
import { extractErrorMessage, nominationsApi } from '../services/api';
import type { VerifyNominationResult } from '../types';

export const VerifyPage: React.FC = () => {
  const { nominationId = '' } = useParams<{ nominationId: string }>();
  const navigate = useNavigate();
  const [lookupId, setLookupId] = useState(nominationId);
  const [record, setRecord] = useState<VerifyNominationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verifyNonce, setVerifyNonce] = useState(0);
  const [verifiedAt, setVerifiedAt] = useState<string>('');

  useEffect(() => {
    setLookupId(nominationId);
    if (!nominationId) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError('');
    setRecord(null);

    nominationsApi
      .verify(nominationId.trim().toUpperCase())
      .then((res) => {
        if (active) {
          setRecord(res.data);
          setVerifiedAt(new Date().toLocaleTimeString());
        }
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
  }, [nominationId, verifyNonce]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) {
      setRecord(null);
      setError('Please enter a Nomination ID (e.g. OCAI-2026-000001).');
      return;
    }
    if (cleaned === nominationId.trim().toUpperCase()) {
      setVerifyNonce((n) => n + 1);
    } else {
      navigate(`/verify/${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <AmbientBackdrop className="pt-28 pb-20 px-4 flex items-center justify-center">
      <div className="w-full max-w-lg mx-auto space-y-4">
        <form
          onSubmit={handleSearchSubmit}
          className="glass-panel-subtle rounded-2xl p-2 flex items-center gap-2"
        >
          <Search className="w-4 h-4 text-gold-300 ml-2.5 shrink-0" />
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Verify ID (e.g. OCAI-2026-000001)"
            className="flex-1 bg-transparent text-xs font-mono text-slate-100 focus:outline-none uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 to-gold-500 text-obsidian-950 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
          >
            {loading ? 'Checking...' : 'Verify'}
          </button>
        </form>

        <TiltGlassCard
          accentColor={record?.accentColor || '#E8A317'}
          intensity={10}
          className="rounded-3xl p-8 space-y-6 gold-border-glow text-center reveal-item"
        >
          {loading ? (
            <div className="py-10 space-y-4">
              <div className="w-10 h-10 rounded-full border-2 border-gold-400/25 border-t-gold-400 animate-spin mx-auto" />
              <p className="text-xs uppercase tracking-widest text-gold-300">
                Verifying OCAI 2026 Credential...
              </p>
            </div>
          ) : error || !record ? (
            <div className="space-y-4 py-6">
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 border border-rose-400/35 flex items-center justify-center mx-auto">
                <XCircle className="w-8 h-8 text-rose-300" />
              </div>
              <h1 className="font-display text-2xl font-bold text-slate-50">
                Verification Record Not Found
              </h1>
              <p className="text-xs text-slate-400">{error}</p>
              <Link
                to="/"
                className="inline-block px-5 py-2.5 rounded-xl text-xs font-semibold border border-white/15 text-slate-200 hover:bg-white/5"
              >
                Return to OCAI Portal
              </Link>
            </div>
          ) : (
            <>
              {record.nomineeImage ? (
                <img
                  src={record.nomineeImage}
                  alt={record.nomineeName}
                  className="mx-auto w-24 h-24 rounded-full object-cover border-2 border-gold-400 shadow-gold"
                />
              ) : (
                <div className="relative mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-gold-300 via-gold-400 to-ocai-plum p-[2px] shadow-gold">
                  <div className="w-full h-full rounded-full bg-obsidian-950 flex items-center justify-center">
                    <ShieldCheck className="w-9 h-9 text-gold-300" />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-emerald-300 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified OCAI 2026 Registry Record
                </div>
                <h1 className="font-display text-3xl font-bold text-slate-50 pt-1">
                  {record.nomineeName}
                </h1>
                <p className="font-mono text-xs text-gold-300">{record.nominationId}</p>
                {verifiedAt && (
                  <p className="text-[10px] text-emerald-300/80 font-mono">
                    Live Registry Check &bull; {verifiedAt}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-obsidian-950/80 border border-white/10 p-5 text-left space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-gold-400" /> Award Category
                  </span>
                  <span className="font-semibold text-gold-200 text-right">
                    {record.awardTitle}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Age Bracket</span>
                  <span className="text-slate-200">{record.ageGroup} years</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Adjudication Status</span>
                  <StatusBadge status={record.status} size="sm" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gold-400" /> Submitted On
                  </span>
                  <span className="text-slate-200">
                    {new Date(record.submittedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-slate-400">Issued By</span>
                  <a
                    href="https://idiaone.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Visit IdiaOne™ Official Website"
                    className="hover:opacity-90 transition-opacity"
                  >
                    <IdiaOneEventsLogo size="sm" variant="dark" />
                  </a>
                </div>
              </div>

              <p className="text-[11px] text-slate-500">
                For privacy protection, personal contact emails, mobile numbers, and guardian
                records are withheld from public verification pages.
              </p>
            </>
          )}
        </TiltGlassCard>
      </div>
    </AmbientBackdrop>
  );
};
