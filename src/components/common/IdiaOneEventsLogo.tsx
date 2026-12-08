import React from 'react';

interface IdiaOneEventsLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
  className?: string;
}

const HEIGHT_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-7 w-auto',
  md: 'h-10 w-auto',
  lg: 'h-14 w-auto',
};

/**
 * Exact pure-vector recreation of the IO IdiaOne Events™ mark (transparent background, no white box).
 */
export const IdiaOneEventsLogo: React.FC<IdiaOneEventsLogoProps> = ({
  size = 'md',
  variant = 'dark',
  className = '',
}) => {
  const isDark = variant === 'dark';
  const shieldFill = isDark ? '#5B1435' : '#4B0E29';
  const shieldStroke = isDark ? '#E8A317' : 'none';
  const bulbCutout = isDark ? '#FAF7F2' : '#FAF7F2';
  const textPrimary = isDark ? '#FAF7F2' : '#4B0E29';
  const accentGold = isDark ? '#F3B229' : '#DF8716';

  return (
    <svg
      viewBox="0 0 216 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="IO IdiaOne Events"
      className={`select-none shrink-0 ${HEIGHT_CLASSES[size]} ${className}`}
    >
      {/* Clean Lightbulb Interior Glow confined strictly inside shield arch */}
      <path
        d="M50 22 C37.2 22 27.2 31.8 27.2 44.2 C27.2 52.4 31.8 59.5 38.2 63.8 C40.1 65.1 41.2 67.2 41.2 69.6 V73.5 H58.8 V69.6 C58.8 67.2 59.9 65.1 61.8 63.8 C68.2 59.5 72.8 52.4 72.8 44.2 C72.8 31.8 62.8 22 50 22 Z"
        fill={bulbCutout}
      />

      {/* Plum Outer Shield with open lower neck (exact silhouette of IO mark) */}
      <path
        d="M46 6 C48.5 4.6 51.5 4.6 54 6 L84 23.2 C86.5 24.6 88 27.3 88 30.2 V62.8 C88 65.7 86.5 68.4 84 69.8 L60.2 83.4 C59.4 83.8 58.8 83.3 58.8 82.4 V70.2 C58.8 67.5 60.2 65.3 62.4 63.8 C68.8 59.5 73 52.3 73 44 C73 31.4 62.7 21.4 50 21.4 C37.3 21.4 27 31.4 27 44 C27 52.3 31.2 59.5 37.6 63.8 C39.8 65.3 41.2 67.5 41.2 70.2 V82.4 C41.2 83.3 40.6 83.8 39.8 83.4 L16 69.8 C13.5 68.4 12 65.7 12 62.8 V30.2 C12 27.3 13.5 24.6 16 23.2 Z"
        fill={shieldFill}
        stroke={shieldStroke}
        strokeWidth={isDark ? 1.5 : 0}
        strokeLinejoin="round"
      />

      {/* Saffron Gold 'i' Dot & Rounded Pill Stem */}
      <circle cx="50" cy="40.5" r="5.6" fill={accentGold} />
      <rect x="44.8" y="49.5" width="10.4" height="36" rx="5.2" fill={accentGold} />

      {/* Right Brand Typography: Geometric IO™ / IdiaOne / Events */}
      <rect x="104" y="12.5" width="8.5" height="31" rx="1" fill={textPrimary} />
      <circle cx="136.5" cy="28" r="12.2" stroke={textPrimary} strokeWidth="8" fill="none" />
      <text
        x="159"
        y="19"
        fill={textPrimary}
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="700"
        fontSize="8.5"
      >
        TM
      </text>
      <text
        x="104"
        y="64"
        fill={textPrimary}
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="500"
        fontSize="20.5"
        letterSpacing="0.2"
      >
        IdiaOne
      </text>
      <text
        x="104"
        y="84"
        fill={accentGold}
        fontFamily="Inter, system-ui, -apple-system, sans-serif"
        fontWeight="500"
        fontSize="20.5"
        letterSpacing="0.3"
      >
        Events
      </text>
    </svg>
  );
};
