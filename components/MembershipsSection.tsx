'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import type { GymTranslation, PlanId } from '@/lib/gym-data';

interface MembershipsSectionProps {
  t: GymTranslation['memberships'];
  selectedPlan: PlanId;
  onSelectPlan: (planId: PlanId) => void;
}

export default function MembershipsSection({
  t,
  selectedPlan,
  onSelectPlan,
}: MembershipsSectionProps) {
  return (
    <section
      id="membresias"
      className="py-20 sm:py-24 bg-[#101012] border-b border-[#27272C]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {t.plans.map((plan, idx) => {
            const isPopular = Boolean(plan.highlighted);
            const isSelected = selectedPlan === plan.id;

            return (
              <motion.article
                key={plan.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                className={`relative flex flex-col justify-between rounded-xl p-7 sm:p-8 transition-all duration-200 ${
                  isPopular
                    ? 'bg-[#16161A] border border-[#E10600] shadow-[0_0_45px_rgba(225,6,0,0.2)]'
                    : 'bg-[#050505] border border-[#27272C] hover:border-[#E10600]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 min-h-[24px]">
                    <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#FF3B1F] whitespace-nowrap">
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-display text-5xl font-bold text-white tabular-nums">
                      {plan.price}
                    </span>
                    <span className="text-sm text-[#D4D4D8] font-medium">{plan.period}</span>
                  </div>

                  <p className="mt-4 text-sm text-[#D4D4D8] leading-relaxed">
                    {plan.description}
                  </p>

                  <ul className="mt-7 pt-6 border-t border-[#27272C] space-y-3.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm text-[#D4D4D8]">
                        <Check
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            isPopular ? 'text-[#FF3B1F]' : 'text-[#E10600]'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectPlan(plan.id)}
                    aria-pressed={isSelected}
                    className={`w-full py-3.5 px-5 min-h-[48px] font-display text-base font-semibold uppercase tracking-wider rounded-md transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      isPopular
                        ? 'bg-[#E10600] hover:bg-[#FF3B1F] text-white shadow-[0_0_24px_rgba(225,6,0,0.35)]'
                        : isSelected
                          ? 'bg-[#E10600] text-white'
                          : 'bg-[#16161A] hover:bg-[#E10600] text-white border border-[#27272C] hover:border-[#E10600]'
                    }`}
                  >
                    {plan.cta}
                  </button>
                  <Link
                    href="/portal"
                    className="block text-center text-xs font-medium text-[#D4D4D8]/80 hover:text-[#FF3B1F] py-1 transition-colors"
                  >
                    Google Pay →
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
