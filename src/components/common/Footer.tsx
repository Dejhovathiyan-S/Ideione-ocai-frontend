import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { IdiaOneEventsLogo } from './IdiaOneEventsLogo';
import { OcaiLogoMark } from './OcaiLogoMark';

export const Footer: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="relative z-10 border-t border-gold-400/20 bg-obsidian-950/95 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-12 gap-8">
        {/* Brand & Corporate Entity */}
        <div className="md:col-span-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-2.5 py-1.5 rounded-xl bg-ocai-plum/75 border border-gold-400/40 flex items-center justify-center shrink-0 shadow-gold">
              <OcaiLogoMark className="w-7 h-8" showTextBelow={true} />
            </div>
            <a
              href="https://idiaone.com"
              target="_blank"
              rel="noopener noreferrer"
              title="Visit IdiaOne™ Official Website"
              className="hover:opacity-90 transition-opacity"
            >
              <IdiaOneEventsLogo size="md" variant="dark" />
            </a>
          </div>
          <div>
            <p className="font-display text-sm font-bold tracking-widest text-gold-200">
              OCAI AWARDS 2026
            </p>
            <p className="text-[11px] text-slate-400">
              IdiaOne Network Private Limited &bull; IdiaOne™ Events
            </p>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            One Creators Asia Impact Awards — Celebrating digital creators, innovators, and
            community builders across Chennai &amp; Asia.
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            <a
              href="https://idiaone.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-gold-300 hover:underline"
            >
              idiaone.com <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://event.idiaone.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-gold-300 hover:underline"
            >
              event.idiaone.com <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Original Registered Address & Host Operations */}
        <div className="md:col-span-4 space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-widest text-gold-300 text-[11px]">
            Official Office &amp; Operations
          </p>
          <div className="flex items-start gap-2 text-slate-300 leading-relaxed">
            <MapPin className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <span>
              <strong>Registered Office:</strong> Sf. No. 443, Parasakthi Nagar, Courtallam,
              Tenkasi, Tirunelveli, Tamil Nadu, India - 627802
            </span>
          </div>
          <p className="text-slate-400 pl-6">
            <strong>Event Host &amp; Operations:</strong> Chennai, Tamil Nadu &bull;
            Bengaluru &bull; Hyderabad &bull; Kochi
          </p>
        </div>

        {/* Official Contact Channels & Navigation */}
        <div className="md:col-span-4 space-y-2.5 text-xs">
          <p className="font-semibold uppercase tracking-widest text-gold-300 text-[11px]">
            Official Contacts
          </p>
          <div className="space-y-1.5 text-slate-300">
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              <span>
                <a href="mailto:hello@idiaone.com" className="hover:text-gold-200">
                  hello@idiaone.com
                </a>{' '}
                &bull;{' '}
                <a href="mailto:honors@idiaone.com" className="hover:text-gold-200">
                  honors@idiaone.com
                </a>{' '}
                &bull;{' '}
                <a href="mailto:partners@idiaone.com" className="hover:text-gold-200">
                  partners@idiaone.com
                </a>
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-gold-400 shrink-0" />
              <span>+91 81388 35381 / +91 93440 28256 (Phone &amp; WhatsApp)</span>
            </p>
          </div>

          <div className="pt-2 flex flex-wrap gap-4 text-slate-400">
            <Link
              to={isAuthenticated ? '/home' : '/'}
              className="hover:text-gold-300 transition-colors"
            >
              {isAuthenticated ? 'Home' : 'Ceremony'}
            </Link>
            <Link to="/awards" className="hover:text-gold-300 transition-colors">
              Categories
            </Link>
            <Link to="/nominate" className="hover:text-gold-300 transition-colors">
              Nominate
            </Link>
            <Link to="/dashboard" className="hover:text-gold-300 transition-colors">
              My Nominations
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
          <span>
            &copy; 2026 IdiaOne Network Private Limited (IdiaOne™ Events &amp; OCAI Awards).
          </span>
          <span>Presented by IdiaOne Events &amp; Peakstars &bull; Chennai, India</span>
        </div>
      </div>
    </footer>
  );
};
