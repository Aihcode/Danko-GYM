'use client';

import Image from 'next/image';
import { motion } from 'motion/react';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import heroGymImg from '@/src/assets/images/hero_gym_interior_1796214101218.jpg';
import type { GymTranslation } from '@/lib/gym-data';
import DankoLogo from './DankoLogo';

interface HeroSectionProps {
  t: GymTranslation['hero'];
  onViewMemberships: () => void;
  onBookTrial: () => void;
}

export default function HeroSection({ t, onViewMemberships, onBookTrial }: HeroSectionProps) {
  const stats = [
    { value: t.stats.areaValue, label: t.stats.areaLabel },
    { value: t.stats.openValue, label: t.stats.openLabel },
    { value: t.stats.equipValue, label: t.stats.equipLabel },
  ];

  return (
    <section
      id="inicio"
      className="relative pt-24 pb-16 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 bg-[#050505] overflow-hidden border-b border-[#27272C]"
    >
      {/* Subtle atmospheric red radial glow */}
      <div
        aria-hidden="true"
        className="absolute top-12 right-0 w-[620px] h-[620px] bg-[radial-gradient(circle,rgba(225,6,0,0.16)_0%,rgba(255,59,31,0.05)_45%,transparent_72%)] pointer-events-none"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] uppercase text-[#FF3B1F] mb-4">
              {t.kicker}
            </p>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-[0.96] text-white text-balance max-w-2xl">
              {t.headline}
            </h1>

            <p className="mt-6 text-base sm:text-lg text-[#D4D4D8] leading-relaxed max-w-xl">
              {t.subheadline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onViewMemberships}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-base font-semibold uppercase tracking-wider rounded-md shadow-[0_0_28px_rgba(225,6,0,0.4)] transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>{t.primaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onBookTrial}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#101012] hover:bg-[#16161A] text-white border border-[#27272C] hover:border-[#E10600] font-display text-base font-semibold uppercase tracking-wider rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600]"
              >
                <CalendarCheck className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                <span>{t.secondaryCta}</span>
              </button>
            </div>
          </motion.div>

          {/* Right Featured Emblem & Facility Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden bg-[#050505] flex flex-col items-center justify-center p-6 sm:p-8">
              <Image
                src={heroGymImg}
                alt="DANKO GYM interior"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority
                referrerPolicy="no-referrer"
                className="object-cover opacity-35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,5,5,0.45)_0%,rgba(5,5,5,0.92)_75%,#050505_100%)]"
              />

              <div className="relative z-10 flex flex-col items-center text-center">
                <DankoLogo variant="hero" alt="DANKO GYM Emblem" />
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-[#D4D4D8]">
                  {t.emblemCaption}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Key Facility Indicators Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#27272C] bg-[#101012] border border-[#27272C] rounded-xl overflow-hidden">
          {stats.map((stat) => (
            <div key={stat.label} className="px-6 py-5 flex items-baseline justify-between sm:justify-start gap-4">
              <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight whitespace-nowrap shrink-0">
                {stat.value}
              </span>
              <span className="text-sm text-[#D4D4D8]">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
