import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  FileText,
  ImagePlus,
  RotateCcw,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { NominationPassCard } from '../components/nomination/NominationPassCard';
import { useAuth } from '../context/AuthContext';
import { awardsApi, extractErrorMessage, nominationsApi } from '../services/api';
import type {
  AgeGroupType,
  AwardCategory,
  NominateForType,
  Nomination,
} from '../types';
import { playSuccessChime } from '../utils/soundscape';

const AGE_GROUPS: Array<{ value: AgeGroupType; label: string; note: string }> = [
  { value: '8-17', label: '8–17 Years', note: 'Guardian info required' },
  { value: '18-25', label: '18–25 Years', note: 'Young Innovator' },
  { value: '26-40', label: '26–40 Years', note: 'Mid-Career Leader' },
  { value: '41+', label: '41+ Years', note: 'Senior Laureate' },
];

interface DraftPayload {
  nominateFor: NominateForType;
  awardCategory: string;
  nomineeName: string;
  ageGroup: AgeGroupType;
  mobile: string;
  email: string;
  socialMediaUrl: string;
  biography: string;
  nomineeImage?: string;
  guardianInfo: { name: string; relationship: string; mobile: string; email: string };
}

const IMPACT_KEYWORDS = [
  'impact',
  'built',
  'created',
  'founded',
  'led',
  'community',
  'scaled',
  'pioneered',
  'launched',
  'award',
  'open',
  'growth',
];

function computeStrengthScore(bio: string, socialUrl: string): number {
  let score = 0;
  const trimmed = bio.trim();
  if (trimmed.length >= 30) score += 25;
  if (trimmed.length >= 100) score += 20;
  if (trimmed.length >= 180) score += 10;

  const lower = trimmed.toLowerCase();
  const keywordHits = IMPACT_KEYWORDS.filter((kw) => lower.includes(kw)).length;
  score += Math.min(20, keywordHits * 5);

  // Measurable numbers / metrics boost clarity
  if (/\d+/.test(trimmed)) score += 10;

  try {
    const parsed = new URL(socialUrl.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') score += 15;
  } catch {
    // invalid url
  }

  return Math.min(100, score);
}

export const NominatePage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedCategory = searchParams.get('category') || '';
  const draftKey = user ? `ocai_nomination_draft_${user.id}` : '';

  const [step, setStep] = useState(1);
  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [myNominations, setMyNominations] = useState<Nomination[]>([]);
  const [slotsRemaining, setSlotsRemaining] = useState<number>(2);
  const [loadingInit, setLoadingInit] = useState(true);

  const [nominateFor, setNominateFor] = useState<NominateForType>('Self');
  const [awardCategory, setAwardCategory] = useState(preselectedCategory);
  const [nomineeName, setNomineeName] = useState(user?.name || '');
  const [ageGroup, setAgeGroup] = useState<AgeGroupType>('26-40');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [email, setEmail] = useState(user?.email || '');
  const [socialMediaUrl, setSocialMediaUrl] = useState('');
  const [biography, setBiography] = useState('');
  const [nomineeImage, setNomineeImage] = useState('');
  const [guardianInfo, setGuardianInfo] = useState({
    name: '',
    relationship: '',
    mobile: '',
    email: '',
  });

  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdNomination, setCreatedNomination] = useState<Nomination | null>(null);

  // Check if a saved draft exists on mount
  useEffect(() => {
    if (!draftKey) return;
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DraftPayload>;
        if (parsed.biography || parsed.socialMediaUrl || parsed.nomineeName) {
          setHasSavedDraft(true);
        }
      }
    } catch {
      // ignore invalid draft
    }
  }, [draftKey]);

  // Auto-save form changes to localStorage
  useEffect(() => {
    if (!draftKey || createdNomination) return;
    const payload: DraftPayload = {
      nominateFor,
      awardCategory,
      nomineeName,
      ageGroup,
      mobile,
      email,
      socialMediaUrl,
      biography,
      nomineeImage,
      guardianInfo,
    };
    try {
      localStorage.setItem(draftKey, JSON.stringify(payload));
    } catch {
      // ignore quota error
    }
  }, [
    draftKey,
    createdNomination,
    nominateFor,
    awardCategory,
    nomineeName,
    ageGroup,
    mobile,
    email,
    socialMediaUrl,
    biography,
    guardianInfo,
  ]);

  const handleResumeDraft = () => {
    if (!draftKey) return;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const d = JSON.parse(raw) as Partial<DraftPayload>;
      if (d.nominateFor) setNominateFor(d.nominateFor);
      if (d.awardCategory) setAwardCategory(d.awardCategory);
      if (d.nomineeName !== undefined) setNomineeName(d.nomineeName);
      if (d.ageGroup) setAgeGroup(d.ageGroup);
      if (d.mobile !== undefined) setMobile(d.mobile);
      if (d.email !== undefined) setEmail(d.email);
      if (d.socialMediaUrl !== undefined) setSocialMediaUrl(d.socialMediaUrl);
      if (d.biography !== undefined) setBiography(d.biography);
      if (d.nomineeImage !== undefined) setNomineeImage(d.nomineeImage);
      if (d.guardianInfo) setGuardianInfo(d.guardianInfo);
      setHasSavedDraft(false);
    } catch {
      setHasSavedDraft(false);
    }
  };

  const handleDiscardDraft = () => {
    if (draftKey) localStorage.removeItem(draftKey);
    setHasSavedDraft(false);
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      awardsApi.list({ active: 'true', limit: 50 }),
      nominationsApi.getMine(),
    ])
      .then(([awardsRes, myRes]) => {
        if (!active) return;
        setAwards(awardsRes.data);
        setMyNominations(myRes.data);
        setSlotsRemaining(myRes.meta?.slots?.remaining ?? Math.max(0, 2 - myRes.data.length));

        if (preselectedCategory && awardsRes.data.some((a) => a._id === preselectedCategory)) {
          setAwardCategory(preselectedCategory);
        } else if (awardsRes.data.length > 0 && !awardCategory) {
          const usedIds = new Set(
            myRes.data.map((n) =>
              typeof n.awardCategory === 'string' ? n.awardCategory : n.awardCategory._id
            )
          );
          const firstAvailable = awardsRes.data.find((a) => !usedIds.has(a._id));
          if (firstAvailable) setAwardCategory(firstAvailable._id);
        }
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoadingInit(false);
      });

    return () => {
      active = false;
    };
  }, [preselectedCategory]);

  const usedCategoryIds = useMemo(() => {
    return new Set(
      myNominations.map((n) =>
        typeof n.awardCategory === 'string' ? n.awardCategory : n.awardCategory._id
      )
    );
  }, [myNominations]);

  const selectedAward = useMemo(
    () => awards.find((a) => a._id === awardCategory),
    [awards, awardCategory]
  );

  const strengthScore = useMemo(
    () => computeStrengthScore(biography, socialMediaUrl),
    [biography, socialMediaUrl]
  );

  const handleTrackSwitch = (track: NominateForType) => {
    setNominateFor(track);
    if (track === 'Self' && user) {
      setNomineeName(user.name);
      setEmail(user.email);
      setMobile(user.mobile);
    } else if (track === 'Someone') {
      if (nomineeName === user?.name) setNomineeName('');
      if (email === user?.email) setEmail('');
      if (mobile === user?.mobile) setMobile('');
    }
  };

  const validateStep = (targetStep: number): boolean => {
    setError('');
    if (targetStep > 1) {
      if (!awardCategory) {
        setError('Please select an active award category.');
        return false;
      }
      if (usedCategoryIds.has(awardCategory)) {
        setError('You have already submitted a nomination in this category.');
        return false;
      }
    }
    if (targetStep > 2) {
      if (nomineeName.trim().length < 2) {
        setError('Nominee name must be at least 2 characters.');
        return false;
      }
      if (!mobile.trim() || mobile.trim().length < 7) {
        setError('Please provide a valid mobile number.');
        return false;
      }
      if (!email.trim() || !email.includes('@')) {
        setError('Please provide a valid nominee email address.');
        return false;
      }
      try {
        new URL(socialMediaUrl.trim());
      } catch {
        setError('Please provide a valid social media profile URL (including https://).');
        return false;
      }
    }
    if (targetStep > 3) {
      if (ageGroup === '8-17') {
        if (
          !guardianInfo.name.trim() ||
          !guardianInfo.relationship.trim() ||
          !guardianInfo.mobile.trim() ||
          !guardianInfo.email.trim()
        ) {
          setError(
            'Parent / Legal Guardian details (name, relationship, contact number, email) are mandatory for ages 8–17.'
          );
          return false;
        }
      }
      if (biography.trim().length < 30) {
        setError('Introduction / Short Biography must be at least 30 characters.');
        return false;
      }
    }
    return true;
  };

  const goNext = () => {
    if (validateStep(step + 1)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handlePortraitUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid JPG, PNG, or WebP portrait image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 600;
        const maxH = 750;
        const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setNomineeImage(compressed);
        setError('');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setSubmitting(true);
    setError('');
    try {
      const res = await nominationsApi.submit({
        nominateFor,
        nomineeName: nomineeName.trim(),
        awardCategory,
        ageGroup,
        mobile: mobile.trim(),
        email: email.trim(),
        socialMediaUrl: socialMediaUrl.trim(),
        biography: biography.trim(),
        ...(nomineeImage ? { nomineeImage } : {}),
        ...(ageGroup === '8-17'
          ? {
              guardianInfo: {
                name: guardianInfo.name.trim(),
                relationship: guardianInfo.relationship.trim(),
                mobile: guardianInfo.mobile.trim(),
                email: guardianInfo.email.trim(),
              },
            }
          : {}),
      });
      if (draftKey) localStorage.removeItem(draftKey);
      setCreatedNomination(res.data);
      if (res.meta?.slots) {
        setSlotsRemaining(res.meta.slots.remaining);
      }
      playSuccessChime();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-gold-400/25 border-t-gold-400 animate-spin" />
      </div>
    );
  }

  if (createdNomination) {
    const confirmedAward =
      typeof createdNomination.awardCategory === 'object'
        ? createdNomination.awardCategory
        : selectedAward;

    return (
      <div className="min-h-screen pt-28 pb-20 px-4 flex items-center justify-center relative overflow-hidden">
        {/* Restrained Gold Particle Celebration */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="w-[520px] h-[520px] rounded-full bg-gold-400/15 blur-3xl animate-pulse" />
        </div>

        <div className="max-w-4xl w-full grid md:grid-cols-12 gap-6 items-center relative z-10">
          <div className="md:col-span-6 glass-panel rounded-3xl p-8 space-y-5 gold-border-glow">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-300" />
            </div>
            <div className="space-y-2">
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-gold-400/15 text-gold-200 border border-gold-400/35">
                {createdNomination.nominationId}
              </span>
              <h1 className="font-display text-3xl font-bold text-slate-50 pt-2">
                Nomination Registered
              </h1>
              <p className="text-sm text-slate-300">
                Your dossier for <strong>{createdNomination.nomineeName}</strong> is now live
                with QR verification and status{' '}
                <span className="text-amber-300 font-semibold">Pending</span>.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/dashboard"
                className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
              >
                My Nominations
              </Link>
              {slotsRemaining > 0 && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-5 py-3 rounded-xl font-semibold text-sm border border-white/15 text-slate-200 hover:bg-white/5"
                >
                  Submit 2nd Category
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-6">
            <NominationPassCard
              nominateFor={createdNomination.nominateFor}
              nomineeName={createdNomination.nomineeName}
              selectedAward={confirmedAward}
              ageGroup={createdNomination.ageGroup}
              email={createdNomination.email}
              nomineeImage={createdNomination.nomineeImage}
              guardianName={createdNomination.guardianInfo?.name}
              slotsRemaining={slotsRemaining}
              nominationId={createdNomination.nominationId}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <AmbientBackdrop className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header & Quota Indicator */}
        <div className="glass-panel rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 gold-border-glow">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-gold-400">
              OCAI 2026 Interactive Wizard
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50 mt-1">
              Submit Official Nomination
            </h1>
          </div>

          <div className="px-4 py-2.5 rounded-2xl bg-obsidian-950/80 border border-gold-400/25">
            <p className="text-[10px] uppercase tracking-widest text-slate-400">
              Remaining Category Quota
            </p>
            <p className="font-mono text-sm font-bold text-gold-200">
              {slotsRemaining} of 2 Categories Available
            </p>
          </div>
        </div>

        {/* Auto-Save Draft Resume Banner */}
        {hasSavedDraft && (
          <div className="rounded-2xl bg-gold-400/10 border border-gold-400/35 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-gold-100">
              <RotateCcw className="w-4 h-4 text-gold-300" />
              <span>
                You have an unfinished nomination draft saved locally. Would you like to resume it?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResumeDraft}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gold-400 text-obsidian-950"
              >
                Resume Draft
              </button>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="px-3 py-1.5 rounded-lg text-xs border border-white/15 text-slate-300"
              >
                Discard
              </button>
            </div>
          </div>
        )}

        {slotsRemaining === 0 && (
          <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 p-5 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-200">
                Maximum 2 Distinct Categories Limit Reached
              </h2>
              <p className="text-xs text-amber-200/80 mt-1">
                You have already submitted nominations across 2 distinct award categories.
                Review your entries on your{' '}
                <Link to="/dashboard" className="underline font-semibold">
                  My Nominations Dashboard
                </Link>
                .
              </p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Multi-Step Wizard Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 min-w-0 w-full glass-panel rounded-3xl p-5 sm:p-8 space-y-6"
          >
            {/* Stepper Pills + Animated Progress Rail */}
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {[
                  { num: 1, label: 'Category' },
                  { num: 2, label: 'Nominee' },
                  { num: 3, label: 'Dossier' },
                  { num: 4, label: 'Review' },
                ].map((s) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => {
                      if (s.num < step || validateStep(s.num)) setStep(s.num);
                    }}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-all border ${
                      step === s.num
                        ? 'bg-gold-400/20 border-gold-400 text-gold-200 shadow-gold'
                        : step > s.num
                        ? 'bg-emerald-500/10 border-emerald-400/30 text-emerald-300'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    {s.num}. {s.label}
                  </button>
                ))}
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${(step / 4) * 100}%` }}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-400/35 px-4 py-3 text-xs text-rose-200">
                {error}
              </div>
            )}

            {/* STEP 1: Track & Award Category */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Who are you nominating? *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['Self', 'Someone'] as NominateForType[]).map((track) => (
                      <button
                        key={track}
                        type="button"
                        onClick={() => handleTrackSwitch(track)}
                        className={`p-4 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                          nominateFor === track
                            ? 'bg-gold-400/15 border-gold-400 text-gold-100 shadow-gold'
                            : 'bg-obsidian-950/70 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {track === 'Self' ? (
                          <UserCheck className="w-5 h-5 text-gold-300" />
                        ) : (
                          <Users className="w-5 h-5 text-gold-300" />
                        )}
                        <div>
                          <p className="text-sm font-bold">
                            {track === 'Self' ? 'Nominate Myself' : 'Nominate Someone'}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {track === 'Self' ? 'Use my registered profile' : 'Peer or prodigy'}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
                    Select Award Category *
                  </label>
                  <div className="grid sm:grid-cols-2 gap-3 max-h-[290px] overflow-y-auto pr-1">
                    {awards.map((a) => {
                      const alreadyUsed = usedCategoryIds.has(a._id);
                      const isSelected = awardCategory === a._id;
                      return (
                        <button
                          key={a._id}
                          type="button"
                          disabled={alreadyUsed}
                          onClick={() => setAwardCategory(a._id)}
                          className={`relative text-left p-3.5 rounded-2xl border transition-all overflow-hidden ${
                            alreadyUsed
                              ? 'bg-white/[0.02] border-white/5 opacity-50 cursor-not-allowed'
                              : isSelected
                              ? 'bg-gold-400/15 border-gold-400 shadow-gold'
                              : 'bg-obsidian-950/70 border-white/10 hover:border-gold-400/40'
                          }`}
                        >
                          <div
                            className="absolute top-0 inset-x-0 h-[2px]"
                            style={{ backgroundColor: a.accentColor || '#E8A317' }}
                          />
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="text-[10px] uppercase tracking-widest font-semibold text-gold-300">
                              {a.badgeLabel}
                            </span>
                            {alreadyUsed && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                                Submitted
                              </span>
                            )}
                          </div>
                          <p className="font-display text-sm font-bold text-slate-50 leading-snug">
                            {a.title}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {selectedAward && (
                    <div className="mt-3 rounded-2xl bg-obsidian-950/75 border border-gold-400/20 p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-gold-200">
                        <Award className="w-4 h-4 text-gold-400" />
                        Eligibility Criteria — {selectedAward.title}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {selectedAward.eligibilityCriteria}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Nominee Info & Age Group */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Nominee Full Name *
                    </label>
                    <input
                      type="text"
                      value={nomineeName}
                      onChange={(e) => setNomineeName(e.target.value)}
                      placeholder="Full legal or professional name"
                      className="w-full px-4 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Nominee Email Address *
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nominee@example.org"
                      className="w-full px-4 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      placeholder="+1 415 555 0144"
                      className="w-full px-4 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Social Media / Portfolio URL *
                    </label>
                    <input
                      type="url"
                      value={socialMediaUrl}
                      onChange={(e) => setSocialMediaUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-4 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-2">
                    Nominee Age Group *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {AGE_GROUPS.map((group) => (
                      <button
                        key={group.value}
                        type="button"
                        onClick={() => setAgeGroup(group.value)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          ageGroup === group.value
                            ? 'bg-gold-400/20 border-gold-400 text-gold-100'
                            : 'bg-obsidian-950/70 border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        <p className="text-xs font-bold">{group.label}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{group.note}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Nominee Portrait Upload for OCAI Official Poster */}
                <div className="rounded-2xl bg-obsidian-950/75 border border-gold-400/25 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {nomineeImage ? (
                      <img
                        src={nomineeImage}
                        alt="Nominee Portrait"
                        className="w-14 h-14 rounded-xl object-cover border border-gold-400/50"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center">
                        <ImagePlus className="w-6 h-6 text-gold-300" />
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-100">
                        Nominee Portrait Photo (Optional)
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Uploaded by <strong className="text-gold-200">{user?.name}</strong> for{' '}
                        {nominateFor === 'Self' ? 'your own entry' : nomineeName || 'this nominee'}.
                        Appears on the OCAI Poster &amp; Verify Seal.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <label className="cursor-pointer px-3.5 py-2 rounded-xl text-xs font-semibold bg-gold-400/15 hover:bg-gold-400/25 text-gold-200 border border-gold-400/35">
                      {nomineeImage ? 'Replace Photo' : 'Upload Portrait'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePortraitUpload}
                        className="hidden"
                      />
                    </label>
                    {nomineeImage && (
                      <button
                        type="button"
                        onClick={() => setNomineeImage('')}
                        className="p-2 rounded-xl bg-rose-500/15 text-rose-300 border border-rose-400/30"
                        aria-label="Remove portrait"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Conditional Guardian Info + Biography & Strength Meter */}
            {step === 3 && (
              <div className="space-y-5">
                {ageGroup === '8-17' && (
                  <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-5 space-y-4">
                    <div className="flex items-start gap-2.5">
                      <ShieldAlert className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
                      <div>
                        <h3 className="text-sm font-bold text-amber-200">
                          Parent / Legal Guardian Information Required (Ages 8–17)
                        </h3>
                        <p className="text-xs text-amber-200/80">
                          Verified guardian contact details are strictly required for minor
                          nominees aged 8–17.
                        </p>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-medium text-amber-100 mb-1">
                          Guardian Full Name *
                        </label>
                        <input
                          type="text"
                          value={guardianInfo.name}
                          onChange={(e) =>
                            setGuardianInfo({ ...guardianInfo, name: e.target.value })
                          }
                          placeholder="Kavita Rao"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-amber-400/35 text-sm text-slate-100 focus:outline-none focus:border-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-amber-100 mb-1">
                          Relationship *
                        </label>
                        <input
                          type="text"
                          value={guardianInfo.relationship}
                          onChange={(e) =>
                            setGuardianInfo({ ...guardianInfo, relationship: e.target.value })
                          }
                          placeholder="Mother / Father / Legal Guardian"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-amber-400/35 text-sm text-slate-100 focus:outline-none focus:border-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-amber-100 mb-1">
                          Guardian Mobile *
                        </label>
                        <input
                          type="tel"
                          value={guardianInfo.mobile}
                          onChange={(e) =>
                            setGuardianInfo({ ...guardianInfo, mobile: e.target.value })
                          }
                          placeholder="+91 98201 99410"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-amber-400/35 text-sm text-slate-100 focus:outline-none focus:border-amber-300"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-amber-100 mb-1">
                          Guardian Email *
                        </label>
                        <input
                          type="email"
                          value={guardianInfo.email}
                          onChange={(e) =>
                            setGuardianInfo({ ...guardianInfo, email: e.target.value })
                          }
                          placeholder="guardian@example.org"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-amber-400/35 text-sm text-slate-100 focus:outline-none focus:border-amber-300"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-gold-400" />
                      Introduction / Short Biography * (min 30 chars)
                    </label>
                    <span
                      className={`text-[11px] font-mono ${
                        biography.trim().length >= 30 ? 'text-emerald-300' : 'text-slate-400'
                      }`}
                    >
                      {biography.trim().length} / 2500
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={biography}
                    onChange={(e) => setBiography(e.target.value)}
                    placeholder="Describe measurable achievements, community impact, and leadership milestones..."
                    className="w-full px-4 py-3 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100 focus:outline-none focus:border-gold-400 leading-relaxed"
                  />

                  {/* Nomination Strength / Readiness Meter */}
                  <div className="mt-3 rounded-xl bg-obsidian-950/70 border border-white/10 p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">
                        Dossier Readiness Score
                      </span>
                      <span
                        className={`font-mono font-bold ${
                          strengthScore >= 75
                            ? 'text-emerald-300'
                            : strengthScore >= 45
                            ? 'text-gold-300'
                            : 'text-amber-300'
                        }`}
                      >
                        {strengthScore}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-amber-400 via-gold-400 to-emerald-400"
                        style={{ width: `${strengthScore}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Tip: Include concrete numbers (e.g. people reached) and clear action verbs
                      like &ldquo;built&rdquo;, &ldquo;founded&rdquo;, or &ldquo;impact&rdquo;.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: Review & Submit */}
            {step === 4 && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-obsidian-950/80 border border-white/10 p-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-slate-400">Nomination Track</span>
                    <span className="font-semibold text-gold-200">{nominateFor}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-slate-400">Award Category</span>
                    <span className="font-semibold text-slate-100">{selectedAward?.title}</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-slate-400">Nominee</span>
                    <span className="font-semibold text-slate-100">
                      {nomineeName} ({ageGroup})
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <span className="text-slate-400">Contact</span>
                    <span className="text-slate-200 text-xs">
                      {email} &bull; {mobile}
                    </span>
                  </div>
                  {ageGroup === '8-17' && (
                    <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <span className="text-amber-300">Legal Guardian</span>
                      <span className="text-amber-200 text-xs">
                        {guardianInfo.name} ({guardianInfo.relationship}) &bull;{' '}
                        {guardianInfo.email}
                      </span>
                    </div>
                  )}
                  <div>
                    <p className="text-slate-400 text-xs mb-1">
                      Biography Summary (Readiness: {strengthScore}%)
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">{biography}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Wizard Navigation Footer */}
            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border border-white/15 text-slate-300 hover:bg-white/5 disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting || slotsRemaining === 0}
                  className="inline-flex items-center gap-2 px-7 py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 disabled:opacity-50"
                >
                  <Award className="w-4 h-4" />
                  {submitting ? 'Submitting Dossier...' : 'Submit Official Nomination'}
                </button>
              )}
            </div>
          </form>

          {/* Right: Live Digital Nomination Pass */}
          <div className="lg:col-span-5 min-w-0 w-full lg:sticky lg:top-28 space-y-4">
            <NominationPassCard
              nominateFor={nominateFor}
              nomineeName={nomineeName}
              selectedAward={selectedAward}
              ageGroup={ageGroup}
              email={email}
              nomineeImage={nomineeImage}
              guardianName={guardianInfo.name}
              slotsRemaining={slotsRemaining}
            />
          </div>
        </div>
      </div>
    </AmbientBackdrop>
  );
};
