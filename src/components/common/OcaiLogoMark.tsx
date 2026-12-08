import React from 'react';

interface OcaiLogoMarkProps {
  className?: string;
  showTextBelow?: boolean;
}

export const OcaiLogoMark: React.FC<OcaiLogoMarkProps> = ({
  className = 'w-10 h-12',
  showTextBelow = true,
}) => {
  return (
    <div className="inline-flex flex-col items-center justify-center shrink-0">
      <svg
        viewBox="0 0 80 100"
        className={`${className} drop-shadow-[0_4px_12px_rgba(232,163,23,0.45)]`}
        aria-label="OCAI Award Trophy"
      >
        <defs>
          <linearGradient id="ocaiLogoGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAF3DC" />
            <stop offset="40%" stopColor="#F3C64F" />
            <stop offset="80%" stopColor="#E8A317" />
            <stop offset="100%" stopColor="#A67C13" />
          </linearGradient>
        </defs>
        {/* Open Golden Heart Held Aloft */}
        <path
          d="M40 20 C33 9, 20 10, 20 20 C20 28, 29 34, 40 42 C51 34, 60 28, 60 20 C60 10, 47 9, 40 20 Z"
          fill="none"
          stroke="url(#ocaiLogoGold)"
          strokeWidth="4.4"
          strokeLinejoin="round"
        />
        {/* Raised Arms */}
        <path
          d="M25 30 C21 39, 25 49, 33 54 M55 30 C59 39, 55 49, 47 54"
          fill="none"
          stroke="url(#ocaiLogoGold)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Head */}
        <circle cx="40" cy="42" r="4.5" fill="url(#ocaiLogoGold)" />
        {/* Contoured Draped Statuette */}
        <path
          d="M32 53 C34 63, 36 74, 31 85 L49 85 C44 74, 46 63, 48 53 Z"
          fill="url(#ocaiLogoGold)"
        />
        {/* Ruby Play Chest Emblem */}
        <polygon
          points="36.8,56.5 44.2,60.5 36.8,64.5"
          fill="#b91c1c"
          stroke="#f3c64f"
          strokeWidth="0.7"
        />
        {/* Gold Collar + Glossy Black Stepped Pedestal */}
        <rect x="28.5" y="85" width="23" height="3.5" rx="1.2" fill="url(#ocaiLogoGold)" />
        <rect
          x="25"
          y="88.5"
          width="30"
          height="9"
          rx="2"
          fill="#070709"
          stroke="#e8a317"
          strokeWidth="1"
        />
        <rect
          x="22"
          y="96.5"
          width="36"
          height="3.5"
          rx="1.2"
          fill="#070709"
          stroke="#e8a317"
          strokeWidth="0.9"
        />
      </svg>
      {showTextBelow && (
        <span className="font-display text-[9px] font-bold tracking-[0.2em] text-gold-200 leading-none mt-0.5 whitespace-nowrap">
          OCAI AWARDS
        </span>
      )}
    </div>
  );
};
