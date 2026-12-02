'use client';

import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { TRANSLATIONS, type Language, type PlanId } from '@/lib/gym-data';
import { usePersistentLanguage } from '@/lib/use-language';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import ProgramsSection from './ProgramsSection';
import MembershipsSection from './MembershipsSection';
import ScheduleContactSection from './ScheduleContactSection';
import Footer from './Footer';

export default function DankoGymLanding() {
  const [language, setLanguage] = usePersistentLanguage();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('pro');
  const [prefill, setPrefill] = useState<{ nonce: number; text: string }>({
    nonce: 0,
    text: '',
  });

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPlan = (planId: PlanId) => {
    setSelectedPlan(planId);
    scrollToElement('contacto');
  };

  const handleSelectProgram = (programTitle: string) => {
    const templateByLang: Record<Language, string> = {
      es: `Hola, me interesa obtener información sobre ${programTitle}.`,
      en: `Hello, I would like information about ${programTitle}.`,
      fr: `Bonjour, je souhaite obtenir des informations sur ${programTitle}.`,
      ht: `Bonjou, mwen ta renmen jwenn enfòmasyon sou ${programTitle}.`,
    };
    setPrefill((prev) => ({
      nonce: prev.nonce + 1,
      text: templateByLang[language],
    }));
    scrollToElement('contacto');
  };

  const t = TRANSLATIONS[language];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-white flex flex-col">
        <Navbar
          t={t.nav}
          language={language}
          onLanguageChange={setLanguage}
          onJoinClick={() => handleSelectPlan('pro')}
        />

        <main className="flex-1">
          <HeroSection
            t={t.hero}
            onViewMemberships={() => scrollToElement('membresias')}
            onBookTrial={() => handleSelectPlan('trial')}
          />

          <ProgramsSection t={t.programs} onSelectProgram={handleSelectProgram} />

          <MembershipsSection
            t={t.memberships}
            selectedPlan={selectedPlan}
            onSelectPlan={handleSelectPlan}
          />

          <ScheduleContactSection
            t={t.scheduleContact}
            memberships={t.memberships}
            language={language}
            selectedPlan={selectedPlan}
            prefill={prefill}
            onPlanChange={setSelectedPlan}
          />
        </main>

        <Footer t={t.footer} nav={t.nav} />
      </div>
    </MotionConfig>
  );
}
