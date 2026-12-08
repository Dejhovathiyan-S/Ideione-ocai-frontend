import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Crown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  UserCog,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OcaiLogoMark } from './OcaiLogoMark';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
      isActive
        ? 'bg-gold-400/15 text-gold-200 border border-gold-400/35 shadow-[0_0_20px_-6px_rgba(232,163,23,0.5)]'
        : 'text-slate-300 hover:text-gold-200 hover:bg-white/5'
    }`;

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 lg:px-8 pt-4 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto glass-panel rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Brand Emblem — Original OCAI Golden Heart Trophy + OCAI AWARDS below */}
        <Link to={isAuthenticated ? '/home' : '/'} className="flex items-center gap-3 group">
          <div className="px-2 py-1 rounded-xl bg-gradient-to-b from-ocai-plum/70 to-obsidian-950 border border-gold-400/40 shadow-gold group-hover:scale-105 transition-transform">
            <OcaiLogoMark className="w-7 h-8" showTextBelow={true} />
          </div>
          <div>
            <div className="font-display text-sm sm:text-base font-bold tracking-[0.14em] text-gold-gradient">
              OCAI AWARDS
            </div>
            <div className="text-[10px] uppercase tracking-[0.24em] text-gold-200/80">
              IdiaOne Events &bull; 2026
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          <NavLink to={isAuthenticated ? '/home' : '/'} end className={navLinkClass}>
            {isAuthenticated ? 'Home' : 'Ceremony'}
          </NavLink>
          <NavLink to="/awards" className={navLinkClass}>
            Categories
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/nominate" className={navLinkClass}>
                Nominate
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                My Nominations
              </NavLink>
            </>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-gold-400" />
                Command Center
              </span>
            </NavLink>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated && user ? (
            <>
              <Link
                to="/profile"
                className="text-right pr-2.5 border-r border-white/10 hover:opacity-85 transition-opacity flex items-center gap-2"
                title="Profile & 2FA Security Settings"
              >
                <UserCog className="w-4 h-4 text-gold-300" />
                <div>
                  <p className="text-xs font-semibold text-slate-100 leading-tight">{user.name}</p>
                  <p className="text-[10px] uppercase tracking-widest text-gold-400">
                    {user.role} {user.twoFactorEnabled ? '• 2FA' : ''}
                  </p>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-rose-300 hover:bg-rose-500/10 border border-white/10 hover:border-rose-400/30 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-gold-200 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500 text-obsidian-950 hover:brightness-110 transition-all shadow-gold"
              >
                <Crown className="w-3.5 h-3.5" />
                Join Portal
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-2">
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 rounded-xl text-slate-300 hover:text-gold-300 hover:bg-white/5"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden mt-2 pointer-events-auto glass-panel rounded-2xl p-4 space-y-2">
          <NavLink
            to={isAuthenticated ? '/home' : '/'}
            end
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-xl text-sm text-slate-200 hover:bg-white/5"
          >
            {isAuthenticated ? 'Home' : 'Ceremony'}
          </NavLink>
          <NavLink
            to="/awards"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-xl text-sm text-slate-200 hover:bg-white/5"
          >
            Award Categories
          </NavLink>
          {isAuthenticated ? (
            <>
              <NavLink
                to="/nominate"
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2.5 rounded-xl text-sm text-gold-200 hover:bg-white/5"
              >
                Submit Nomination
              </NavLink>
              <NavLink
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-slate-200 hover:bg-white/5"
              >
                <LayoutDashboard className="w-4 h-4 text-gold-400" />
                My Nominations
              </NavLink>
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-slate-200 hover:bg-white/5"
              >
                <UserCog className="w-4 h-4 text-gold-400" />
                Profile &amp; 2FA Security
              </NavLink>
              {isAdmin && (
                <NavLink
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-gold-300 hover:bg-white/5"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Command Center
                </NavLink>
              )}
              <button
                onClick={handleLogout}
                className="w-full text-left flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm text-rose-300 hover:bg-rose-500/10"
              >
                <LogOut className="w-4 h-4" />
                Sign Out ({user?.name})
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-xl text-sm border border-white/15 text-slate-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-gold-400 to-gold-500 text-obsidian-950"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
