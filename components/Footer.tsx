'use client';

import type { GymTranslation } from '@/lib/gym-data';
import DankoLogo from './DankoLogo';

interface FooterProps {
  t: GymTranslation['footer'];
  nav: GymTranslation['nav'];
}

export default function Footer({ t, nav }: FooterProps) {
  const links = [
    { href: '#inicio', label: nav.home },
    { href: '#programas', label: nav.programs },
    { href: '#membresias', label: nav.memberships },
    { href: '#horarios', label: nav.schedule },
    { href: '#contacto', label: nav.contact },
  ];

  return (
    <footer className="bg-[#050505] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-8 border-b border-[#27272C]">
          <div className="flex items-center gap-4">
            <DankoLogo variant="footer" alt="DANKO GYM - Fitness Center" />
            <div>
              <p className="font-display text-xl font-bold uppercase tracking-wider text-white">
                DANKO <span className="text-[#E10600]">GYM</span> · FITNESS CENTER
              </p>
              <p className="mt-1 text-sm text-[#D4D4D8]">{t.tagline}</p>
            </div>
          </div>

          <nav aria-label={t.quickLinksTitle} className="flex flex-wrap items-center gap-6">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm text-[#D4D4D8] hover:text-white transition-colors duration-150 whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#D4D4D8]/80">
          <p>{t.rights}</p>
          <p>{t.addressShort}</p>
        </div>
      </div>
    </footer>
  );
}
