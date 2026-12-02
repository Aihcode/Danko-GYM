'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone, RotateCcw, Send } from 'lucide-react';
import { enqueueEmailNotification } from '@/lib/gmail';
import {
  getPlanDisplayLabel,
  hasValidationErrors,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
  type GymTranslation,
  type Language,
  type PlanId,
} from '@/lib/gym-data';

interface ScheduleContactSectionProps {
  t: GymTranslation['scheduleContact'];
  memberships: GymTranslation['memberships'];
  language: Language;
  selectedPlan: PlanId;
  prefill: { nonce: number; text: string };
  onPlanChange: (plan: PlanId) => void;
}

export default function ScheduleContactSection({
  t,
  memberships,
  language,
  selectedPlan,
  prefill,
  onPlanChange,
}: ScheduleContactSectionProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [messageDraft, setMessageDraft] = useState('');
  const [appliedNonce, setAppliedNonce] = useState(0);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedData, setSubmittedData] = useState<ContactFormValues | null>(null);

  const effectiveMessage =
    prefill.nonce > appliedNonce && prefill.text ? prefill.text : messageDraft;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const values: ContactFormValues = {
      name,
      phone,
      plan: selectedPlan,
      message: effectiveMessage,
    };
    const nextErrors = validateContactForm(values, language);
    setErrors(nextErrors);

    if (!hasValidationErrors(nextErrors)) {
      const cleanValues = {
        ...values,
        name: values.name.trim(),
        phone: values.phone.trim(),
        message: values.message.trim(),
      };
      setSubmittedData(cleanValues);

      const planLabel = getPlanDisplayLabel(cleanValues.plan, language);
      void enqueueEmailNotification({
        eventType: 'contact_request',
        senderName: cleanValues.name,
        subject: `[DANKO GYM] Nueva solicitud: ${cleanValues.name} (${planLabel})`,
        bodyText: [
          'Nueva solicitud recibida desde la web de DANKO GYM:',
          `Nombre: ${cleanValues.name}`,
          `Teléfono / WhatsApp: ${cleanValues.phone}`,
          `Plan de interés: ${planLabel}`,
          `Mensaje: ${cleanValues.message}`,
        ].join('\n'),
      }).catch(() => {
        // Confirmation still shown smoothly even if network is offline
      });
    }
  };

  const handleReset = () => {
    setName('');
    setPhone('');
    setMessageDraft('');
    setAppliedNonce(prefill.nonce);
    setErrors({});
    setSubmittedData(null);
  };

  return (
    <section
      id="horarios"
      className="py-20 sm:py-24 bg-[#050505] border-b border-[#27272C]"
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

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Schedule & Location */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-7">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  {t.hoursTitle}
                </h3>
              </div>

              <dl className="mt-5 divide-y divide-[#27272C]">
                {t.hoursRows.map((row) => (
                  <div key={row.days} className="py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-sm text-[#D4D4D8]">{row.days}</dt>
                    <dd className="text-sm font-semibold text-white tabular-nums whitespace-nowrap">
                      {row.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-7 space-y-5">
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                {t.locationTitle}
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#FF3B1F] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {t.addressLabel}
                    </p>
                    <p className="mt-0.5 text-white font-medium">{t.addressValue}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#FF3B1F] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {t.phoneLabel}
                    </p>
                    <p className="mt-0.5 text-white font-medium tabular-nums">{t.phoneValue}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#FF3B1F] mt-1 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {t.emailLabel}
                    </p>
                    <p className="mt-0.5 text-white font-medium">{t.emailValue}</p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-[#27272C]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F]">
                  {t.trialBannerTitle}
                </p>
                <p className="mt-1.5 text-sm text-[#D4D4D8] leading-relaxed">
                  {t.trialBannerDesc}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Contact Form */}
          <div id="contacto" className="lg:col-span-7 scroll-mt-24">
            <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-8">
              {submittedData ? (
                <div role="status" className="py-4 space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#E10600]/15 border border-[#E10600]/50 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-[#FF3B1F]" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                        {t.confirmation.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-[#D4D4D8] leading-relaxed">
                        {t.confirmation.subtitle}
                      </p>
                    </div>
                  </div>

                  <dl className="border-y border-[#27272C] py-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                        {t.confirmation.nameField}
                      </dt>
                      <dd className="mt-1 font-semibold text-white">{submittedData.name}</dd>
                    </div>

                    <div>
                      <dt className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                        {t.confirmation.phoneField}
                      </dt>
                      <dd className="mt-1 font-semibold text-white tabular-nums">
                        {submittedData.phone}
                      </dd>
                    </div>

                    <div className="sm:col-span-2">
                      <dt className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                        {t.confirmation.planField}
                      </dt>
                      <dd className="mt-1 font-semibold text-[#FF3B1F]">
                        {getPlanDisplayLabel(submittedData.plan, language)}
                      </dd>
                    </div>

                    <div className="sm:col-span-2">
                      <dt className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                        {t.confirmation.messageField}
                      </dt>
                      <dd className="mt-1 text-[#D4D4D8]">{submittedData.message}</dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#16161A] hover:bg-[#E10600] text-white border border-[#27272C] hover:border-[#E10600] font-display text-sm font-semibold uppercase tracking-wider rounded-md transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E10600]"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{t.confirmation.resetCta}</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-wide text-white">
                      {t.formTitle}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#D4D4D8]">{t.formSubtitle}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-white mb-2"
                      >
                        {t.nameLabel}
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder={t.namePlaceholder}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        className="w-full px-4 py-3 min-h-[46px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-white placeholder:text-[#D4D4D8]/45 text-sm transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-[#E10600]"
                      />
                      {errors.name && (
                        <p id="contact-name-error" role="alert" className="mt-1.5 text-xs text-[#FF3B1F]">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-sm font-medium text-white mb-2"
                      >
                        {t.phoneInputLabel}
                      </label>
                      <input
                        id="contact-phone"
                        name="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) {
                            setErrors((prev) => ({ ...prev, phone: undefined }));
                          }
                        }}
                        placeholder={t.phoneInputPlaceholder}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                        className="w-full px-4 py-3 min-h-[46px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-white placeholder:text-[#D4D4D8]/45 text-sm transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-[#E10600]"
                      />
                      {errors.phone && (
                        <p id="contact-phone-error" role="alert" className="mt-1.5 text-xs text-[#FF3B1F]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-plan"
                      className="block text-sm font-medium text-white mb-2"
                    >
                      {t.planLabel}
                    </label>
                    <select
                      id="contact-plan"
                      name="plan"
                      value={selectedPlan}
                      onChange={(e) => onPlanChange(e.target.value as PlanId)}
                      className="w-full px-4 py-3 min-h-[46px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-white text-sm transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-[#E10600] cursor-pointer"
                    >
                      {memberships.plans.map((plan) => (
                        <option key={plan.id} value={plan.id} className="bg-[#101012] text-white">
                          {plan.name} ({plan.price}
                          {plan.period})
                        </option>
                      ))}
                      <option value="trial" className="bg-[#101012] text-white">
                        {memberships.trialOptionLabel}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-white mb-2"
                    >
                      {t.messageLabel}
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={effectiveMessage}
                      onChange={(e) => {
                        setMessageDraft(e.target.value);
                        setAppliedNonce(prefill.nonce);
                        if (errors.message) {
                          setErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      placeholder={t.messagePlaceholder}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="w-full px-4 py-3 bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-white placeholder:text-[#D4D4D8]/45 text-sm transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-[#E10600]"
                    />
                    {errors.message && (
                      <p id="contact-message-error" role="alert" className="mt-1.5 text-xs text-[#FF3B1F]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 min-h-[48px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-base font-semibold uppercase tracking-wider rounded-md shadow-[0_0_24px_rgba(225,6,0,0.35)] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>{t.submitCta}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
