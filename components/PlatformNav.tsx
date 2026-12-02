'use client';

import Link from 'next/link';
import { Globe, LogOut, ShieldCheck, ShoppingBag, User } from 'lucide-react';
import { LANGUAGE_OPTIONS, type Language } from '@/lib/gym-data';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import { useFirebase } from './FirebaseProvider';
import DankoLogo from './DankoLogo';

interface PlatformNavProps {
  activeRoute: 'auth' | 'portal' | 'store' | 'admin';
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function PlatformNav({
  activeRoute,
  language,
  onLanguageChange,
}: PlatformNavProps) {
  const { user, isAdmin, isCoach, isStaff, logout } = useFirebase();
  const c = PLATFORM_COPY[language].common;
  const staffLabel = isCoach && !isAdmin ? c.coachNav : c.admin;

  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-[#27272C] print:hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600] rounded-md"
        >
          <DankoLogo variant="nav" alt="DANKO GYM" />
          <span className="font-display text-base sm:text-xl font-bold tracking-wider uppercase text-white">
            DANKO <span className="text-[#E10600]">GYM</span>
          </span>
        </Link>

        <nav aria-label="Platform navigation" className="hidden md:flex items-center gap-6">
          <Link
            href="/"
            className="text-sm font-medium text-[#D4D4D8] hover:text-white whitespace-nowrap"
          >
            {c.backHome}
          </Link>
          <Link
            href="/portal"
            className={`text-sm font-medium whitespace-nowrap flex items-center gap-1.5 ${
              activeRoute === 'portal' ? 'text-[#FF3B1F]' : 'text-[#D4D4D8] hover:text-white'
            }`}
          >
            <User className="w-4 h-4" aria-hidden="true" />
            <span>{c.portal}</span>
          </Link>
          <Link
            href="/store"
            className={`text-sm font-medium whitespace-nowrap flex items-center gap-1.5 ${
              activeRoute === 'store' ? 'text-[#FF3B1F]' : 'text-[#D4D4D8] hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>{c.store}</span>
          </Link>
          <Link
            href="/admin"
            className={`text-sm font-medium whitespace-nowrap flex items-center gap-1.5 ${
              activeRoute === 'admin' ? 'text-[#FF3B1F]' : 'text-[#D4D4D8] hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{staffLabel}</span>
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
          <div className="relative flex items-center">
            <Globe
              aria-hidden="true"
              className="w-3.5 h-3.5 text-[#D4D4D8] pointer-events-none absolute left-2"
            />
            <select
              aria-label="Idioma"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="appearance-none bg-[#101012] border border-[#27272C] hover:border-[#E10600]/60 rounded-md pl-6 sm:pl-7 pr-2 sm:pr-3 py-2 min-h-[38px] sm:min-h-[40px] w-[70px] sm:w-auto truncate text-xs font-semibold uppercase text-white cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-[#101012]">
                  {opt.shortLabel} · {opt.name}
                </option>
              ))}
            </select>
          </div>

          {user ? (
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 min-h-[38px] sm:min-h-[40px] bg-[#101012] hover:bg-[#16161A] border border-[#27272C] hover:border-[#E10600] text-xs font-semibold uppercase tracking-wider text-white rounded-md cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-[#FF3B1F]" aria-hidden="true" />
              <span className="hidden sm:inline">{c.logout}</span>
            </button>
          ) : (
            <Link
              href="/acceso"
              className="inline-flex items-center px-2.5 sm:px-4 py-2 min-h-[38px] sm:min-h-[40px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs sm:text-sm font-semibold uppercase tracking-wider rounded-md whitespace-nowrap"
            >
              {c.login}
            </Link>
          )}
        </div>
      </div>

      {/* Compact mobile sub-nav */}
      <div className="md:hidden border-t border-[#27272C] px-4 py-2 flex items-center justify-around text-xs font-medium">
        <Link href="/" className="text-[#D4D4D8] hover:text-white py-1">
          {c.backHome}
        </Link>
        <Link
          href="/portal"
          className={activeRoute === 'portal' ? 'text-[#FF3B1F] py-1' : 'text-[#D4D4D8] py-1'}
        >
          {c.portal}
        </Link>
        <Link
          href="/store"
          className={activeRoute === 'store' ? 'text-[#FF3B1F] py-1' : 'text-[#D4D4D8] py-1'}
        >
          {c.store}
        </Link>
        <Link
          href="/admin"
          className={
            activeRoute === 'admin'
              ? 'text-[#FF3B1F] py-1'
              : isStaff
                ? 'text-white py-1'
                : 'text-[#D4D4D8] py-1'
          }
        >
          {staffLabel}
        </Link>
      </div>
    </header>
  );
}
