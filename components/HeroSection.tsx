'use client';

import { motion } from 'motion/react';
import type { GymTranslation } from '@/lib/gym-data';
import type { LandingIconKey, SiteIconSlot, SiteImageSlot } from '@/lib/site-content';
import DankoLogo from './DankoLogo';
import SiteIcon from './SiteIcon';
import SiteImageMedia from './SiteImageMedia';
import { EditableText, EditMediaActionButton } from './VisualEditorControls';

interface HeroSectionProps {
  t: GymTranslation['hero'];
  onViewMemberships: () => void;
  onBookTrial: () => void;
  editMode: boolean;
  heroBgImage: string;
  primaryIcon: LandingIconKey;
  secondaryIcon: LandingIconKey;
  onTextChange: (key: string, value: string) => void;
  onPickImage: (slot: SiteImageSlot) => void;
  onPickIcon: (slot: SiteIconSlot) => void;
}

export default function HeroSection({
  t,
  onViewMemberships,
  onBookTrial,
  editMode,
  heroBgImage,
  primaryIcon,
  secondaryIcon,
  onTextChange,
  onPickImage,
  onPickIcon,
}: HeroSectionProps) {
  const stats = [
    {
      id: 'area',
      value: t.stats.areaValue,
      label: t.stats.areaLabel,
      valueKey: 'hero.stats.areaValue',
      labelKey: 'hero.stats.areaLabel',
    },
    {
      id: 'open',
      value: t.stats.openValue,
      label: t.stats.openLabel,
      valueKey: 'hero.stats.openValue',
      labelKey: 'hero.stats.openLabel',
    },
    {
      id: 'equip',
      value: t.stats.equipValue,
      label: t.stats.equipLabel,
      valueKey: 'hero.stats.equipValue',
      labelKey: 'hero.stats.equipLabel',
    },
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
              <EditableText
                editMode={editMode}
                value={t.kicker}
                textKey="hero.kicker"
                onChange={onTextChange}
                inputClassName="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#FF3B1F]"
              />
            </p>

            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tight leading-[0.96] text-white text-balance max-w-2xl">
              <EditableText
                editMode={editMode}
                value={t.headline}
                textKey="hero.headline"
                onChange={onTextChange}
                inputClassName="font-display text-3xl sm:text-5xl font-bold uppercase"
              />
            </h1>

            <div className="mt-6 text-base sm:text-lg text-[#D4D4D8] leading-relaxed max-w-xl">
              <EditableText
                editMode={editMode}
                value={t.subheadline}
                textKey="hero.subheadline"
                onChange={onTextChange}
                multiline
              />
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {editMode ? (
                <div className="flex items-center gap-2 px-4 py-2.5 min-h-[48px] bg-[#E10600]/80 rounded-md border border-dashed border-white/60">
                  <div className="w-44">
                    <EditableText
                      editMode={true}
                      value={t.primaryCta}
                      textKey="hero.primaryCta"
                      onChange={onTextChange}
                      inputClassName="font-display text-sm font-semibold uppercase"
                      maxLength={50}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onPickIcon('heroPrimary')}
                    title="Cambiar icono botón principal"
                    aria-label="Cambiar icono botón principal"
                    className="p-2 rounded bg-[#050505]/70 hover:bg-[#050505] border border-white/40 text-white cursor-pointer"
                  >
                    <SiteIcon iconKey={primaryIcon} className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onViewMemberships}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-base font-semibold uppercase tracking-wider rounded-md shadow-[0_0_28px_rgba(225,6,0,0.4)] transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{t.primaryCta}</span>
                  <SiteIcon iconKey={primaryIcon} className="w-4 h-4" />
                </button>
              )}

              {editMode ? (
                <div className="flex items-center gap-2 px-4 py-2.5 min-h-[48px] bg-[#101012] rounded-md border border-dashed border-[#FF3B1F]/70">
                  <button
                    type="button"
                    onClick={() => onPickIcon('heroSecondary')}
                    title="Cambiar icono botón secundario"
                    aria-label="Cambiar icono botón secundario"
                    className="p-2 rounded bg-[#16161A] hover:bg-[#E10600] border border-[#27272C] text-white cursor-pointer"
                  >
                    <SiteIcon iconKey={secondaryIcon} className="w-4 h-4 text-[#FF3B1F]" />
                  </button>
                  <div className="w-44">
                    <EditableText
                      editMode={true}
                      value={t.secondaryCta}
                      textKey="hero.secondaryCta"
                      onChange={onTextChange}
                      inputClassName="font-display text-sm font-semibold uppercase"
                      maxLength={50}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onBookTrial}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] bg-[#101012] hover:bg-[#16161A] text-white border border-[#27272C] hover:border-[#E10600] font-display text-base font-semibold uppercase tracking-wider rounded-md transition-all duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600]"
                >
                  <SiteIcon iconKey={secondaryIcon} className="w-4 h-4 text-[#FF3B1F]" />
                  <span>{t.secondaryCta}</span>
                </button>
              )}
            </div>
          </motion.div>

          {/* Right Featured Emblem & Facility Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex"
          >
            <div className="relative w-full min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden bg-[#050505] flex flex-col items-center justify-center p-6 sm:p-8 border border-[#27272C]/60">
              <SiteImageMedia
                value={heroBgImage}
                alt="DANKO GYM interior"
                sizes="(max-width: 1024px) 100vw, 42vw"
                priority
                className="object-cover opacity-35"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(5,5,5,0.45)_0%,rgba(5,5,5,0.92)_75%,#050505_100%)]"
              />

              {editMode && (
                <div className="absolute top-3 right-3 z-20">
                  <EditMediaActionButton
                    kind="image"
                    label="Cambiar Imagen"
                    onClick={() => onPickImage('heroBg')}
                  />
                </div>
              )}

              <div className="relative z-10 flex flex-col items-center text-center w-full">
                <DankoLogo variant="hero" alt="DANKO GYM Emblem" />
                <div className="mt-6 w-full max-w-xs text-xs font-semibold uppercase tracking-[0.24em] text-[#D4D4D8]">
                  <EditableText
                    editMode={editMode}
                    value={t.emblemCaption}
                    textKey="hero.emblemCaption"
                    onChange={onTextChange}
                    inputClassName="text-xs font-semibold uppercase tracking-[0.2em] text-center"
                    maxLength={80}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Key Facility Indicators Strip */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#27272C] bg-[#101012] border border-[#27272C] rounded-xl overflow-hidden">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="px-6 py-5 flex items-baseline justify-between sm:justify-start gap-4"
            >
              <span className="font-display text-3xl sm:text-4xl font-bold text-white tabular-nums tracking-tight whitespace-nowrap shrink-0">
                <EditableText
                  editMode={editMode}
                  value={stat.value}
                  textKey={stat.valueKey}
                  onChange={onTextChange}
                  inputClassName="font-display text-2xl font-bold w-28"
                  maxLength={24}
                />
              </span>
              <span className="text-sm text-[#D4D4D8] flex-1">
                <EditableText
                  editMode={editMode}
                  value={stat.label}
                  textKey={stat.labelKey}
                  onChange={onTextChange}
                  inputClassName="text-sm"
                  maxLength={80}
                />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
