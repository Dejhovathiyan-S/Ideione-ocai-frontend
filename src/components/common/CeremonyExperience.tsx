import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Activity,
  ArrowRight,
  Award,
  Calendar,
  Compass,
  Crown,
  Lock,
  Search,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { AwardCard3D } from '../awards/AwardCard3D';
import { TrophyStage, type ScrollState } from '../three/TrophyStage';
import { OFFICIAL_PARTNERS, PartnerBrandLogo } from './PartnerLogos';
import { useAuth } from '../../context/AuthContext';
import { awardsApi, nominationsApi } from '../../services/api';
import type { AwardCategory, PulseActivityItem } from '../../types';

gsap.registerPlugin(ScrollTrigger);

interface CeremonyExperienceProps {
  mode: 'landing' | 'authenticated';
}

const HALL_OF_FAME_2025 = [
  {
    winner: 'Dr. Kavya Krishnan',
    award: 'Global Visionary 2025',
    highlight: 'Scaled rural solar diagnostics across 110 clinics in South Asia.',
    metric: '1.2M+ Lives Impacted',
  },
  {
    winner: 'Rayan Al-Harbi',
    award: 'AI & Frontier Tech Pioneer 2025',
    highlight: 'Open-sourced multilingual sign-language vision models for schools.',
    metric: '420K+ Active Learners',
  },
  {
    winner: 'Sora Takahashi',
    award: 'Creative Arts & Cinema 2025',
    highlight: 'Directed volumetric spatial documentary "Echoes of Kyoto".',
    metric: '14 Global Film Honors',
  },
  {
    winner: 'Maya Deshmukh (Age 15)',
    award: 'Emerging Young Prodigy 2025',
    highlight: 'Engineered biodegradable mangrove seed drones for coastal recovery.',
    metric: '85,000 Trees Planted',
  },
];

export const CeremonyExperience: React.FC<CeremonyExperienceProps> = ({ mode }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollStateRef = useRef<ScrollState>({ progress: 0, chapterT: 0, mouseX: 0, mouseY: 0 });

  const [awards, setAwards] = useState<AwardCategory[]>([]);
  const [pulseItems, setPulseItems] = useState<PulseActivityItem[]>([]);
  const [awardsLoading, setAwardsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('all');
  const [hoveredAccent, setHoveredAccent] = useState<string | null>(null);
  const [stageOpacity, setStageOpacity] = useState(1);
  const [countdown, setCountdown] = useState({ days: 42, hours: 14, mins: 28, secs: 10 });

  useEffect(() => {
    let active = true;
    Promise.all([
      awardsApi.list({ active: 'true', limit: 20 }),
      nominationsApi.getPulse().catch(() => ({ data: [] as PulseActivityItem[] })),
    ])
      .then(([awardsRes, pulseRes]) => {
        if (!active) return;
        setAwards(awardsRes.data);
        setPulseItems(pulseRes.data || []);
      })
      .catch(() => {
        if (active) setAwards([]);
      })
      .finally(() => {
        if (active) setAwardsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Live Ceremony Gala Countdown
  useEffect(() => {
    const targetDate = new Date('2027-03-20T18:00:00Z').getTime();
    const updateTimer = () => {
      const diff = Math.max(0, targetDate - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, []);

  // Lenis smooth scroll + GSAP ScrollTrigger 3D choreography
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = new Lenis({
      duration: prefersReducedMotion ? 0 : 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReducedMotion,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
        },
      });

      ScrollTrigger.create({
        trigger: '#narrative',
        start: 'top 92%',
        end: 'top 18%',
        scrub: 0.5,
        onUpdate: (self) => {
          scrollStateRef.current.chapterT = self.progress;
        },
      });

      ScrollTrigger.create({
        trigger: '#categories',
        start: 'top 92%',
        end: 'top 42%',
        scrub: 0.4,
        onUpdate: (self) => {
          const fade = 1 - self.progress;
          setStageOpacity(Number(fade.toFixed(2)));
        },
      });

      if (!prefersReducedMotion) {
        gsap.utils.toArray<HTMLElement>('.gsap-reveal').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 36, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 84%',
                once: true,
              },
            }
          );
        });
      }
    }, containerRef);

    const handleMouseMove = (e: MouseEvent) => {
      scrollStateRef.current.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      scrollStateRef.current.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, []);

  const badgeOptions = useMemo(() => {
    const set = new Set(awards.map((a) => a.badgeLabel));
    return ['all', ...Array.from(set)];
  }, [awards]);

  const filteredAwards = useMemo(() => {
    return awards.filter((award) => {
      const matchesBadge =
        selectedBadge === 'all' ||
        award.badgeLabel.toLowerCase() === selectedBadge.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        award.title.toLowerCase().includes(q) ||
        award.description.toLowerCase().includes(q) ||
        award.eligibilityCriteria.toLowerCase().includes(q);
      return matchesBadge && matchesSearch;
    });
  }, [awards, searchQuery, selectedBadge]);

  const handleNominate = (award: AwardCategory) => {
    navigate(`/nominate?category=${award._id}`);
  };

  return (
    <div ref={containerRef} className="relative bg-obsidian-950 min-h-screen overflow-x-hidden">
      {/* Persistent Scroll-Synchronized 3D OCAI Heart-Bearer Trophy Stage (Active in Hero & Chapter II only) */}
      <div
        className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-300"
        style={{ opacity: stageOpacity }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(232,163,23,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(106,25,64,0.34),transparent_60%)]" />
        <div className="w-full h-full opacity-30 sm:opacity-45 lg:opacity-100 transition-opacity duration-300">
          <TrophyStage
            scrollStateRef={scrollStateRef}
            accentColor={hoveredAccent || '#881337'}
          />
        </div>
      </div>

      {/* CHAPTER 1: HERO ARRIVAL */}
      <section
        id="hero"
        className="relative z-10 min-h-screen flex items-center pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8"
      >
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 min-w-0 space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full glass-panel-subtle border border-gold-400/35 text-[10px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.22em] text-gold-200 max-w-full">
              <Crown className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              <span className="truncate">
                {mode === 'authenticated' && user
                  ? `Welcome Back, ${user.name} • OCAI 2026`
                  : 'Official 2026 Nominations Open'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[4.15rem] font-bold leading-[1.08] tracking-tight text-slate-50">
              Honoring the{' '}
              <span className="text-gold-gradient">Architects of Impact</span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-300/90 max-w-2xl leading-relaxed">
              Welcome to the <strong className="text-gold-200">OCAI Awards 2026</strong>{' '}
              Nomination &amp; Adjudication Portal by IdiaOne Events. Scroll to choreograph
              the sculpted OCAI Golden Heart Trophy, explore curated categories, and submit
              verified dossiers.
            </p>

            {/* Primary CTAs tailored cleanly for Landing vs Authenticated Home */}
            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              {mode === 'authenticated' ? (
                <>
                  <Link
                    to="/nominate"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all"
                  >
                    Submit Nomination
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold glass-panel text-slate-100 hover:border-gold-400/45 transition-all"
                  >
                    My Nominations
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all"
                  >
                    Nominate Now
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <a
                    href="#categories"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold glass-panel text-slate-100 hover:border-gold-400/45 transition-all"
                  >
                    <Compass className="w-4 h-4 text-gold-400" />
                    Explore Categories
                  </a>
                </>
              )}
            </div>

            {/* Live Ceremony Gala Countdown */}
            <div className="glass-panel-subtle rounded-2xl p-4 w-full max-w-xl">
              <p className="text-[10px] uppercase tracking-[0.22em] text-gold-300 font-semibold mb-2.5">
                Grand Gala 2026 Countdown
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-center">
                {[
                  { label: 'Days', val: countdown.days },
                  { label: 'Hours', val: countdown.hours },
                  { label: 'Mins', val: countdown.mins },
                  { label: 'Secs', val: countdown.secs },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-xl bg-obsidian-950/80 border border-gold-400/20 py-2.5"
                  >
                    <p className="font-display text-xl sm:text-2xl font-bold text-gold-200">
                      {String(unit.val).padStart(2, '0')}
                    </p>
                    <p className="text-[10px] uppercase tracking-widest text-slate-400">
                      {unit.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Live Anonymized Nomination Pulse Ticker */}
            {pulseItems.length > 0 && (
              <div className="glass-panel-subtle rounded-2xl sm:rounded-full px-4 py-2.5 sm:py-2 w-full max-w-xl flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 overflow-hidden">
                <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-emerald-300 font-bold shrink-0">
                  <Activity className="w-3.5 h-3.5 animate-pulse" />
                  Live Pulse
                </span>
                <div className="text-xs text-slate-300 min-w-0 flex-1 break-words sm:truncate">
                  {pulseItems[0].categoryTitle} ({pulseItems[0].ageGroup} yrs) &bull;{' '}
                  <span className="text-gold-300">{pulseItems[0].relativeTime}</span>
                  {pulseItems[1]
                    ? `  •  ${pulseItems[1].categoryTitle} (${pulseItems[1].relativeTime})`
                    : ''}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 hidden lg:block h-[420px]" />
        </div>
      </section>

      {/* CHAPTER 2: GOVERNANCE & INTEGRITY PILLARS */}
      <section id="narrative" className="relative z-10 min-h-[82vh] flex items-center py-20 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto w-full grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 hidden lg:block h-[420px]" />
          <div className="lg:col-span-7 min-w-0 space-y-6 gsap-reveal">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
              Chapter II &bull; Adjudication Standard
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
              Precision Governance Meets Executive Ceremony
            </h2>
            <p className="text-slate-300 leading-relaxed">
              Every OCAI 2026 submission undergoes automated eligibility validation, duplicate
              prevention, blind jury scoring, and complete audit logging—ensuring an
              unimpeachable slate of laureates.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="glass-panel rounded-2xl p-5 space-y-2">
                <ShieldCheck className="w-6 h-6 text-gold-400" />
                <h3 className="font-semibold text-slate-100">Two-Category Integrity</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Registered members may submit nominations in up to 2 distinct award
                  categories with zero duplicate entries per category.
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-5 space-y-2">
                <Lock className="w-6 h-6 text-gold-300" />
                <h3 className="font-semibold text-slate-100">Youth Safeguarding (8–17)</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Prodigy nominees aged 8–17 dynamically unlock mandatory Parent / Legal
                  Guardian verification before submission.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 3: DYNAMIC AWARD CATEGORIES SHOWCASE */}
      <section id="categories" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 gsap-reveal">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
                Chapter III &bull; 2026 Categories
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-50 mt-2">
                Curated Award Honors
              </h2>
              <p className="text-sm text-slate-400 mt-2 max-w-xl">
                Hover over any category card to shift the 3D OCAI Trophy&apos;s rim lighting
                and select an open award to launch your nomination pass.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search awards or criteria..."
                  className="w-full sm:w-64 pl-10 pr-4 py-2.5 rounded-xl bg-obsidian-900/90 border border-white/15 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-gold-400/60"
                />
              </div>

              <select
                value={selectedBadge}
                onChange={(e) => setSelectedBadge(e.target.value)}
                className="px-4 py-2.5 rounded-xl bg-obsidian-900/90 border border-white/15 text-sm text-slate-200 focus:outline-none focus:border-gold-400/60"
              >
                {badgeOptions.map((badge) => (
                  <option key={badge} value={badge}>
                    {badge === 'all' ? 'All Disciplines' : badge}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {awardsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-72 rounded-2xl glass-panel animate-pulse" />
              ))}
            </div>
          ) : filteredAwards.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
              <Award className="w-10 h-10 text-gold-400 mx-auto" />
              <p className="text-lg font-semibold text-slate-200">
                No matching award categories found
              </p>
              <p className="text-sm text-slate-400">
                Try clearing your search filter or visit the full Awards directory.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAwards.map((award, idx) => (
                <AwardCard3D
                  key={award._id}
                  award={award}
                  index={idx}
                  onHoverAccent={setHoveredAccent}
                  onNominate={handleNominate}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CHAPTER 4: HALL OF FAME (2025 FICTIONAL WINNERS) */}
      <section id="hall-of-fame" className="relative z-10 py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="gsap-reveal">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
              Chapter IV &bull; Past Distinction
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-50 mt-2">
              2025 Hall of Fame Laureates
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 gsap-reveal">
            {HALL_OF_FAME_2025.map((entry) => (
              <div
                key={entry.winner}
                className="glass-panel rounded-2xl p-6 space-y-3 hover:border-gold-400/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <Crown className="w-5 h-5 text-gold-300" />
                  <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-gold-400/15 text-gold-200 border border-gold-400/30">
                    2025 WINNER
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-50">{entry.winner}</h3>
                <p className="text-xs font-semibold text-gold-300">{entry.award}</p>
                <p className="text-xs text-slate-300/90 leading-relaxed">{entry.highlight}</p>
                <p className="pt-2 border-t border-white/10 font-mono text-[11px] text-emerald-300">
                  {entry.metric}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 5: TIMELINE & CTA */}
      <section id="roadmap" className="relative z-10 py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3 gsap-reveal">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
              Chapter V &bull; 2026 Ceremony Roadmap
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-50">
              From Dossier to Grand Gala
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 gsap-reveal">
            {[
              {
                step: '01',
                date: 'Oct – Dec 2026',
                title: 'Nominations Open',
                desc: 'Submit Self or Third-Party nominations across up to 2 distinct categories.',
              },
              {
                step: '02',
                date: 'Jan 2027',
                title: 'Jury Shortlisting',
                desc: 'Blind review scoring and automated verification of 8–17 guardian consent.',
              },
              {
                step: '03',
                date: 'Feb 2027',
                title: 'Finalist Showcase',
                desc: 'QR-verified passes, Accepted laureate certificates, and 3D engraved honors.',
              },
              {
                step: '04',
                date: 'Mar 2027',
                title: 'Grand Gala 2026',
                desc: 'Official laureates receive the sculpted OCAI Golden Heart Trophy live on stage.',
              },
            ].map((item) => (
              <div key={item.step} className="glass-panel rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-gold-400 font-bold">
                    PHASE {item.step}
                  </span>
                  <Calendar className="w-4 h-4 text-slate-400" />
                </div>
                <p className="text-xs font-semibold text-gold-300">{item.date}</p>
                <h3 className="font-display text-lg font-bold text-slate-100">{item.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-3xl p-8 sm:p-12 text-center gold-border-glow gsap-reveal">
            <Trophy className="w-10 h-10 text-gold-300 mx-auto mb-4" />
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-50">
              Ready to Claim Your 2026 Nomination Pass?
            </h2>
            <p className="text-slate-300 max-w-xl mx-auto mt-3 text-sm sm:text-base">
              Receive an instant collision-free{' '}
              <span className="font-mono text-gold-200">OCAI-2026-XXXXXX</span> QR credential
              and track live jury decisions from your personal dashboard.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-4">
              <Link
                to={mode === 'authenticated' ? '/nominate' : '/register'}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-bold bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 text-obsidian-950 shadow-gold hover:brightness-110 transition-all"
              >
                {mode === 'authenticated' ? 'Begin Nomination Wizard' : 'Register & Nominate'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/awards"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-semibold border border-white/15 text-slate-200 hover:bg-white/5 transition-all"
              >
                View All Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 6: OFFICIAL PARTNERS & IDIAONE ALLIANCE */}
      <section id="partners" className="relative z-10 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-8 gsap-reveal">
          <div className="text-center space-y-3">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold-400">
              Official Ceremony Alliance
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
              Official OCAI Awards Partners
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Presented by{' '}
              <a
                href="https://idiaone.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-gold-200 hover:underline"
              >
                IdiaOne™ Events
              </a>{' '}
              &amp;{' '}
              <a
                href="https://peakstars.in"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-gold-200 hover:underline"
              >
                Peakstars™
              </a>{' '}
              in Chennai, Tamil Nadu
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {OFFICIAL_PARTNERS.map((partner) => (
              <a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noreferrer"
                className="glass-panel rounded-2xl p-5 text-center space-y-2.5 hover:border-gold-400/50 transition-all group flex flex-col items-center justify-center min-h-[132px]"
              >
                <div className="h-10 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <PartnerBrandLogo name={partner.name} variant="dark" />
                </div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
                  {partner.role}
                </p>
                <p className="font-display text-sm font-bold text-slate-100 group-hover:text-gold-200 transition-colors">
                  {partner.name}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
