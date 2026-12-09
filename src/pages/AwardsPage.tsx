import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpRight, Award, CheckCircle2, Search, X } from 'lucide-react';
import { AwardCard3D } from '../components/awards/AwardCard3D';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { awardsApi, extractErrorMessage } from '../services/api';
import type { AwardCategory } from '../types';

export const AwardsPage: React.FC = () => {
  const navigate = useNavigate();
  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [badge, setBadge] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'true' | 'all'>('true');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inspectedAward, setInspectedAward] = useState<AwardCategory | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      awardsApi
        .list({
          search: search.trim() || undefined,
          badge: badge === 'all' ? undefined : badge,
          active: statusFilter,
          limit: 50,
        })
        .then((res) => {
          if (!active) return;
          setAwards(res.data);
          if (res.meta?.badges) setBadges(res.meta.badges);
        })
        .catch((err) => {
          if (active) setError(extractErrorMessage(err));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, badge, statusFilter]);

  return (
    <AmbientBackdrop className="pt-28 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Exhibition Header Banner */}
        <div className="glass-panel rounded-3xl p-6 sm:p-9 space-y-6 gold-border-glow reveal-item">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-gold-300">
                <Award className="w-3.5 h-3.5 text-gold-400" />
                OCAI 2026 Official Registry &bull; {awards.length} Categories
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-50 mt-2">
                Award Categories Exhibition
              </h1>
              <p className="text-sm text-slate-300/90 mt-2 max-w-2xl">
                Explore official OCAI 2026 awards, inspect full eligibility standards, and
                select any open category to pre-populate your nomination pass.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, criteria..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-gold-400/60"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'true' | 'all')}
                className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-obsidian-950/90 border border-white/15 text-sm text-slate-200 focus:outline-none focus:border-gold-400/60"
              >
                <option value="true">Active Only</option>
                <option value="all">Include Archived</option>
              </select>
            </div>
          </div>

          {/* Interactive Discipline Pill Tabs */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setBadge('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                badge === 'all'
                  ? 'bg-gold-400/20 border-gold-400 text-gold-200 shadow-gold'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              All Disciplines
            </button>
            {badges.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBadge(b)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  badge === b
                    ? 'bg-gold-400/20 border-gold-400 text-gold-200 shadow-gold'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/35 p-4 text-sm text-rose-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-72 rounded-2xl glass-panel animate-pulse" />
            ))}
          </div>
        ) : awards.length === 0 ? (
          <div className="glass-panel rounded-3xl p-14 text-center space-y-3">
            <Award className="w-10 h-10 text-gold-400 mx-auto" />
            <h2 className="font-display text-xl font-bold text-slate-100">
              No Categories Match Your Filter
            </h2>
            <p className="text-sm text-slate-400">
              Reset the search bar or switch to Include Archived to view all honors.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {awards.map((award, index) => (
              <AwardCard3D
                key={award._id}
                award={award}
                index={index}
                onInspect={setInspectedAward}
                onNominate={(selected) => navigate(`/nominate?category=${selected._id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Category Full Criteria & Dossier Modal */}
      {inspectedAward && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel rounded-3xl p-7 space-y-5 gold-border-glow relative overflow-hidden">
            <div
              className="absolute top-0 inset-x-0 h-[3px]"
              style={{
                background: `linear-gradient(90deg, transparent, ${inspectedAward.accentColor || '#E8A317'}, transparent)`,
              }}
            />

            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-300">
                  {inspectedAward.badgeLabel} &bull;{' '}
                  {inspectedAward.isActive ? 'Open for 2026' : 'Archived'}
                </span>
                <h2 className="font-display text-2xl font-bold text-slate-50 mt-1">
                  {inspectedAward.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectedAward(null)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                aria-label="Close category modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {inspectedAward.description}
            </p>

            <div className="rounded-2xl bg-obsidian-950/80 border border-gold-400/25 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-300">
                <CheckCircle2 className="w-4 h-4" />
                Official Eligibility Criteria
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {inspectedAward.eligibilityCriteria}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setInspectedAward(null)}
                className="px-4 py-2.5 rounded-xl text-xs border border-white/15 text-slate-300"
              >
                Close
              </button>
              {inspectedAward.isActive && (
                <button
                  type="button"
                  onClick={() => {
                    const target = inspectedAward._id;
                    setInspectedAward(null);
                    navigate(`/nominate?category=${target}`);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold"
                >
                  Nominate in this Category
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AmbientBackdrop>
  );
};
