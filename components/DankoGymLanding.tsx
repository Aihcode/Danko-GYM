'use client';

import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import {
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '@/lib/firebase';
import { TRANSLATIONS, type Language, type PlanId } from '@/lib/gym-data';
import {
  compactSiteContentDraft,
  createEmptySiteContentDraft,
  mergeTranslationWithOverrides,
  resolveSiteIcon,
  resolveSiteImage,
  sanitizeSiteContentDraft,
  type LandingIconKey,
  type SiteContentDraft,
  type SiteIconSlot,
  type SiteImageSlot,
} from '@/lib/site-content';
import { usePersistentLanguage } from '@/lib/use-language';
import { useFirebase } from './FirebaseProvider';
import Navbar from './Navbar';
import HeroSection from './HeroSection';
import ProgramsSection from './ProgramsSection';
import MembershipsSection from './MembershipsSection';
import ScheduleContactSection from './ScheduleContactSection';
import Footer from './Footer';
import {
  AdminEditBar,
  IconPickerModal,
  ImagePickerModal,
} from './VisualEditorControls';

export default function DankoGymLanding({
  initialEditMode = false,
}: {
  initialEditMode?: boolean;
}) {
  const [language, setLanguage] = usePersistentLanguage();
  const { user, isAdmin } = useFirebase();

  const [selectedPlan, setSelectedPlan] = useState<PlanId>('pro');
  const [prefill, setPrefill] = useState<{ nonce: number; text: string }>({
    nonce: 0,
    text: '',
  });

  // Saved content from Firestore for active language
  const [savedDraft, setSavedDraft] = useState<SiteContentDraft>(createEmptySiteContentDraft);
  // Active working draft while admin edits (null when not editing or synced with savedDraft)
  const [editingDraft, setEditingDraft] = useState<SiteContentDraft | null>(null);
  const [editMode, setEditMode] = useState(initialEditMode);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const [pickingImageSlot, setPickingImageSlot] = useState<SiteImageSlot | null>(null);
  const [pickingIconSlot, setPickingIconSlot] = useState<SiteIconSlot | null>(null);

  // Subscribe to public site_content/{language} overrides
  useEffect(() => {
    const ref = doc(db, 'site_content', language);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          const clean = sanitizeSiteContentDraft(snap.data());
          setSavedDraft(clean);
        } else {
          setSavedDraft(createEmptySiteContentDraft());
        }
      },
      (error) => {
        // Fallback smoothly to static defaults if rules/offline transient occurs
        void error;
      }
    );
    return () => unsub();
  }, [language]);

  // Turn off edit mode automatically if user logs out or loses admin privilege
  const isEffectiveEditMode = isAdmin && editMode;
  const activeDraft = useMemo(
    () => (isEffectiveEditMode && editingDraft ? editingDraft : savedDraft),
    [isEffectiveEditMode, editingDraft, savedDraft]
  );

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

  const handleLanguageChange = (nextLang: Language) => {
    setLanguage(nextLang);
    setEditingDraft(null);
    setHasUnsavedChanges(false);
    setNotice(null);
  };

  const handleToggleEditMode = () => {
    if (!isAdmin) return;
    if (editMode) {
      setEditMode(false);
      setEditingDraft(null);
      setHasUnsavedChanges(false);
      setPickingImageSlot(null);
      setPickingIconSlot(null);
    } else {
      setEditingDraft(sanitizeSiteContentDraft(savedDraft));
      setHasUnsavedChanges(false);
      setNotice(null);
      setEditMode(true);
    }
  };

  const ensureWorkingDraft = (prev: SiteContentDraft | null): SiteContentDraft => {
    if (prev) return prev;
    return sanitizeSiteContentDraft(savedDraft);
  };

  const handleTextChange = (key: string, nextVal: string) => {
    setEditingDraft((prev) => {
      const baseDraft = ensureWorkingDraft(prev);
      return {
        ...baseDraft,
        texts: {
          ...baseDraft.texts,
          [key]: nextVal,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const handleImageSelect = (slot: SiteImageSlot, value: string) => {
    setEditingDraft((prev) => {
      const baseDraft = ensureWorkingDraft(prev);
      return {
        ...baseDraft,
        images: {
          ...baseDraft.images,
          [slot]: value,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const handleIconSelect = (slot: SiteIconSlot, iconKey: LandingIconKey) => {
    setEditingDraft((prev) => {
      const baseDraft = ensureWorkingDraft(prev);
      return {
        ...baseDraft,
        icons: {
          ...baseDraft.icons,
          [slot]: iconKey,
        },
      };
    });
    setHasUnsavedChanges(true);
  };

  const handleDiscardChanges = () => {
    setEditingDraft(sanitizeSiteContentDraft(savedDraft));
    setHasUnsavedChanges(false);
    setNotice('Cambios descartados.');
  };

  const handleResetAllDefaults = async () => {
    if (!isAdmin || !user) return;
    setSaving(true);
    setNotice(null);
    const empty = createEmptySiteContentDraft();
    try {
      await deleteDoc(doc(db, 'site_content', language));
      setSavedDraft(empty);
      setEditingDraft(empty);
      setHasUnsavedChanges(false);
      setNotice(`Contenido en ${language.toUpperCase()} restaurado a valores originales.`);
    } catch (err) {
      setNotice('No se pudo restaurar el contenido en Firestore.');
      handleFirestoreError(err, OperationType.DELETE, `site_content/${language}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveChanges = async () => {
    if (!isAdmin || !user) return;
    setSaving(true);
    setNotice(null);
    const compacted = compactSiteContentDraft(language, activeDraft);
    const docPath = `site_content/${language}`;
    try {
      await setDoc(
        doc(db, 'site_content', language),
        {
          lang: language,
          texts: compacted.texts,
          images: compacted.images,
          icons: compacted.icons,
          updatedBy: user.email || user.uid,
          updatedAt: serverTimestamp(),
        },
        { merge: false }
      );
      setSavedDraft(compacted);
      setEditingDraft(compacted);
      setHasUnsavedChanges(false);
      setEditMode(false);
      setNotice(`Cambios guardados y publicados (${language.toUpperCase()}).`);
    } catch (err) {
      setNotice('Error al guardar cambios. Verifica tu sesión de administrador.');
      handleFirestoreError(err, OperationType.WRITE, docPath);
    } finally {
      setSaving(false);
    }
  };

  const t = useMemo(
    () => mergeTranslationWithOverrides(TRANSLATIONS[language], activeDraft.texts),
    [language, activeDraft.texts]
  );

  const getImageValue = (slot: SiteImageSlot) => resolveSiteImage(activeDraft, slot);
  const getIconKey = (slot: SiteIconSlot) => resolveSiteIcon(activeDraft, slot);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#050505] text-white flex flex-col">
        <Navbar
          t={t.nav}
          language={language}
          onLanguageChange={handleLanguageChange}
          onJoinClick={() => handleSelectPlan('pro')}
          editMode={isEffectiveEditMode}
          onTextChange={handleTextChange}
        />

        <main className="flex-1">
          <HeroSection
            t={t.hero}
            onViewMemberships={() => scrollToElement('membresias')}
            onBookTrial={() => handleSelectPlan('trial')}
            editMode={isEffectiveEditMode}
            heroBgImage={getImageValue('heroBg')}
            primaryIcon={getIconKey('heroPrimary')}
            secondaryIcon={getIconKey('heroSecondary')}
            onTextChange={handleTextChange}
            onPickImage={setPickingImageSlot}
            onPickIcon={setPickingIconSlot}
          />

          <ProgramsSection
            t={t.programs}
            onSelectProgram={handleSelectProgram}
            editMode={isEffectiveEditMode}
            getImageValue={getImageValue}
            getIconKey={getIconKey}
            onTextChange={handleTextChange}
            onPickImage={setPickingImageSlot}
            onPickIcon={setPickingIconSlot}
          />

          <MembershipsSection
            t={t.memberships}
            selectedPlan={selectedPlan}
            onSelectPlan={handleSelectPlan}
            editMode={isEffectiveEditMode}
            checkIcon={getIconKey('membershipCheck')}
            onTextChange={handleTextChange}
            onPickIcon={setPickingIconSlot}
          />

          <ScheduleContactSection
            t={t.scheduleContact}
            memberships={t.memberships}
            language={language}
            selectedPlan={selectedPlan}
            prefill={prefill}
            onPlanChange={setSelectedPlan}
            editMode={isEffectiveEditMode}
            getIconKey={getIconKey}
            onTextChange={handleTextChange}
            onPickIcon={setPickingIconSlot}
          />
        </main>

        <Footer
          t={t.footer}
          nav={t.nav}
          editMode={isEffectiveEditMode}
          onTextChange={handleTextChange}
        />

        {isAdmin && (
          <AdminEditBar
            language={language}
            editMode={isEffectiveEditMode}
            hasUnsavedChanges={hasUnsavedChanges}
            saving={saving}
            notice={notice}
            onToggleEditMode={handleToggleEditMode}
            onSave={() => void handleSaveChanges()}
            onDiscard={handleDiscardChanges}
            onResetAllDefaults={() => void handleResetAllDefaults()}
            onDismissNotice={() => setNotice(null)}
          />
        )}

        {isEffectiveEditMode && (
          <>
            <ImagePickerModal
              slot={pickingImageSlot}
              currentValue={pickingImageSlot ? getImageValue(pickingImageSlot) : ''}
              onSelect={handleImageSelect}
              onClose={() => setPickingImageSlot(null)}
            />
            <IconPickerModal
              slot={pickingIconSlot}
              currentValue={pickingIconSlot ? getIconKey(pickingIconSlot) : 'dumbbell'}
              onSelect={handleIconSelect}
              onClose={() => setPickingIconSlot(null)}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
