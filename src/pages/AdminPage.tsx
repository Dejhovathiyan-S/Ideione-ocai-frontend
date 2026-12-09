import React, { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  Mail,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  ToggleLeft,
  ToggleRight,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { StatusBadge } from '../components/common/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { adminApi, awardsApi, extractErrorMessage } from '../services/api';
import type {
  AdminDashboardStats,
  AdminUserSummary,
  AwardCategory,
  Nomination,
  NominationStatus,
} from '../types';

type AdminTab = 'overview' | 'nominations' | 'awards' | 'users';

const AnimatedCounter: React.FC<{ value: number }> = ({ value }) => {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const duration = 500;
    const startTime = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      setDisplay(Math.round(elapsed * value));
      if (elapsed < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{display}</>;
};

export const AdminPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [awards, setAwards] = useState<AwardCategory[]>([]);

  // Nominations state
  const [nominations, setNominations] = useState<Nomination[]>([]);
  const [nomTotal, setNomTotal] = useState(0);
  const [nomPage, setNomPage] = useState(1);
  const [nomTotalPages, setNomTotalPages] = useState(1);
  const [nomSearch, setNomSearch] = useState('');
  const [nomStatus, setNomStatus] = useState('all');
  const [nomCategory, setNomCategory] = useState('all');
  const [nomAgeGroup, setNomAgeGroup] = useState('all');
  const [selectedNom, setSelectedNom] = useState<Nomination | null>(null);
  const [blindReview, setBlindReview] = useState(false);
  const [reviewStatus, setReviewStatus] = useState<NominationStatus>('Accepted');
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [scoreInnovation, setScoreInnovation] = useState(8);
  const [scoreImpact, setScoreImpact] = useState(8);
  const [scoreClarity, setScoreClarity] = useState(8);
  const [savingReview, setSavingReview] = useState(false);
  const [exportingCsv, setExportingCsv] = useState(false);
  const [emailPreviewOpen, setEmailPreviewOpen] = useState(false);

  // Command Palette (Ctrl+K / Cmd+K)
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  // Awards modal state
  const [awardModalOpen, setAwardModalOpen] = useState(false);
  const [editingAward, setEditingAward] = useState<AwardCategory | null>(null);
  const [awardForm, setAwardForm] = useState({
    title: '',
    badgeLabel: 'Innovation',
    description: '',
    eligibilityCriteria: '',
    accentColor: '#E8A317',
    displayOrder: 1,
    isActive: true,
  });
  const [savingAward, setSavingAward] = useState(false);

  // Users state
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [usersSearch, setUsersSearch] = useState('');
  const [inspectedUser, setInspectedUser] = useState<{
    user: AdminUserSummary;
    nominations: Nomination[];
  } | null>(null);

  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setPaletteOpen(false);
        setEmailPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const loadDashboardAndAwards = useCallback(async () => {
    try {
      const [dashRes, awardsRes] = await Promise.all([
        adminApi.getDashboard(),
        awardsApi.list({ active: 'all', limit: 100 }),
      ]);
      setStats(dashRes.data);
      setAwards(awardsRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, []);

  const loadNominations = useCallback(async () => {
    try {
      const res = await adminApi.listNominations({
        search: nomSearch.trim() || undefined,
        status: nomStatus === 'all' ? undefined : nomStatus,
        awardCategory: nomCategory === 'all' ? undefined : nomCategory,
        ageGroup: nomAgeGroup === 'all' ? undefined : nomAgeGroup,
        page: nomPage,
        limit: 8,
      });
      setNominations(res.data);
      setNomTotal(res.meta?.total ?? res.data.length);
      setNomTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, [nomSearch, nomStatus, nomCategory, nomAgeGroup, nomPage]);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await adminApi.listUsers({
        search: usersSearch.trim() || undefined,
        page: usersPage,
        limit: 8,
      });
      setUsers(res.data);
      setUsersTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  }, [isAdmin, usersSearch, usersPage]);

  useEffect(() => {
    void loadDashboardAndAwards();
  }, [loadDashboardAndAwards]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadNominations();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadNominations]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const openNominationDrawer = (nom: Nomination) => {
    setSelectedNom(nom);
    setReviewStatus(nom.status);
    setReviewRemarks(nom.adminRemarks || '');
    setScoreInnovation(nom.juryScore?.innovation ?? 8);
    setScoreImpact(nom.juryScore?.impact ?? 8);
    setScoreClarity(nom.juryScore?.clarity ?? 8);
  };

  const compositeScore = Number(
    ((scoreInnovation + scoreImpact + scoreClarity) / 3).toFixed(2)
  );

  const handleSaveReview = async () => {
    if (!selectedNom || !isAdmin) return;
    setSavingReview(true);
    setError('');
    try {
      const res = await adminApi.updateNominationStatus(selectedNom._id, {
        status: reviewStatus,
        adminRemarks: reviewRemarks,
        juryScore: {
          innovation: scoreInnovation,
          impact: scoreImpact,
          clarity: scoreClarity,
        },
      });
      setSelectedNom(res.data);
      showToast(
        `Updated ${res.data.nominationId} to ${res.data.status} (Score: ${res.data.juryScore?.composite}/10)`
      );
      await Promise.all([loadNominations(), loadDashboardAndAwards()]);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingReview(false);
    }
  };

  const handleExportCsv = async () => {
    if (!isAdmin) return;
    setExportingCsv(true);
    setError('');
    try {
      const blob = await adminApi.exportNominationsCsv({
        search: nomSearch.trim() || undefined,
        status: nomStatus === 'all' ? undefined : nomStatus,
        awardCategory: nomCategory === 'all' ? undefined : nomCategory,
        ageGroup: nomAgeGroup === 'all' ? undefined : nomAgeGroup,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ocai-2026-nominations-${nomStatus.toLowerCase()}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Filtered nominations CSV downloaded.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setExportingCsv(false);
    }
  };

  const openCreateAward = () => {
    setEditingAward(null);
    setAwardForm({
      title: '',
      badgeLabel: 'Excellence',
      description: '',
      eligibilityCriteria: '',
      accentColor: '#E8A317',
      displayOrder: awards.length + 1,
      isActive: true,
    });
    setAwardModalOpen(true);
  };

  const openEditAward = (award: AwardCategory) => {
    setEditingAward(award);
    setAwardForm({
      title: award.title,
      badgeLabel: award.badgeLabel,
      description: award.description,
      eligibilityCriteria: award.eligibilityCriteria,
      accentColor: award.accentColor || '#E8A317',
      displayOrder: award.displayOrder || 0,
      isActive: award.isActive,
    });
    setAwardModalOpen(true);
  };

  const handleSaveAward = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSavingAward(true);
    setError('');
    try {
      if (editingAward) {
        await adminApi.updateAward(editingAward._id, awardForm);
        showToast(`Updated "${awardForm.title}"`);
      } else {
        await adminApi.createAward(awardForm);
        showToast(`Created "${awardForm.title}"`);
      }
      setAwardModalOpen(false);
      await loadDashboardAndAwards();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingAward(false);
    }
  };

  const handleToggleAwardActive = async (award: AwardCategory) => {
    if (!isAdmin) return;
    try {
      await adminApi.updateAward(award._id, { isActive: !award.isActive });
      showToast(`${award.title} is now ${!award.isActive ? 'Active' : 'Inactive'}`);
      await loadDashboardAndAwards();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleInspectUser = async (userId: string) => {
    try {
      const res = await adminApi.getUserDetails(userId);
      setInspectedUser(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const runCommandSearchId = () => {
    if (!paletteQuery.trim()) return;
    setActiveTab('nominations');
    setNomSearch(paletteQuery.trim());
    setNomPage(1);
    setPaletteOpen(false);
  };

  const kpis = stats?.kpis;
  const totalForChart = Math.max(1, kpis?.totalNominations || 0);
  const donutCirc = 2 * Math.PI * 36;
  const acceptedLen = kpis ? (kpis.acceptedNominations / totalForChart) * donutCirc : 0;
  const pendingLen = kpis ? (kpis.pendingNominations / totalForChart) * donutCirc : 0;
  const rejectedLen = kpis ? (kpis.rejectedNominations / totalForChart) * donutCirc : 0;

  return (
    <AmbientBackdrop className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-7">
        {/* Header Bar */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 gold-border-glow">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-gold-400">
              <ShieldCheck className="w-4 h-4" />
              Executive Command Center &bull; {user?.role.toUpperCase()}
            </div>
            <h1 className="font-display text-3xl font-bold text-slate-50 mt-1">
              OCAI 2026 Governance Portal
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-obsidian-950/80 border border-gold-400/30 text-gold-200 hover:bg-gold-400/10"
            >
              <Search className="w-3.5 h-3.5" />
              Quick Search
              <kbd className="hidden lg:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/10">
                Ctrl+K
              </kbd>
            </button>

            {(
              [
                { id: 'overview', label: 'Analytics', icon: BarChart3 },
                { id: 'nominations', label: 'Nominations', icon: Award },
                { id: 'awards', label: 'Awards', icon: Plus },
                { id: 'users', label: 'Users', icon: Users },
              ] as Array<{
                id: AdminTab;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }>
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
                    activeTab === tab.id
                      ? 'bg-gold-400/20 border-gold-400 text-gold-200 shadow-gold'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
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

        {/* TAB 1: ANALYTICS OVERVIEW */}
        {activeTab === 'overview' && kpis && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'Registered Users', val: kpis.totalUsers, color: 'text-sky-300', icon: Users, bar: '#38BDF8' },
                { label: 'Total Nominations', val: kpis.totalNominations, color: 'text-gold-200', icon: Award, bar: '#E8A317' },
                { label: 'Pending Review', val: kpis.pendingNominations, color: 'text-amber-300', icon: Clock, bar: '#F59E0B' },
                { label: 'Accepted', val: kpis.acceptedNominations, color: 'text-emerald-300', icon: CheckCircle2, bar: '#10B981' },
                { label: 'Rejected', val: kpis.rejectedNominations, color: 'text-rose-300', icon: XCircle, bar: '#FB7185' },
              ].map((kpi) => {
                const KpiIcon = kpi.icon;
                return (
                  <div key={kpi.label} className="relative glass-panel rounded-2xl p-5 overflow-hidden">
                    <div
                      className="absolute top-0 inset-x-0 h-[2px] opacity-80"
                      style={{ background: `linear-gradient(90deg, transparent, ${kpi.bar}, transparent)` }}
                    />
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] uppercase tracking-wider text-slate-400">{kpi.label}</p>
                      <KpiIcon className={`w-4 h-4 ${kpi.color} opacity-80`} />
                    </div>
                    <p className={`font-display text-3xl font-bold mt-2 ${kpi.color}`}>
                      <AnimatedCounter value={kpi.val} />
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid lg:grid-cols-12 gap-6">
              {/* Status Distribution SVG Donut + Category Breakdown */}
              <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-100">
                      Nomination Status Distribution
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Real-time adjudication breakdown across all 2026 entries
                    </p>
                  </div>

                  {/* SVG Donut Ring */}
                  <div className="flex items-center gap-4">
                    <div className="relative w-20 h-20 shrink-0">
                      <svg viewBox="0 0 96 96" className="w-full h-full -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="36"
                          fill="none"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="10"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="36"
                          fill="none"
                          stroke="#34d399"
                          strokeWidth="10"
                          strokeDasharray={`${acceptedLen} ${donutCirc}`}
                          strokeDashoffset={0}
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="36"
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="10"
                          strokeDasharray={`${pendingLen} ${donutCirc}`}
                          strokeDashoffset={-acceptedLen}
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="36"
                          fill="none"
                          stroke="#fb7185"
                          strokeWidth="10"
                          strokeDasharray={`${rejectedLen} ${donutCirc}`}
                          strokeDashoffset={-(acceptedLen + pendingLen)}
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center font-mono text-xs font-bold text-gold-200">
                        {kpis.totalNominations}
                      </div>
                    </div>

                    <div className="text-[11px] space-y-1 text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        Accepted ({kpis.acceptedNominations})
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                        Pending ({kpis.pendingNominations})
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-rose-400" />
                        Rejected ({kpis.rejectedNominations})
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-4 rounded-full overflow-hidden bg-obsidian-950 border border-white/10 flex">
                  <div
                    className="bg-emerald-400 transition-all duration-500"
                    style={{ width: `${(kpis.acceptedNominations / totalForChart) * 100}%` }}
                    title="Accepted"
                  />
                  <div
                    className="bg-amber-400 transition-all duration-500"
                    style={{ width: `${(kpis.pendingNominations / totalForChart) * 100}%` }}
                    title="Pending"
                  />
                  <div
                    className="bg-rose-400 transition-all duration-500"
                    style={{ width: `${(kpis.rejectedNominations / totalForChart) * 100}%` }}
                    title="Rejected"
                  />
                </div>

                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-300">
                    Submissions by Category
                  </h3>
                  {stats.breakdown.byCategory.map((cat) => (
                    <div key={cat.categoryId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-200 font-medium">{cat.title}</span>
                        <span className="font-mono text-slate-400">
                          {cat.count} ({cat.accepted} accepted)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-obsidian-950 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(cat.count / totalForChart) * 100}%`,
                            backgroundColor: cat.accentColor || '#E8A317',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Age Brackets (Highlighting 8-17 Minor Guardian Entries) & Latest Submissions */}
              <div className="lg:col-span-5 space-y-6">
                <div className="glass-panel rounded-3xl p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-100">
                    Age Bracket Distribution
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    {stats.breakdown.byAgeGroup.map((ag) => {
                      const isMinor = ag.ageGroup === '8-17';
                      return (
                        <div
                          key={ag.ageGroup}
                          className={`rounded-xl p-3.5 border ${
                            isMinor
                              ? 'bg-amber-500/10 border-amber-400/35'
                              : 'bg-obsidian-950/75 border-white/10'
                          }`}
                        >
                          <p
                            className={`text-xs flex items-center justify-between ${
                              isMinor ? 'text-amber-200 font-semibold' : 'text-slate-400'
                            }`}
                          >
                            {ag.ageGroup} yrs
                            {isMinor && <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />}
                          </p>
                          <p className="font-display text-2xl font-bold text-gold-200 mt-1">
                            {ag.count}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="glass-panel rounded-3xl p-6 space-y-3">
                  <h2 className="font-display text-lg font-bold text-slate-100">
                    Latest Submissions
                  </h2>
                  <div className="space-y-2.5">
                    {stats.recentNominations.map((rn) => (
                      <button
                        key={rn._id}
                        type="button"
                        onClick={() => {
                          setActiveTab('nominations');
                          openNominationDrawer(rn);
                        }}
                        className="w-full text-left rounded-xl bg-obsidian-950/70 hover:bg-white/5 border border-white/10 p-3 flex items-center justify-between transition-colors"
                      >
                        <div>
                          <p className="text-xs font-semibold text-slate-100">{rn.nomineeName}</p>
                          <p className="font-mono text-[10px] text-gold-300">{rn.nominationId}</p>
                        </div>
                        <StatusBadge status={rn.status} size="sm" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NOMINATIONS MANAGEMENT (Crisp Master-Detail Split Workspace) */}
        {activeTab === 'nominations' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div
              className={`${
                selectedNom ? 'lg:col-span-6' : 'lg:col-span-12'
              } min-w-0 w-full glass-panel rounded-3xl p-4 sm:p-6 space-y-5 transition-all`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="relative w-full lg:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={nomSearch}
                    onChange={(e) => {
                      setNomPage(1);
                      setNomSearch(e.target.value);
                    }}
                    placeholder="Search ID, nominee, email..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-100 focus:outline-none focus:border-gold-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap items-center gap-2 w-full lg:w-auto">
                  <select
                    value={nomStatus}
                    onChange={(e) => {
                      setNomPage(1);
                      setNomStatus(e.target.value);
                    }}
                    className="w-full sm:w-auto px-3 py-2 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-200"
                  >
                    <option value="all">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  <select
                    value={nomCategory}
                    onChange={(e) => {
                      setNomPage(1);
                      setNomCategory(e.target.value);
                    }}
                    className="w-full sm:w-auto lg:max-w-[180px] px-3 py-2 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-200"
                  >
                    <option value="all">All Categories</option>
                    {awards.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.title}
                      </option>
                    ))}
                  </select>

                  <select
                    value={nomAgeGroup}
                    onChange={(e) => {
                      setNomPage(1);
                      setNomAgeGroup(e.target.value);
                    }}
                    className="w-full sm:w-auto px-3 py-2 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-200"
                  >
                    <option value="all">All Ages</option>
                    <option value="8-17">8–17 yrs (Guardian)</option>
                    <option value="18-25">18–25 yrs</option>
                    <option value="26-40">26–40 yrs</option>
                    <option value="41+">41+ yrs</option>
                  </select>

                  <button
                    type="button"
                    disabled={exportingCsv}
                    onClick={handleExportCsv}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {exportingCsv ? 'Exporting...' : 'Export CSV'}
                  </button>
                </div>
              </div>

              {/* Mobile Card View (< md) */}
              <div className="md:hidden space-y-3">
                {nominations.map((nom) => {
                  const isActive = selectedNom?._id === nom._id;
                  return (
                    <div
                      key={nom._id}
                      onClick={() => openNominationDrawer(nom)}
                      className={`rounded-2xl p-4 border space-y-2.5 cursor-pointer transition-all ${
                        isActive
                          ? 'bg-gold-400/10 border-gold-400/50'
                          : 'bg-obsidian-950/75 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-gold-200 font-semibold">
                          {nom.nominationId}
                        </span>
                        <StatusBadge status={nom.status} size="sm" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-100">{nom.nomineeName}</p>
                        <p className="text-[11px] text-slate-400 break-all">
                          {nom.ageGroup} yrs &bull; {nom.email}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-300 pt-1 border-t border-white/10">
                        <span className="truncate">
                          {typeof nom.awardCategory === 'object' ? nom.awardCategory.title : '—'}
                        </span>
                        <span className="font-mono shrink-0 text-gold-300">
                          {nom.juryScore ? `${nom.juryScore.composite}/10` : '—'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openNominationDrawer(nom);
                        }}
                        className={`w-full py-2 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 ${
                          isActive
                            ? 'bg-gold-400 text-obsidian-950 border-gold-300'
                            : 'bg-gold-400/15 text-gold-200 border-gold-400/30'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isActive ? 'Viewing Dossier' : 'Inspect Dossier'}
                      </button>
                    </div>
                  );
                })}
                {nominations.length === 0 && (
                  <p className="py-8 text-center text-xs text-slate-400">
                    No nominations match the selected filters.
                  </p>
                )}
              </div>

              {/* Tablet & Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-3">Nomination ID</th>
                      <th className="py-3 px-3">Nominee</th>
                      {!selectedNom && <th className="py-3 px-3">Category</th>}
                      {!selectedNom && <th className="py-3 px-3">Score</th>}
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {nominations.map((nom) => {
                      const isActive = selectedNom?._id === nom._id;
                      return (
                        <tr
                          key={nom._id}
                          onClick={() => openNominationDrawer(nom)}
                          className={`cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-gold-400/10 ring-1 ring-inset ring-gold-400/40'
                              : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <td className="py-3.5 px-3 font-mono text-gold-200 font-semibold whitespace-nowrap">
                            {nom.nominationId}
                          </td>
                          <td className="py-3.5 px-3">
                            <p className="font-semibold text-slate-100">{nom.nomineeName}</p>
                            <p className="text-slate-400 text-[11px]">
                              {nom.ageGroup} yrs &bull; {nom.email}
                            </p>
                          </td>
                          {!selectedNom && (
                            <td className="py-3.5 px-3 text-slate-200">
                              {typeof nom.awardCategory === 'object'
                                ? nom.awardCategory.title
                                : '—'}
                            </td>
                          )}
                          {!selectedNom && (
                            <td className="py-3.5 px-3 font-mono text-slate-300">
                              {nom.juryScore ? `${nom.juryScore.composite}/10` : '—'}
                            </td>
                          )}
                          <td className="py-3.5 px-3">
                            <StatusBadge status={nom.status} size="sm" />
                          </td>
                          <td className="py-3.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openNominationDrawer(nom);
                              }}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-semibold ${
                                isActive
                                  ? 'bg-gold-400 text-obsidian-950 border-gold-300'
                                  : 'bg-gold-400/15 hover:bg-gold-400/25 text-gold-200 border-gold-400/30'
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {isActive ? 'Viewing' : 'Inspect'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {nominations.length === 0 && (
                      <tr>
                        <td
                          colSpan={selectedNom ? 4 : 6}
                          className="py-10 text-center text-slate-400"
                        >
                          No nominations match the selected filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                <span>
                  Showing page {nomPage} of {nomTotalPages} ({nomTotal} total records)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={nomPage <= 1}
                    onClick={() => setNomPage((p) => Math.max(1, p - 1))}
                    className="p-2 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={nomPage >= nomTotalPages}
                    onClick={() => setNomPage((p) => Math.min(nomTotalPages, p + 1))}
                    className="p-2 rounded-lg border border-white/10 hover:bg-white/5 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* RIGHT PANE: CRISP EXECUTIVE NOMINATION DOSSIER (Zero blur, sits cleanly below navbar) */}
            {selectedNom && (
              <div className="lg:col-span-6 min-w-0 w-full glass-panel rounded-3xl p-4 sm:p-7 space-y-5 gold-border-glow lg:sticky lg:top-28">
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="font-mono text-xs text-gold-300 font-bold">
                      {selectedNom.nominationId}
                    </span>
                    <h2 className="font-display text-2xl font-bold text-slate-50">
                      {blindReview ? '[MASKED — BLIND REVIEW]' : selectedNom.nomineeName}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setBlindReview((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                        blindReview
                          ? 'bg-gold-400/20 border-gold-400 text-gold-200'
                          : 'bg-white/5 border-white/15 text-slate-300'
                      }`}
                    >
                      {blindReview ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                      {blindReview ? 'Blind Mode On' : 'Blind Review'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedNom(null)}
                      aria-label="Close dossier panel"
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Current Status</span>
                    <StatusBadge status={selectedNom.status} />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Award Category</span>
                    <span className="font-semibold text-gold-200 text-right">
                      {typeof selectedNom.awardCategory === 'object'
                        ? selectedNom.awardCategory.title
                        : '—'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Age Bracket</span>
                    <span className="text-slate-200">{selectedNom.ageGroup} yrs</span>
                  </div>
                  {!blindReview && (
                    <>
                      {selectedNom.nomineeImage && (
                        <div className="flex items-center gap-3 pb-2">
                          <img
                            src={selectedNom.nomineeImage}
                            alt={selectedNom.nomineeName}
                            className="w-16 h-16 rounded-2xl object-cover border border-gold-400/50"
                          />
                          <div className="text-[11px] text-slate-300">
                            <p className="font-semibold text-gold-200">
                              Nominee Portrait Attached
                            </p>
                            <p className="text-slate-400">
                              Uploaded by:{' '}
                              {typeof selectedNom.submittedBy === 'object'
                                ? `${selectedNom.submittedBy.name} (${selectedNom.submittedBy.email})`
                                : 'Registered Submitter'}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-400 shrink-0">Track &amp; Contact</span>
                        <span className="text-slate-200 text-right">
                          {selectedNom.nominateFor} &bull; {selectedNom.email} &bull;{' '}
                          {selectedNom.mobile}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Social Media Profile</span>
                        <a
                          href={selectedNom.socialMediaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-gold-300 hover:underline inline-flex items-center gap-1"
                        >
                          Open Link <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </>
                  )}
                </div>

                {!blindReview &&
                  selectedNom.ageGroup === '8-17' &&
                  selectedNom.guardianInfo && (
                    <div className="rounded-2xl bg-amber-500/10 border border-amber-400/35 p-4 space-y-1.5 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-amber-200">
                        <ShieldAlert className="w-4 h-4" />
                        Parent / Legal Guardian Details (8–17 Minor)
                      </div>
                      <p className="text-amber-100">
                        {selectedNom.guardianInfo.name} ({selectedNom.guardianInfo.relationship})
                      </p>
                      <p className="text-amber-200/80">
                        {selectedNom.guardianInfo.email} &bull; {selectedNom.guardianInfo.mobile}
                      </p>
                    </div>
                  )}

                <div className="rounded-2xl bg-obsidian-950/80 border border-white/10 p-4 space-y-1.5">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Nominee Introduction / Biography
                  </p>
                  <p className="text-xs text-slate-200 leading-relaxed">{selectedNom.biography}</p>
                </div>

                <div className="rounded-2xl bg-obsidian-950/60 border border-gold-400/20 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-bold text-gold-200 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4" />
                      Evaluation Scorecard &amp; Adjudication
                    </h3>
                    <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-gold-400/15 text-gold-200">
                      Composite: {compositeScore}/10
                    </span>
                  </div>

                  {/* 3 Rubric Sliders */}
                  <div className="space-y-3 bg-obsidian-950/80 rounded-xl p-3.5 border border-white/10 text-xs">
                    {[
                      { label: 'Innovation', val: scoreInnovation, set: setScoreInnovation },
                      { label: 'Impact', val: scoreImpact, set: setScoreImpact },
                      { label: 'Clarity', val: scoreClarity, set: setScoreClarity },
                    ].map((slider) => (
                      <div key={slider.label} className="space-y-1">
                        <div className="flex justify-between">
                          <span className="text-slate-300">{slider.label}</span>
                          <span className="font-mono text-gold-300 font-bold">{slider.val}/10</span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={10}
                          step={1}
                          value={slider.val}
                          onChange={(e) => slider.set(Number(e.target.value))}
                          className="w-full accent-amber-400"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { status: 'Pending' as const, icon: Clock },
                        { status: 'Accepted' as const, icon: CheckCircle2 },
                        { status: 'Rejected' as const, icon: XCircle },
                      ]
                    ).map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.status}
                          type="button"
                          onClick={() => setReviewStatus(item.status)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all ${
                            reviewStatus === item.status
                              ? 'bg-gold-400/20 border-gold-400 text-gold-100'
                              : 'bg-obsidian-950 border-white/10 text-slate-300'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {item.status}
                        </button>
                      );
                    })}
                  </div>

                  <div>
                    <label className="block text-xs text-slate-300 mb-1.5">Admin Remarks</label>
                    <textarea
                      rows={3}
                      value={reviewRemarks}
                      onChange={(e) => setReviewRemarks(e.target.value)}
                      placeholder="Provide feedback or shortlist justification..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-100 focus:outline-none focus:border-gold-400"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={savingReview}
                      onClick={handleSaveReview}
                      className="flex-1 py-3 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 disabled:opacity-50"
                    >
                      {savingReview ? 'Saving Decision...' : 'Save Score & Status'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmailPreviewOpen(true)}
                      className="px-4 py-3 rounded-xl text-xs font-semibold border border-white/15 text-slate-200 hover:bg-white/5 inline-flex items-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5 text-gold-400" />
                      Preview Email
                    </button>
                  </div>
                </div>

                {/* Audit Trail Vertical Timeline */}
                {selectedNom.auditTrail && selectedNom.auditTrail.length > 0 && (
                  <div className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 space-y-3">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gold-300 flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5" />
                      Adjudication Audit Trail
                    </h3>
                    <div className="space-y-3 pl-3 border-l border-gold-400/30">
                      {selectedNom.auditTrail.map((entry, idx) => (
                        <div key={`${entry.timestamp}-${idx}`} className="relative pl-3 text-xs">
                          <span className="absolute -left-[17px] top-1.5 w-2 h-2 rounded-full bg-gold-400" />
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-100">{entry.status}</span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {new Date(entry.timestamp).toLocaleString()}
                            </span>
                          </div>
                          {entry.remarks && (
                            <p className="text-[11px] text-slate-300 mt-0.5">{entry.remarks}</p>
                          )}
                          {typeof entry.changedBy === 'object' && entry.changedBy?.name && (
                            <p className="text-[10px] text-gold-300/80 mt-0.5">
                              By {entry.changedBy.name} ({entry.changedBy.role || 'admin'})
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AWARD MANAGEMENT */}
        {activeTab === 'awards' && isAdmin && (
          <div className="space-y-5">
            <div className="flex justify-between items-center">
              <h2 className="font-display text-xl font-bold text-slate-100">
                Manage OCAI 2026 Award Categories
              </h2>
              <button
                type="button"
                onClick={openCreateAward}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
              >
                <Plus className="w-4 h-4" />
                Create Award Category
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              {awards.map((award) => (
                <div key={award._id} className="glass-panel rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-gold-300 font-semibold">
                        {award.badgeLabel}
                      </span>
                      <h3 className="font-display text-lg font-bold text-slate-50">
                        {award.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleAwardActive(award)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                        award.isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                          : 'bg-slate-500/15 text-slate-400 border-slate-500/30'
                      }`}
                    >
                      {award.isActive ? (
                        <ToggleRight className="w-4 h-4" />
                      ) : (
                        <ToggleLeft className="w-4 h-4" />
                      )}
                      {award.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{award.description}</p>
                  <div className="rounded-xl bg-obsidian-950/70 border border-white/10 p-3 text-xs text-slate-400">
                    <strong className="text-gold-300">Eligibility:</strong>{' '}
                    {award.eligibilityCriteria}
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => openEditAward(award)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-white/15 text-slate-200 hover:bg-white/5"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-gold-400" />
                      Edit Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: USER MANAGEMENT (Crisp Master-Detail Split Workspace) */}
        {activeTab === 'users' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div
              className={`${
                inspectedUser ? 'lg:col-span-6' : 'lg:col-span-12'
              } min-w-0 w-full glass-panel rounded-3xl p-4 sm:p-6 space-y-5 transition-all`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-100">
                  Registered Users &amp; Associated Nominations
                </h2>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={usersSearch}
                    onChange={(e) => {
                      setUsersPage(1);
                      setUsersSearch(e.target.value);
                    }}
                    placeholder="Search user name, email..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-100 focus:outline-none focus:border-gold-400"
                  />
                </div>
              </div>

              {/* Mobile User Card View (< md) */}
              <div className="md:hidden space-y-3">
                {users.map((u) => {
                  const isActive = inspectedUser?.user._id === u._id;
                  return (
                    <div
                      key={u._id}
                      onClick={() => handleInspectUser(u._id)}
                      className={`rounded-2xl p-4 border space-y-2.5 cursor-pointer transition-all ${
                        isActive
                          ? 'bg-gold-400/10 border-gold-400/50'
                          : 'bg-obsidian-950/75 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-100">{u.name}</p>
                        <span className="px-2.5 py-0.5 rounded-full bg-gold-400/15 text-gold-200 uppercase text-[10px] font-bold">
                          {u.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 break-all">{u.email}</p>
                      <p className="text-[11px] text-slate-400">{u.mobile}</p>
                      <p className="text-xs font-mono text-slate-200 pt-1 border-t border-white/10">
                        {u.nominationStats.total} nominations ({u.nominationStats.accepted} accepted)
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInspectUser(u._id);
                        }}
                        className={`w-full py-2 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 ${
                          isActive
                            ? 'bg-gold-400 text-obsidian-950 border-gold-300'
                            : 'bg-white/5 text-slate-200 border-white/15'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5 text-gold-400" />
                        {isActive ? 'Viewing Profile' : 'View Profile'}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Tablet & Desktop Table (>= md) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-slate-400 uppercase tracking-wider">
                      <th className="py-3 px-3">Name</th>
                      <th className="py-3 px-3">Email / Mobile</th>
                      <th className="py-3 px-3">Role</th>
                      {!inspectedUser && <th className="py-3 px-3">Nominations</th>}
                      <th className="py-3 px-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((u) => {
                      const isActive = inspectedUser?.user._id === u._id;
                      return (
                        <tr
                          key={u._id}
                          onClick={() => handleInspectUser(u._id)}
                          className={`cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-gold-400/10 ring-1 ring-inset ring-gold-400/40'
                              : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <td className="py-3.5 px-3">
                            <p className="font-semibold text-slate-100">{u.name}</p>
                            <p className="text-[11px] text-slate-400">{u.organization || '—'}</p>
                          </td>
                          <td className="py-3.5 px-3">
                            <p className="text-slate-200">{u.email}</p>
                            <p className="text-[11px] text-slate-400">{u.mobile}</p>
                          </td>
                          <td className="py-3.5 px-3">
                            <span className="px-2.5 py-0.5 rounded-full bg-gold-400/15 text-gold-200 uppercase text-[10px] font-bold">
                              {u.role}
                            </span>
                          </td>
                          {!inspectedUser && (
                            <td className="py-3.5 px-3 font-mono text-slate-200">
                              {u.nominationStats.total} total ({u.nominationStats.accepted} accepted)
                            </td>
                          )}
                          <td className="py-3.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleInspectUser(u._id);
                              }}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border font-semibold ${
                                isActive
                                  ? 'bg-gold-400 text-obsidian-950 border-gold-300'
                                  : 'bg-white/5 hover:bg-gold-400/20 border-white/15 text-slate-200'
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5 text-gold-400" />
                              {isActive ? 'Viewing' : 'View Profile'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                <span>
                  Page {usersPage} of {usersTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={usersPage <= 1}
                    onClick={() => setUsersPage((p) => Math.max(1, p - 1))}
                    className="p-2 rounded-lg border border-white/10 disabled:opacity-40"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={usersPage >= usersTotalPages}
                    onClick={() => setUsersPage((p) => Math.min(usersTotalPages, p + 1))}
                    className="p-2 rounded-lg border border-white/10 disabled:opacity-40"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {inspectedUser && (
              <div className="lg:col-span-6 min-w-0 w-full glass-panel rounded-3xl p-4 sm:p-6 space-y-5 gold-border-glow lg:sticky lg:top-28">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gold-400">
                      {inspectedUser.user.role}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-50">
                      {inspectedUser.user.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedUser(null)}
                    aria-label="Close user details panel"
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="rounded-2xl bg-obsidian-950/80 border border-white/10 p-4 text-xs space-y-1.5 text-slate-300">
                  <p>
                    <strong className="text-slate-400">Email:</strong> {inspectedUser.user.email}
                  </p>
                  <p>
                    <strong className="text-slate-400">Mobile:</strong> {inspectedUser.user.mobile}
                  </p>
                  <p>
                    <strong className="text-slate-400">Organization:</strong>{' '}
                    {inspectedUser.user.organization || '—'}
                  </p>
                </div>

                <div className="space-y-3">
                  <h3 className="font-display text-base font-bold text-gold-200">
                    Associated Nominations ({inspectedUser.nominations.length})
                  </h3>
                  {inspectedUser.nominations.length === 0 ? (
                    <p className="text-xs text-slate-400">No nominations submitted yet.</p>
                  ) : (
                    inspectedUser.nominations.map((nom) => (
                      <div
                        key={nom._id}
                        className="rounded-2xl bg-obsidian-950/75 border border-white/10 p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs text-gold-300">
                            {nom.nominationId}
                          </span>
                          <StatusBadge status={nom.status} size="sm" />
                        </div>
                        <p className="text-sm font-semibold text-slate-100">{nom.nomineeName}</p>
                        <p className="text-xs text-slate-400">
                          {typeof nom.awardCategory === 'object' ? nom.awardCategory.title : '—'}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AUTOMATED NOTIFICATION EMAIL PREVIEW MODAL */}
      {emailPreviewOpen && selectedNom && (
        <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel rounded-3xl p-6 space-y-4 gold-border-glow">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-gold-200">
                <Mail className="w-4 h-4" />
                Automated Notification Email Preview
              </div>
              <button
                type="button"
                onClick={() => setEmailPreviewOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-ocai-ivory text-slate-900 p-5 text-xs space-y-3">
              <p className="border-b border-slate-200 pb-2">
                <strong>To:</strong> {selectedNom.email}
                <br />
                <strong>Subject:</strong> OCAI Awards 2026 Update — {selectedNom.nominationId} (
                {reviewStatus})
              </p>
              <p>Dear {selectedNom.nomineeName},</p>
              <p>
                Your nomination (<strong>{selectedNom.nominationId}</strong>) for{' '}
                <strong>
                  {typeof selectedNom.awardCategory === 'object'
                    ? selectedNom.awardCategory.title
                    : 'OCAI 2026 Award'}
                </strong>{' '}
                has been updated to status: <strong>{reviewStatus}</strong>.
              </p>
              <p>
                <strong>Jury Composite Score:</strong> {compositeScore} / 10
              </p>
              {reviewRemarks && (
                <p className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <strong>Panel Remarks:</strong> {reviewRemarks}
                </p>
              )}
              <p className="text-slate-600 pt-2">
                Verify anytime at: {window.location.origin}/verify/{selectedNom.nominationId}
              </p>
            </div>

            <p className="text-[11px] text-slate-400">
              Preview only — no external SMTP dispatch is triggered in local/assessment mode.
            </p>
          </div>
        </div>
      )}

      {/* SPOTLIGHT COMMAND PALETTE (Cmd+K / Ctrl+K) */}
      {paletteOpen && (
        <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-start justify-center pt-28 p-4">
          <div className="w-full max-w-lg glass-panel rounded-2xl overflow-hidden gold-border-glow">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10">
              <Search className="w-4 h-4 text-gold-300" />
              <input
                type="text"
                autoFocus
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') runCommandSearchId();
                }}
                placeholder="Type Nomination ID (e.g. OCAI-2026-000001) & press Enter..."
                className="flex-1 bg-transparent text-sm text-slate-100 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setPaletteOpen(false)}
                className="px-2.5 py-1 rounded-lg bg-white/5 text-xs text-slate-300 hover:text-slate-100"
              >
                Close
              </button>
            </div>

            <div className="p-2 space-y-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('nominations');
                  setNomAgeGroup('8-17');
                  setNomPage(1);
                  setPaletteOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-gold-400/15 text-slate-200 flex items-center justify-between"
              >
                <span>Filter 8–17 Minor Guardian Nominations</span>
                <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('nominations');
                  setNomStatus('Pending');
                  setNomPage(1);
                  setPaletteOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-gold-400/15 text-slate-200 flex items-center justify-between"
              >
                <span>Filter Pending Review Queue</span>
                <Clock className="w-3.5 h-3.5 text-amber-300" />
              </button>
              {isAdmin && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('awards');
                      setPaletteOpen(false);
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-gold-400/15 text-slate-200 flex items-center justify-between"
                  >
                    <span>Jump to Award Management</span>
                    <Award className="w-3.5 h-3.5 text-gold-300" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaletteOpen(false);
                      void handleExportCsv();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-gold-400/15 text-slate-200 flex items-center justify-between"
                  >
                    <span>Export Filtered Nominations CSV</span>
                    <Download className="w-3.5 h-3.5 text-emerald-300" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* AWARD CREATE/EDIT MODAL */}
      {awardModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveAward}
            className="w-full max-w-lg glass-panel rounded-3xl p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-slate-50">
                {editingAward ? 'Edit Award Category' : 'Create Award Category'}
              </h2>
              <button
                type="button"
                onClick={() => setAwardModalOpen(false)}
                className="p-2 rounded-xl bg-white/5 text-slate-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Award Title *</label>
              <input
                type="text"
                required
                value={awardForm.title}
                onChange={(e) => setAwardForm({ ...awardForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">Discipline Badge *</label>
                <input
                  type="text"
                  required
                  value={awardForm.badgeLabel}
                  onChange={(e) => setAwardForm({ ...awardForm, badgeLabel: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-sm text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">Accent Color</label>
                <input
                  type="color"
                  value={awardForm.accentColor}
                  onChange={(e) => setAwardForm({ ...awardForm, accentColor: e.target.value })}
                  className="w-full h-10 rounded-xl bg-obsidian-950 border border-white/15 px-1"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Description *</label>
              <textarea
                rows={3}
                required
                minLength={15}
                value={awardForm.description}
                onChange={(e) => setAwardForm({ ...awardForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">Eligibility Criteria *</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={awardForm.eligibilityCriteria}
                onChange={(e) =>
                  setAwardForm({ ...awardForm, eligibilityCriteria: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-white/15 text-xs text-slate-100"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setAwardModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs border border-white/15 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingAward}
                className="px-6 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
              >
                {savingAward ? 'Saving...' : 'Save Category'}
              </button>
            </div>
          </form>
        </div>
      )}

    </AmbientBackdrop>
  );
};
