import React from 'react';
import { IdiaOneEventsLogo } from './IdiaOneEventsLogo';

interface PartnerLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

/** Co-Presenter: Peakstars™ (`peakstars.in`) */
export const PeakstarsLogo: React.FC<PartnerLogoProps> = ({
  variant = 'dark',
  className = 'h-8 w-auto',
}) => {
  const text = variant === 'dark' ? '#FAF7F2' : '#1E1118';
  const accent = '#F3B229';
  return (
    <svg viewBox="0 0 185 44" fill="none" className={`select-none ${className}`} role="img" aria-label="Peakstars">
      {/* Dual mountain peak + star spark emblem */}
      <path d="M8 33 L18.5 13 L26 26 L31 19 L40 33 H8 Z" stroke={accent} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M25 6 L26.6 10.2 L31 11.8 L26.6 13.4 L25 17.6 L23.4 13.4 L19 11.8 L23.4 10.2 Z" fill={accent} />
      <text x="48" y="30" fill={text} fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="22" letterSpacing="-0.5">
        peakstars
      </text>
      <text x="157" y="18" fill={accent} fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="8">
        TM
      </text>
    </svg>
  );
};

/** Technology Partner: IO IdiaOne Labs (`idiaone.com`) */
export const IdiaOneLabsLogo: React.FC<PartnerLogoProps> = ({
  variant = 'dark',
  className = 'h-8 w-auto',
}) => {
  const isDark = variant === 'dark';
  const shieldFill = isDark ? '#5B1435' : '#4B0E29';
  const text = isDark ? '#FAF7F2' : '#1E1118';
  const accent = isDark ? '#F3B229' : '#DF8716';
  return (
    <svg viewBox="0 0 192 52" fill="none" className={`select-none ${className}`} role="img" aria-label="IO IdiaOne Labs">
      {/* Compact IO Hexagon Shield */}
      <path
        d="M25 7 C18.5 7 13.5 12 13.5 18.2 C13.5 22.3 15.8 25.8 19 28 V33 H31 V28 C34.2 25.8 36.5 22.3 36.5 18.2 C36.5 12 31.5 7 25 7 Z"
        fill="#FAF7F2"
      />
      <path
        d="M23.5 3 C24.5 2.4 25.5 2.4 26.5 3 L42 11.8 C43.2 12.5 44 13.8 44 15.2 V31.8 C44 33.2 43.2 34.5 42 35.2 L30.2 42 V35.2 C30.2 33.8 30.9 32.6 32 31.8 C35.2 29.6 37 26.1 37 22 C37 15.8 31.8 11 25 11 C18.2 11 13 15.8 13 22 C13 26.1 14.8 29.6 18 31.8 C19.1 32.6 19.8 33.8 19.8 35.2 V42 L8 35.2 C6.8 34.5 6 33.2 6 31.8 V15.2 C6 13.8 6.8 12.5 8 11.8 Z"
        fill={shieldFill}
        stroke={isDark ? '#E8A317' : 'none'}
        strokeWidth={isDark ? 1.2 : 0}
      />
      <circle cx="25" cy="19.5" r="2.8" fill={accent} />
      <rect x="22.4" y="24" width="5.2" height="19" rx="2.6" fill={accent} />
      <text x="53" y="25" fill={text} fontFamily="Inter, system-ui, sans-serif" fontWeight="900" fontSize="18">
        IO
      </text>
      <text x="53" y="40" fill={text} fontFamily="Inter, system-ui, sans-serif" fontWeight="600" fontSize="12.5">
        IdiaOne{' '}
        <tspan fill={accent}>Labs</tspan>
      </text>
    </svg>
  );
};

/** Ecosystem Partner: Blinkspot (`blinkspot.in`) */
export const BlinkspotLogo: React.FC<PartnerLogoProps> = ({
  variant = 'dark',
  className = 'h-7 w-auto',
}) => {
  const text = variant === 'dark' ? '#FAF7F2' : '#1E1118';
  const stroke = variant === 'dark' ? '#F3B229' : '#1E1118';
  return (
    <svg viewBox="0 0 175 44" fill="none" className={`select-none ${className}`} role="img" aria-label="Blinkspot">
      <rect
        x="22"
        y="7"
        width="21"
        height="21"
        rx="4"
        transform="rotate(45 22 7)"
        stroke={stroke}
        strokeWidth="3"
      />
      <circle cx="22" cy="22" r="4.2" fill="#F3B229" />
      <text x="46" y="29" fill={text} fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="22" letterSpacing="-0.5">
        blinkspot
      </text>
    </svg>
  );
};

/** Beverage Partner: Wowarth */
export const WowarthLogo: React.FC<PartnerLogoProps> = ({
  className = 'h-8 w-auto',
}) => {
  return (
    <svg viewBox="0 0 164 46" fill="none" className={`select-none ${className}`} role="img" aria-label="Wowarth">
      <path
        d="M8 14 C28 6 58 10 86 12 C116 14 140 8 156 12 L152 34 C128 38 96 34 68 35 C40 36 20 39 10 34 Z"
        fill="#D62828"
        stroke="#F3C64F"
        strokeWidth="1.2"
      />
      <text
        x="82"
        y="29"
        textAnchor="middle"
        fill="#FAF7F2"
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight="900"
        fontSize="19"
        letterSpacing="0.5"
      >
        wowarth
      </text>
    </svg>
  );
};

/** Hydration Partner: ZeroThirst (`zerothirst.in`) */
export const ZeroThirstLogo: React.FC<PartnerLogoProps> = ({
  variant = 'dark',
  className = 'h-7 w-auto',
}) => {
  const zeroFill = variant === 'dark' ? '#FAF7F2' : '#4B0E29';
  return (
    <svg viewBox="0 0 176 44" fill="none" className={`select-none ${className}`} role="img" aria-label="ZeroThirst">
      {/* Water droplet mark */}
      <path
        d="M19 6 C19 6 9 18.5 9 25.5 C9 31.3 13.5 36 19 36 C24.5 36 29 31.3 29 25.5 C29 18.5 19 6 19 6 Z"
        fill="#E87A14"
      />
      <path d="M15.5 26 C15.5 29 17.8 31.2 20.5 31.5" stroke="#FAF7F2" strokeWidth="2" strokeLinecap="round" />
      <text x="37" y="29" fontFamily="Inter, system-ui, sans-serif" fontWeight="800" fontSize="22" letterSpacing="-0.4">
        <tspan fill={zeroFill}>Zero</tspan>
        <tspan fill="#F39C12">Thirst</tspan>
      </text>
    </svg>
  );
};

/** GoGreen Partner: DumYard */
export const DumYardLogo: React.FC<PartnerLogoProps> = ({
  variant = 'dark',
  className = 'h-7 w-auto',
}) => {
  const text = variant === 'dark' ? '#FAF7F2' : '#1E1118';
  return (
    <svg viewBox="0 0 180 44" fill="none" className={`select-none ${className}`} role="img" aria-label="DumYard">
      {/* Eco leaf mark */}
      <path d="M10 30 C10 17 21 9 32 9 C32 21 23 30 10 30 Z" fill="#10B981" />
      <path d="M11 29 C16 23 22 18 29 13" stroke="#FAF7F2" strokeWidth="1.8" strokeLinecap="round" />
      <text x="39" y="28" fill={text} fontFamily="Inter, system-ui, sans-serif" fontWeight="800" fontSize="21" letterSpacing="-0.3">
        DumYard
      </text>
      <path d="M39 34 H158" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
};

/** Legal Partner: Trivasil */
export const TrivasilLogo: React.FC<PartnerLogoProps> = ({
  variant = 'dark',
  className = 'h-9 w-auto',
}) => {
  const text = variant === 'dark' ? '#FAF7F2' : '#2C2229';
  const scaleColor = variant === 'dark' ? '#F3B229' : '#4B0E29';
  return (
    <svg viewBox="0 0 156 54" fill="none" className={`select-none ${className}`} role="img" aria-label="Trivasil">
      {/* Minimal Scales of Justice crest */}
      <line x1="78" y1="6" x2="78" y2="27" stroke={scaleColor} strokeWidth="2" strokeLinecap="round" />
      <line x1="56" y1="11" x2="100" y2="11" stroke={scaleColor} strokeWidth="2" strokeLinecap="round" />
      <path d="M56 11 L49 22 H63 Z" stroke={scaleColor} strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M100 11 L93 22 H107 Z" stroke={scaleColor} strokeWidth="1.5" strokeLinejoin="round" />
      <line x1="69" y1="27" x2="87" y2="27" stroke={scaleColor} strokeWidth="2" strokeLinecap="round" />
      <text
        x="78"
        y="46"
        textAnchor="middle"
        fill={text}
        fontFamily="Georgia, serif"
        fontWeight="700"
        fontSize="19"
        letterSpacing="0.8"
      >
        Trivasil
      </text>
    </svg>
  );
};

export const OFFICIAL_PARTNERS = [
  {
    name: 'IdiaOne™ Events',
    role: 'Presenting Organizer',
    url: 'https://idiaone.com/brands/ocai-awards',
  },
  { name: 'Peakstars™', role: 'Co-Presenter', url: 'https://peakstars.in' },
  {
    name: 'IO IdiaOne Labs',
    role: 'Technology Partner',
    url: 'https://idiaone.com/brands/io-labs',
  },
  { name: 'Blinkspot', role: 'Hydration & Ecosystem', url: 'https://blinkspot.in' },
  {
    name: 'Wowarth',
    role: 'Beverage Partner',
    url: 'https://idiaone.com/brands/ocai-awards',
  },
  { name: 'ZeroThirst', role: 'Hydration Partner', url: 'https://zerothirst.in' },
  { name: 'DumYard', role: 'GoGreen Partner', url: 'https://dumyard.com' },
  {
    name: 'Trivasil',
    role: 'Legal Partner',
    url: 'https://idiaone.com/brands/ocai-awards',
  },
] as const;

export const PartnerBrandLogo: React.FC<{
  name: string;
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md';
}> = ({ name, variant = 'dark', size = 'md' }) => {
  const h = size === 'sm' ? 'h-5 w-auto' : 'h-8 w-auto';
  switch (name) {
    case 'IdiaOne™ Events':
      return <IdiaOneEventsLogo size={size === 'sm' ? 'sm' : 'md'} variant={variant} />;
    case 'Peakstars™':
      return <PeakstarsLogo variant={variant} className={h} />;
    case 'IO IdiaOne Labs':
      return <IdiaOneLabsLogo variant={variant} className={size === 'sm' ? 'h-6 w-auto' : 'h-9 w-auto'} />;
    case 'Blinkspot':
      return <BlinkspotLogo variant={variant} className={h} />;
    case 'Wowarth':
      return <WowarthLogo variant={variant} className={h} />;
    case 'ZeroThirst':
      return <ZeroThirstLogo variant={variant} className={h} />;
    case 'DumYard':
      return <DumYardLogo variant={variant} className={h} />;
    case 'Trivasil':
      return <TrivasilLogo variant={variant} className={size === 'sm' ? 'h-6 w-auto' : 'h-10 w-auto'} />;
    default:
      return null;
  }
};
