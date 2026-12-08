import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import QRCode from 'qrcode';
import { Award, Download, ExternalLink, ShieldAlert, User } from 'lucide-react';
import type { AgeGroupType, AwardCategory, NominateForType } from '../../types';
import { OcaiLogoMark } from '../common/OcaiLogoMark';
import { OFFICIAL_PARTNERS, PartnerBrandLogo } from '../common/PartnerLogos';
import { TiltGlassCard } from '../common/TiltGlassCard';

interface NominationPassCardProps {
  nominateFor: NominateForType;
  nomineeName: string;
  selectedAward?: AwardCategory;
  ageGroup: AgeGroupType;
  email: string;
  nomineeImage?: string;
  guardianName?: string;
  slotsRemaining: number;
  nominationId?: string;
}

export const NominationPassCard: React.FC<NominationPassCardProps> = ({
  nominateFor,
  nomineeName,
  selectedAward,
  ageGroup,
  nomineeImage,
  guardianName,
  slotsRemaining,
  nominationId,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const verifyPath = nominationId ? `/verify/${nominationId}` : '';

  useEffect(() => {
    if (!nominationId) {
      setQrDataUrl('');
      return;
    }
    const verifyUrl = `${window.location.origin}/verify/${nominationId}`;
    QRCode.toDataURL(verifyUrl, {
      width: 240,
      margin: 1,
      color: {
        dark: '#062119',
        light: '#FAF7F2',
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [nominationId]);

  const handleDownloadPng = async () => {
    if (!nominationId) return;

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1120;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Deep Emerald Poster Background matching OCAI Official Poster
    const grad = ctx.createLinearGradient(0, 0, 900, 940);
    grad.addColorStop(0, '#104938');
    grad.addColorStop(0.5, '#092e23');
    grad.addColorStop(1, '#041913');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 900, 940);

    // Cream partner footer band
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 940, 900, 180);

    // Arched Portrait Frame
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(110, 80, 680, 740, [140, 140, 20, 20]);
    ctx.clip();
    ctx.fillStyle = '#072219';
    ctx.fillRect(110, 80, 680, 740);

    if (nomineeImage) {
      const portrait = new Image();
      portrait.crossOrigin = 'anonymous';
      portrait.src = nomineeImage;
      await new Promise<void>((resolve) => {
        portrait.onload = () => resolve();
        portrait.onerror = () => resolve();
      });
      ctx.drawImage(portrait, 110, 80, 680, 740);
    }

    // Dark bottom fade over portrait
    const fade = ctx.createLinearGradient(0, 560, 0, 820);
    fade.addColorStop(0, 'rgba(4,25,19,0)');
    fade.addColorStop(1, 'rgba(4,25,19,0.92)');
    ctx.fillStyle = fade;
    ctx.fillRect(110, 560, 680, 260);
    ctx.restore();

    // Category Header Top Right
    ctx.fillStyle = '#FAF7F2';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText((selectedAward?.title || 'OCAI AWARDS 2026').toUpperCase(), 760, 130);

    // Nominee Name Bottom Left
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAF7F2';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText((nomineeName || 'NOMINEE').toUpperCase(), 150, 755);

    ctx.fillStyle = '#F3C64F';
    ctx.font = '600 20px monospace';
    ctx.fillText(`${nominationId}  •  ${nominateFor.toUpperCase()} (${ageGroup})`, 150, 792);

    // Gold OCAI Medallion Bottom Right
    ctx.beginPath();
    ctx.arc(700, 875, 92, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF7F2';
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#E8A317';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#140812';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('PEAKSTARS', 700, 845);
    ctx.fillStyle = '#9A7418';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('OCAI', 700, 888);
    ctx.font = '600 16px sans-serif';
    ctx.fillText('AWARDS 2026', 700, 916);

    // Official Partners Strip
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4B122E';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(
      'OFFICIAL PARTNERS:  IDIAONE EVENTS  •  IO LABS  •  BLINKSPOT  •  WOWARTH  •  ZEROTHIRST  •  DUMYARD  •  TRIVASIL',
      48,
      1025
    );

    if (qrDataUrl) {
      const qrImg = new Image();
      qrImg.src = qrDataUrl;
      await new Promise<void>((resolve) => {
        qrImg.onload = () => resolve();
        qrImg.onerror = () => resolve();
      });
      ctx.drawImage(qrImg, 750, 962, 115, 115);
    }

    const link = document.createElement('a');
    link.download = `${nominationId}-OCAI-Poster.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <TiltGlassCard
      accentColor="#E8A317"
      intensity={9}
      className="rounded-3xl overflow-hidden gold-border-glow"
    >
      {/* Official OCAI Emerald-Gold Poster Card Inspired by Uploaded Reference */}
      <div className="bg-gradient-to-br from-[#0e4434] via-[#07281e] to-[#041711] p-5 space-y-4">
        {/* Arched Portrait Frame */}
        <div className="relative rounded-t-[84px] rounded-b-2xl overflow-hidden border border-gold-400/35 bg-[#062018] aspect-[4/4.3] flex items-end">
          {nomineeImage ? (
            <img
              src={nomineeImage}
              alt={nomineeName || 'Nominee Portrait'}
              className="absolute inset-0 w-full h-full object-cover object-top"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-emerald-200/40">
              <User className="w-20 h-20 mb-2" />
              <span className="text-[11px] uppercase tracking-widest">
                Upload Portrait in Step 2
              </span>
            </div>
          )}

          {/* Top-right Category Header */}
          <div className="absolute top-4 right-5 left-5 text-right pointer-events-none">
            <span className="inline-block px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-[10px] font-bold uppercase tracking-[0.18em] text-ocai-ivory">
              {selectedAward?.title || 'OCAI AWARDS 2026'}
            </span>
          </div>

          {/* Gradient Scrim + Bottom Info with OCAI Trophy */}
          <div className="relative z-10 w-full bg-gradient-to-t from-[#03130e] via-[#03130e]/85 to-transparent pt-14 pb-4 px-4 flex items-end justify-between gap-2.5">
            <div className="flex items-end gap-2.5 min-w-0">
              <OcaiLogoMark className="w-10 h-12" showTextBelow={false} />
              <div className="min-w-0">
                <p className="font-mono text-[10px] text-gold-300 font-bold tracking-wider">
                  {nominationId || 'OCAI-2026-DRAFT'}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-bold text-ocai-ivory truncate uppercase">
                  {nomineeName.trim() || 'Nominee Name'}
                </h3>
                <p className="text-[11px] uppercase tracking-widest text-emerald-200/80">
                  {nominateFor === 'Self' ? 'Self Entry' : 'Nominated'} &bull; {ageGroup} yrs
                </p>
              </div>
            </div>

            {/* Peakstars x OCAI Gold Medallion Seal */}
            <a
              href="https://peakstars.in"
              target="_blank"
              rel="noopener noreferrer"
              title="Visit Peakstars™ Official Website"
              className="w-16 h-16 rounded-full bg-ocai-ivory border-[3px] border-gold-400 shadow-gold flex flex-col items-center justify-center shrink-0 text-center hover:scale-105 transition-transform"
            >
              <span className="text-[6px] font-bold uppercase tracking-wider text-slate-700">
                peakstars
              </span>
              <span className="font-display text-sm font-extrabold text-gold-600 leading-none">
                OCAI
              </span>
              <span className="text-[6px] font-bold tracking-widest text-slate-600">
                AWARDS
              </span>
            </a>
          </div>
        </div>

        {/* Guardian Notice if 8-17 */}
        {ageGroup === '8-17' && (
          <div className="rounded-xl bg-amber-500/15 border border-amber-400/35 p-2.5 flex items-center gap-2 text-[11px] text-amber-100">
            <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="truncate">
              Guardian: <strong>{guardianName?.trim() || 'Pending details'}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Cream Official Partners Strip */}
      <div className="bg-ocai-ivory text-slate-900 px-5 py-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <div className="grid grid-cols-3 gap-x-2.5 gap-y-2 flex-1 items-center">
            {OFFICIAL_PARTNERS.filter((p) =>
              ['Wowarth', 'Blinkspot', 'IO IdiaOne Labs', 'ZeroThirst', 'DumYard', 'Trivasil'].includes(
                p.name
              )
            ).map((partner) => (
              <a
                key={partner.name}
                href={partner.url}
                target="_blank"
                rel="noopener noreferrer"
                title={`Visit ${partner.name}`}
                className="flex items-center justify-start hover:opacity-80 transition-opacity"
              >
                <PartnerBrandLogo name={partner.name} variant="light" size="sm" />
              </a>
            ))}
          </div>

          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt={`QR ${nominationId}`}
              className="w-14 h-14 rounded-lg border border-gold-500/60 shrink-0"
            />
          )}
        </div>

        {nominationId ? (
          <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-ocai-plum text-gold-200 hover:brightness-110"
            >
              <Download className="w-3.5 h-3.5" />
              Download Poster (PNG)
            </button>
            <Link
              to={verifyPath}
              className="inline-flex items-center gap-1 text-xs font-bold text-ocai-plum hover:underline"
            >
              Verify Seal <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-700 font-semibold">
            <span className="flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-gold-600" />
              Remaining Quota
            </span>
            <span className="font-mono text-ocai-plum">{slotsRemaining} / 2 Slots</span>
          </div>
        )}
      </div>
    </TiltGlassCard>
  );
};
