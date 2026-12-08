import React from 'react';
import { OcaiLogoMark } from './OcaiLogoMark';
import { TiltGlassCard } from './TiltGlassCard';

export const OcaiCrest3D: React.FC<{ subtitle?: string }> = ({
  subtitle = 'OCAI 2026 • OFFICIAL HONOREE PORTAL',
}) => {
  return (
    <TiltGlassCard
      accentColor="#E8A317"
      intensity={14}
      className="rounded-3xl p-6 gold-border-glow"
    >
      <div className="flex items-center gap-5">
        {/* Authentic OCAI Golden Heart-Bearer Trophy Emblem + OCAI AWARDS label */}
        <div className="px-3.5 py-2.5 rounded-2xl bg-gradient-to-br from-ocai-plum via-[#2b0819] to-obsidian-950 border border-gold-400/45 flex items-center justify-center shrink-0 shadow-gold">
          <OcaiLogoMark className="w-12 h-14" showTextBelow={true} />
        </div>

        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold-300">
            {subtitle}
          </p>
          <p className="font-display text-lg font-bold text-slate-50">
            One Creators Asia Impact
          </p>
          <p className="text-xs text-slate-400">
            Impact = Creativity &times; Consistency &times; Community
          </p>
        </div>
      </div>
    </TiltGlassCard>
  );
};
