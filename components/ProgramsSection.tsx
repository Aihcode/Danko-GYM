'use client';

import Image, { type StaticImageData } from 'next/image';
import { motion } from 'motion/react';
import { ArrowUpRight, Dumbbell, Flame, Shield, UserCheck } from 'lucide-react';
import hypertrophyImg from '@/src/assets/images/program_hypertrophy_1796214101203.jpg';
import powerliftingImg from '@/src/assets/images/program_powerlifting_1796214101623.jpg';
import hiitImg from '@/src/assets/images/program_hiit_1796214102574.jpg';
import type { GymTranslation, ProgramTranslation } from '@/lib/gym-data';

interface ProgramsSectionProps {
  t: GymTranslation['programs'];
  onSelectProgram: (programTitle: string) => void;
}

const PROGRAM_IMAGES: Partial<Record<ProgramTranslation['id'], StaticImageData>> = {
  hypertrophy: hypertrophyImg,
  powerlifting: powerliftingImg,
  hiit: hiitImg,
};

function ProgramIcon({ id }: { id: ProgramTranslation['id'] }) {
  switch (id) {
    case 'hypertrophy':
      return <Dumbbell className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />;
    case 'powerlifting':
      return <Shield className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />;
    case 'hiit':
      return <Flame className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />;
    case 'coaching':
      return <UserCheck className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />;
  }
}

export default function ProgramsSection({ t, onSelectProgram }: ProgramsSectionProps) {
  return (
    <section
      id="programas"
      className="py-20 sm:py-24 bg-[#050505] border-b border-[#27272C]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#FF3B1F]">
            {t.sectionKicker}
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-white text-balance">
            {t.sectionTitle}
          </h2>
          <p className="mt-4 text-base text-[#D4D4D8] leading-relaxed">
            {t.sectionSubtitle}
          </p>
        </div>

        {/* 4 Training Area Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {t.items.map((item, idx) => {
            const img = PROGRAM_IMAGES[item.id];
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="group relative flex flex-col bg-[#101012] border border-[#27272C] hover:border-[#E10600] rounded-xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_36px_rgba(225,6,0,0.16)]"
              >
                {/* Visual Top Media */}
                <div className="relative h-52 w-full bg-[#16161A] overflow-hidden border-b border-[#27272C]">
                  {img ? (
                    <Image
                      src={img}
                      alt={item.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      referrerPolicy="no-referrer"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    /* Architectural visual container for 1-on-1 Coaching */
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(225,6,0,0.22)_0%,rgba(16,16,18,1)_68%)] flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3 text-center px-6">
                        <div className="w-14 h-14 rounded-xl bg-[#050505] border border-[#E10600]/40 flex items-center justify-center shadow-[0_0_25px_rgba(225,6,0,0.25)]">
                          <UserCheck className="w-7 h-7 text-[#FF3B1F]" aria-hidden="true" />
                        </div>
                        <span className="font-display text-sm uppercase tracking-[0.22em] text-[#D4D4D8]">
                          {item.subtitle}
                        </span>
                      </div>
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#101012] via-[#101012]/20 to-transparent"
                  />
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-medium tracking-wider uppercase text-[#D4D4D8] tabular-nums">
                        {item.index} · {item.subtitle}
                      </span>
                      <div className="w-9 h-9 rounded-lg bg-[#16161A] border border-[#27272C] group-hover:border-[#E10600]/60 flex items-center justify-center transition-colors duration-150">
                        <ProgramIcon id={item.id} />
                      </div>
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-white group-hover:text-[#FF3B1F] transition-colors duration-150">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#27272C]">
                    <button
                      type="button"
                      onClick={() => onSelectProgram(item.title)}
                      className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white group-hover:text-[#FF3B1F] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600] rounded-sm"
                    >
                      <span>{item.cta}</span>
                      <ArrowUpRight
                        className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
