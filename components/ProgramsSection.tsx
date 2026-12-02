'use client';

import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import type { GymTranslation, ProgramTranslation } from '@/lib/gym-data';
import type { LandingIconKey, SiteIconSlot, SiteImageSlot } from '@/lib/site-content';
import SiteIcon from './SiteIcon';
import SiteImageMedia from './SiteImageMedia';
import { EditableText, EditMediaActionButton } from './VisualEditorControls';

interface ProgramsSectionProps {
  t: GymTranslation['programs'];
  onSelectProgram: (programTitle: string) => void;
  editMode: boolean;
  getImageValue: (slot: SiteImageSlot) => string;
  getIconKey: (slot: SiteIconSlot) => LandingIconKey;
  onTextChange: (key: string, value: string) => void;
  onPickImage: (slot: SiteImageSlot) => void;
  onPickIcon: (slot: SiteIconSlot) => void;
}

const SLOT_BY_PROGRAM_ID: Record<ProgramTranslation['id'], { img: SiteImageSlot; icon: SiteIconSlot }> = {
  hypertrophy: { img: 'prog_hypertrophy', icon: 'prog_hypertrophy' },
  powerlifting: { img: 'prog_powerlifting', icon: 'prog_powerlifting' },
  hiit: { img: 'prog_hiit', icon: 'prog_hiit' },
  coaching: { img: 'prog_coaching', icon: 'prog_coaching' },
};

export default function ProgramsSection({
  t,
  onSelectProgram,
  editMode,
  getImageValue,
  getIconKey,
  onTextChange,
  onPickImage,
  onPickIcon,
}: ProgramsSectionProps) {
  return (
    <section
      id="programas"
      className="py-20 sm:py-24 bg-[#050505] border-b border-[#27272C]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.22em] uppercase text-[#FF3B1F]">
            <EditableText
              editMode={editMode}
              value={t.sectionKicker}
              textKey="programs.sectionKicker"
              onChange={onTextChange}
              inputClassName="text-xs font-semibold tracking-[0.2em] uppercase text-[#FF3B1F]"
            />
          </p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-white text-balance">
            <EditableText
              editMode={editMode}
              value={t.sectionTitle}
              textKey="programs.sectionTitle"
              onChange={onTextChange}
              inputClassName="font-display text-2xl sm:text-3xl font-bold uppercase"
            />
          </h2>
          <div className="mt-4 text-base text-[#D4D4D8] leading-relaxed">
            <EditableText
              editMode={editMode}
              value={t.sectionSubtitle}
              textKey="programs.sectionSubtitle"
              onChange={onTextChange}
              multiline
            />
          </div>
        </div>

        {/* 4 Training Area Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          {t.items.map((item, idx) => {
            const slots = SLOT_BY_PROGRAM_ID[item.id];
            const imgVal = getImageValue(slots.img);
            const iconKey = getIconKey(slots.icon);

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
                  {imgVal && imgVal !== 'none' ? (
                    <SiteImageMedia
                      value={imgVal}
                      alt={item.title}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_25%,rgba(225,6,0,0.22)_0%,rgba(16,16,18,1)_68%)] flex items-center justify-center">
                      <div className="flex flex-col items-center gap-3 text-center px-6">
                        <div className="w-14 h-14 rounded-xl bg-[#050505] border border-[#E10600]/40 flex items-center justify-center shadow-[0_0_25px_rgba(225,6,0,0.25)]">
                          <SiteIcon iconKey={iconKey} className="w-7 h-7 text-[#FF3B1F]" />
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

                  {editMode && (
                    <div className="absolute top-3 right-3 z-20">
                      <EditMediaActionButton
                        kind="image"
                        label="Cambiar Imagen"
                        onClick={() => onPickImage(slots.img)}
                      />
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      {editMode ? (
                        <div className="flex items-center gap-2 flex-1">
                          <div className="w-14">
                            <EditableText
                              editMode={true}
                              value={item.index}
                              textKey={`programs.items.${idx}.index`}
                              onChange={onTextChange}
                              inputClassName="text-xs text-center"
                              maxLength={8}
                            />
                          </div>
                          <EditableText
                            editMode={true}
                            value={item.subtitle}
                            textKey={`programs.items.${idx}.subtitle`}
                            onChange={onTextChange}
                            inputClassName="text-xs uppercase tracking-wider"
                            maxLength={80}
                          />
                        </div>
                      ) : (
                        <span className="text-xs font-medium tracking-wider uppercase text-[#D4D4D8] tabular-nums">
                          {item.index} · {item.subtitle}
                        </span>
                      )}

                      {editMode ? (
                        <button
                          type="button"
                          onClick={() => onPickIcon(slots.icon)}
                          title="Cambiar icono del programa"
                          aria-label={`Cambiar icono de ${item.title}`}
                          className="inline-flex items-center gap-1.5 px-2.5 h-9 rounded-lg bg-[#16161A] border border-dashed border-[#FF3B1F] hover:bg-[#E10600]/20 text-white text-[11px] font-semibold cursor-pointer shrink-0"
                        >
                          <SiteIcon iconKey={iconKey} className="w-4 h-4 text-[#FF3B1F]" />
                          <span>Icono</span>
                        </button>
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-[#16161A] border border-[#27272C] group-hover:border-[#E10600]/60 flex items-center justify-center transition-colors duration-150 shrink-0">
                          <SiteIcon iconKey={iconKey} className="w-5 h-5 text-[#FF3B1F]" />
                        </div>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-white group-hover:text-[#FF3B1F] transition-colors duration-150">
                      <EditableText
                        editMode={editMode}
                        value={item.title}
                        textKey={`programs.items.${idx}.title`}
                        onChange={onTextChange}
                        inputClassName="font-display text-xl font-bold uppercase"
                        maxLength={90}
                      />
                    </h3>

                    <div className="mt-3 text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                      <EditableText
                        editMode={editMode}
                        value={item.description}
                        textKey={`programs.items.${idx}.description`}
                        onChange={onTextChange}
                        multiline
                      />
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#27272C]">
                    {editMode ? (
                      <div className="max-w-xs">
                        <EditableText
                          editMode={true}
                          value={item.cta}
                          textKey={`programs.items.${idx}.cta`}
                          onChange={onTextChange}
                          inputClassName="text-sm font-semibold uppercase tracking-wider"
                          maxLength={60}
                        />
                      </div>
                    ) : (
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
                    )}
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
