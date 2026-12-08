import React from 'react';
import { ArrowUpRight, Award, CheckCircle2, Info } from 'lucide-react';
import type { AwardCategory } from '../../types';
import { TiltGlassCard } from '../common/TiltGlassCard';

interface AwardCard3DProps {
  award: AwardCategory;
  onNominate: (award: AwardCategory) => void;
  onInspect?: (award: AwardCategory) => void;
  onHoverAccent?: (color: string | null) => void;
  index?: number;
}

export const AwardCard3D: React.FC<AwardCard3DProps> = ({
  award,
  onNominate,
  onInspect,
  onHoverAccent,
}) => {
  const handleMouseEnter = () => {
    onHoverAccent?.(award.accentColor || '#E8A317');
  };

  return (
    <TiltGlassCard
      accentColor={award.accentColor || '#E8A317'}
      intensity={12}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => onHoverAccent?.(null)}
      className="group rounded-2xl p-6 flex flex-col justify-between reveal-item"
    >
      <div className="flex flex-col justify-between h-full">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest border"
              style={{
                color: award.accentColor || '#F3C64F',
                borderColor: `${award.accentColor || '#E8A317'}44`,
                backgroundColor: `${award.accentColor || '#E8A317'}14`,
              }}
            >
              <Award className="w-3 h-3" />
              {award.badgeLabel}
            </span>

            <span
              className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                award.isActive
                  ? 'text-emerald-300 bg-emerald-500/10 border-emerald-400/25'
                  : 'text-slate-400 bg-slate-500/10 border-slate-500/25'
              }`}
            >
              {award.isActive ? 'Open 2026' : 'Archived'}
            </span>
          </div>

          <div>
            <h3 className="font-display text-xl font-bold text-slate-50 group-hover:text-gold-200 transition-colors leading-snug">
              {award.title}
            </h3>
            <p className="mt-2.5 text-sm text-slate-300/90 leading-relaxed line-clamp-3">
              {award.description}
            </p>
          </div>

          <div className="rounded-xl bg-obsidian-950/65 border border-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-gold-300 mb-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Eligibility Criteria
            </div>
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
              {award.eligibilityCriteria}
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
          {onInspect ? (
            <button
              type="button"
              onClick={() => onInspect(award)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-gold-200 transition-colors"
            >
              <Info className="w-3.5 h-3.5 text-gold-400" />
              Full Criteria
            </button>
          ) : (
            <span className="text-xs text-slate-400">OCAI Cycle 2026</span>
          )}

          <button
            type="button"
            disabled={!award.isActive}
            onClick={() => onNominate(award)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              award.isActive
                ? 'bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 hover:brightness-110 shadow-gold'
                : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
            }`}
          >
            {award.isActive ? 'Nominate Now' : 'Closed'}
            {award.isActive && <ArrowUpRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </TiltGlassCard>
  );
};
