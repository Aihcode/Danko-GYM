'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe, Menu, ShieldCheck, ShoppingBag, User, X } from 'lucide-react';
import { LANGUAGE_OPTIONS, type GymTranslation, type Language } from '@/lib/gym-data';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import { useFirebase } from './FirebaseProvider';
import DankoLogo from './DankoLogo';
import { EditableText } from './VisualEditorControls';

interface NavbarProps {
  t: GymTranslation['nav'];
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onJoinClick: () => void;
  editMode?: boolean;
  onTextChange?: (key: string, value: string) => void;
}

export default function Navbar({
  t,
  language,
  onLanguageChange,
  onJoinClick,
  editMode = false,
  onTextChange,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, isCoach, isStaff } = useFirebase();
  const pCopy = PLATFORM_COPY[language].common;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { href: '#inicio', label: t.home, key: 'nav.home' },
    { href: '#programas', label: t.programs, key: 'nav.programs' },
    { href: '#membresias', label: t.memberships, key: 'nav.memberships' },
    { href: '#horarios', label: t.schedule, key: 'nav.schedule' },
    { href: '#contacto', label: t.contact, key: 'nav.contact' },
  ];

  const handleText = (key: string, val: string) => {
    onTextChange?.(key, val);
  };

  const staffLabel = isAdmin ? pCopy.admin : isCoach ? pCopy.coachNav : pCopy.portal;

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#050505]/92 backdrop-blur-md border-b border-[#27272C]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        {/* Brand Zone */}
        <a
          href="#inicio"
          className="flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600] rounded-md"
        >
          <DankoLogo variant="nav" alt="DANKO GYM" />
          <span className="font-display text-lg sm:text-2xl font-bold tracking-wider uppercase text-white">
            DANKO <span className="text-[#E10600]">GYM</span>
          </span>
        </a>

        {/* Navigation Links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-4 xl:gap-6">
          {navLinks.map((link) =>
            editMode ? (
              <div key={link.href} className="w-24">
                <EditableText
                  editMode={true}
                  value={link.label}
                  textKey={link.key}
                  onChange={handleText}
                  inputClassName="text-xs font-medium text-center py-1"
                  maxLength={40}
                />
              </div>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#D4D4D8] hover:text-white relative py-1 transition-colors duration-150 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-0 after:h-[2px] after:bg-[#E10600] hover:after:w-full after:transition-all after:duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600] rounded-sm"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Actions Zone */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div className="relative flex items-center">
            <Globe
              aria-hidden="true"
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D4D4D8] pointer-events-none absolute left-2.5"
            />
            <select
              aria-label={t.languageLabel}
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="appearance-none bg-[#101012] hover:bg-[#16161A] text-white text-xs font-semibold uppercase tracking-wide border border-[#27272C] hover:border-[#E10600]/60 rounded-md pl-7 sm:pl-8 pr-3 sm:pr-4 py-2 min-h-[40px] max-w-[94px] sm:max-w-none truncate cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600]"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-[#101012] text-white">
                  {opt.shortLabel} · {opt.name}
                </option>
              ))}
            </select>
          </div>

          <Link
            href="/store"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold uppercase tracking-wider text-[#D4D4D8] hover:text-white border border-[#27272C] hover:border-[#E10600]/60 bg-[#101012] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#FF3B1F]" aria-hidden="true" />
            <span>{pCopy.store}</span>
          </Link>

          <Link
            href={user ? (isStaff ? '/admin' : '/portal') : '/acceso'}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold uppercase tracking-wider text-white border border-[#27272C] hover:border-[#E10600] bg-[#101012] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {isStaff ? (
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF3B1F]" aria-hidden="true" />
            ) : (
              <User className="w-3.5 h-3.5 text-[#FF3B1F]" aria-hidden="true" />
            )}
            <span>{user ? staffLabel : pCopy.login}</span>
          </Link>

          {editMode ? (
            <div className="hidden sm:block w-32">
              <EditableText
                editMode={true}
                value={t.joinCta}
                textKey="nav.joinCta"
                onChange={handleText}
                inputClassName="text-xs font-display font-semibold uppercase text-center bg-[#E10600]/30"
                maxLength={40}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={onJoinClick}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[40px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md shadow-[0_0_20px_rgba(225,6,0,0.35)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {t.joinCta}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md bg-[#101012] border border-[#27272C] text-white hover:border-[#E10600] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden bg-[#101012] border-t border-[#27272C] px-4 py-4 space-y-3 shadow-2xl"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 text-base font-medium text-[#D4D4D8] hover:text-white hover:bg-[#16161A] rounded-md transition-colors duration-150"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="pt-2 border-t border-[#27272C] grid grid-cols-3 gap-2 text-center">
            <Link
              href={user ? '/portal' : '/acceso'}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-2 bg-[#16161A] border border-[#27272C] rounded-md text-xs font-semibold text-white"
            >
              {user ? pCopy.portal : pCopy.login}
            </Link>
            <Link
              href="/store"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-2 bg-[#16161A] border border-[#27272C] rounded-md text-xs font-semibold text-white"
            >
              {pCopy.store}
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 px-2 bg-[#16161A] border border-[#27272C] rounded-md text-xs font-semibold text-white"
            >
              {isCoach ? pCopy.coachNav : pCopy.admin}
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onJoinClick();
            }}
            className="w-full py-3 px-4 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-base font-semibold uppercase tracking-wider rounded-md transition-colors duration-150 cursor-pointer"
          >
            {t.joinCta}
          </button>
        </div>
      )}
    </header>
  );
}
