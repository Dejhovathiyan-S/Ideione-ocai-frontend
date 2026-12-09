import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface AmbientBackdropProps {
  children: React.ReactNode;
  className?: string;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({
  children,
  className = '',
}) => {
  const scopeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('.reveal-item');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { y: 22, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }
    }, scopeRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={scopeRef}
      className={`relative min-h-screen w-full flex-1 bg-obsidian-950 overflow-hidden ${className}`}
    >
      {/* Harmonized OCAI Velvet Plum & Champagne-Gold Studio Glows */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -top-40 right-[-8%] w-[580px] h-[580px] rounded-full bg-ocai-burgundy/35 blur-[140px]" />
        <div className="absolute top-[30%] -left-36 w-[500px] h-[500px] rounded-full bg-ocai-plum/38 blur-[140px]" />
        <div className="absolute -bottom-36 right-[18%] w-[460px] h-[460px] rounded-full bg-gold-400/10 blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #f3c64f 1px, transparent 1px), linear-gradient(to bottom, #f3c64f 1px, transparent 1px)',
            backgroundSize: '72px 72px',
          }}
        />
      </div>

      <div className="relative z-10 w-full">{children}</div>
    </div>
  );
};
