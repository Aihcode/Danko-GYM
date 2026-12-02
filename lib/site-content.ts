import { TRANSLATIONS, type GymTranslation, type Language } from './gym-data';

export type LandingPresetImageKey =
  | 'hero_gym'
  | 'hypertrophy'
  | 'powerlifting'
  | 'hiit'
  | 'danko_logo'
  | 'store_whey'
  | 'store_belt'
  | 'store_hoodie'
  | 'store_shaker';

export type SiteImageSlot =
  | 'heroBg'
  | 'prog_hypertrophy'
  | 'prog_powerlifting'
  | 'prog_hiit'
  | 'prog_coaching';

export type SiteIconSlot =
  | 'heroPrimary'
  | 'heroSecondary'
  | 'prog_hypertrophy'
  | 'prog_powerlifting'
  | 'prog_hiit'
  | 'prog_coaching'
  | 'membershipCheck'
  | 'hoursClock'
  | 'contactAddress'
  | 'contactPhone'
  | 'contactEmail'
  | 'contactSubmit';

export type LandingIconKey =
  | 'arrowRight'
  | 'calendarCheck'
  | 'dumbbell'
  | 'shield'
  | 'flame'
  | 'userCheck'
  | 'check'
  | 'checkCircle'
  | 'clock'
  | 'mapPin'
  | 'phone'
  | 'mail'
  | 'send'
  | 'trophy'
  | 'zap'
  | 'heartPulse'
  | 'target'
  | 'award'
  | 'activity'
  | 'sparkles';

export interface SiteContentDraft {
  texts: Record<string, string>;
  images: Partial<Record<SiteImageSlot, string>>;
  icons: Partial<Record<SiteIconSlot, LandingIconKey>>;
}

export const SITE_IMAGE_SLOTS: SiteImageSlot[] = [
  'heroBg',
  'prog_hypertrophy',
  'prog_powerlifting',
  'prog_hiit',
  'prog_coaching',
];

export const SITE_ICON_SLOTS: SiteIconSlot[] = [
  'heroPrimary',
  'heroSecondary',
  'prog_hypertrophy',
  'prog_powerlifting',
  'prog_hiit',
  'prog_coaching',
  'membershipCheck',
  'hoursClock',
  'contactAddress',
  'contactPhone',
  'contactEmail',
  'contactSubmit',
];

export const LANDING_PRESET_IMAGE_KEYS: LandingPresetImageKey[] = [
  'hero_gym',
  'hypertrophy',
  'powerlifting',
  'hiit',
  'danko_logo',
  'store_whey',
  'store_belt',
  'store_hoodie',
  'store_shaker',
];

export const LANDING_ICON_KEYS: LandingIconKey[] = [
  'dumbbell',
  'flame',
  'shield',
  'userCheck',
  'trophy',
  'zap',
  'heartPulse',
  'target',
  'award',
  'activity',
  'calendarCheck',
  'check',
  'checkCircle',
  'arrowRight',
  'clock',
  'mapPin',
  'phone',
  'mail',
  'send',
  'sparkles',
];

export const DEFAULT_SITE_IMAGES: Record<SiteImageSlot, string> = {
  heroBg: 'preset:hero_gym',
  prog_hypertrophy: 'preset:hypertrophy',
  prog_powerlifting: 'preset:powerlifting',
  prog_hiit: 'preset:hiit',
  prog_coaching: 'none',
};

export const DEFAULT_SITE_ICONS: Record<SiteIconSlot, LandingIconKey> = {
  heroPrimary: 'arrowRight',
  heroSecondary: 'calendarCheck',
  prog_hypertrophy: 'dumbbell',
  prog_powerlifting: 'shield',
  prog_hiit: 'flame',
  prog_coaching: 'userCheck',
  membershipCheck: 'check',
  hoursClock: 'clock',
  contactAddress: 'mapPin',
  contactPhone: 'phone',
  contactEmail: 'mail',
  contactSubmit: 'send',
};

export const MAX_IMAGE_DATA_URL_LENGTH = 200_000;
export const MAX_TEXT_OVERRIDES = 140;
export const MAX_TEXT_VALUE_LENGTH = 600;

export function createEmptySiteContentDraft(): SiteContentDraft {
  return {
    texts: {},
    images: {},
    icons: {},
  };
}

export function isValidLandingIconKey(value: unknown): value is LandingIconKey {
  return typeof value === 'string' && (LANDING_ICON_KEYS as string[]).includes(value);
}

export function isValidSiteImageSlot(value: unknown): value is SiteImageSlot {
  return typeof value === 'string' && (SITE_IMAGE_SLOTS as string[]).includes(value);
}

export function isValidSiteIconSlot(value: unknown): value is SiteIconSlot {
  return typeof value === 'string' && (SITE_ICON_SLOTS as string[]).includes(value);
}

export function isValidSiteImageValue(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed === 'none') return true;
  if (trimmed.startsWith('preset:')) {
    const key = trimmed.slice('preset:'.length);
    return (LANDING_PRESET_IMAGE_KEYS as string[]).includes(key);
  }
  if (/^https:\/\/picsum\.photos\/[^\s]{3,300}$/.test(trimmed)) {
    return true;
  }
  if (
    /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed) &&
    trimmed.length <= MAX_IMAGE_DATA_URL_LENGTH
  ) {
    return true;
  }
  return false;
}

export function sanitizeSiteContentDraft(raw: unknown): SiteContentDraft {
  const result = createEmptySiteContentDraft();
  if (!raw || typeof raw !== 'object') {
    return result;
  }

  const record = raw as Record<string, unknown>;

  if (record.texts && typeof record.texts === 'object') {
    const entries = Object.entries(record.texts as Record<string, unknown>);
    for (const [key, val] of entries) {
      if (Object.keys(result.texts).length >= MAX_TEXT_OVERRIDES) break;
      if (
        typeof key === 'string' &&
        key.length >= 2 &&
        key.length <= 80 &&
        /^[a-zA-Z0-9._-]+$/.test(key) &&
        typeof val === 'string'
      ) {
        const cleaned = val.trim().slice(0, MAX_TEXT_VALUE_LENGTH);
        if (cleaned.length > 0) {
          result.texts[key] = cleaned;
        }
      }
    }
  }

  if (record.images && typeof record.images === 'object') {
    for (const [slot, val] of Object.entries(record.images as Record<string, unknown>)) {
      if (isValidSiteImageSlot(slot) && isValidSiteImageValue(val)) {
        result.images[slot] = val.trim();
      }
    }
  }

  if (record.icons && typeof record.icons === 'object') {
    for (const [slot, val] of Object.entries(record.icons as Record<string, unknown>)) {
      if (isValidSiteIconSlot(slot) && isValidLandingIconKey(val)) {
        result.icons[slot] = val;
      }
    }
  }

  return result;
}

export function resolveSiteImage(
  draft: SiteContentDraft,
  slot: SiteImageSlot
): string {
  const override = draft.images[slot];
  if (override && isValidSiteImageValue(override)) {
    return override;
  }
  return DEFAULT_SITE_IMAGES[slot];
}

export function resolveSiteIcon(
  draft: SiteContentDraft,
  slot: SiteIconSlot
): LandingIconKey {
  const override = draft.icons[slot];
  if (override && isValidLandingIconKey(override)) {
    return override;
  }
  return DEFAULT_SITE_ICONS[slot];
}

function pickText(texts: Record<string, string>, key: string, fallback: string): string {
  const val = texts[key];
  if (typeof val === 'string' && val.trim().length > 0) {
    return val;
  }
  return fallback;
}

/**
 * Produces a merged GymTranslation from a base language dictionary and flat dot-path text overrides.
 * Keeps nested structure type-safe without mutating the base dictionary.
 */
export function mergeTranslationWithOverrides(
  base: GymTranslation,
  texts: Record<string, string>
): GymTranslation {
  if (!texts || Object.keys(texts).length === 0) {
    return base;
  }

  return {
    ...base,
    nav: {
      ...base.nav,
      home: pickText(texts, 'nav.home', base.nav.home),
      programs: pickText(texts, 'nav.programs', base.nav.programs),
      memberships: pickText(texts, 'nav.memberships', base.nav.memberships),
      schedule: pickText(texts, 'nav.schedule', base.nav.schedule),
      contact: pickText(texts, 'nav.contact', base.nav.contact),
      joinCta: pickText(texts, 'nav.joinCta', base.nav.joinCta),
    },
    hero: {
      ...base.hero,
      kicker: pickText(texts, 'hero.kicker', base.hero.kicker),
      headline: pickText(texts, 'hero.headline', base.hero.headline),
      subheadline: pickText(texts, 'hero.subheadline', base.hero.subheadline),
      primaryCta: pickText(texts, 'hero.primaryCta', base.hero.primaryCta),
      secondaryCta: pickText(texts, 'hero.secondaryCta', base.hero.secondaryCta),
      emblemCaption: pickText(texts, 'hero.emblemCaption', base.hero.emblemCaption),
      stats: {
        areaValue: pickText(texts, 'hero.stats.areaValue', base.hero.stats.areaValue),
        areaLabel: pickText(texts, 'hero.stats.areaLabel', base.hero.stats.areaLabel),
        openValue: pickText(texts, 'hero.stats.openValue', base.hero.stats.openValue),
        openLabel: pickText(texts, 'hero.stats.openLabel', base.hero.stats.openLabel),
        equipValue: pickText(texts, 'hero.stats.equipValue', base.hero.stats.equipValue),
        equipLabel: pickText(texts, 'hero.stats.equipLabel', base.hero.stats.equipLabel),
      },
    },
    programs: {
      ...base.programs,
      sectionKicker: pickText(texts, 'programs.sectionKicker', base.programs.sectionKicker),
      sectionTitle: pickText(texts, 'programs.sectionTitle', base.programs.sectionTitle),
      sectionSubtitle: pickText(texts, 'programs.sectionSubtitle', base.programs.sectionSubtitle),
      items: base.programs.items.map((item, idx) => ({
        ...item,
        index: pickText(texts, `programs.items.${idx}.index`, item.index),
        title: pickText(texts, `programs.items.${idx}.title`, item.title),
        subtitle: pickText(texts, `programs.items.${idx}.subtitle`, item.subtitle),
        description: pickText(texts, `programs.items.${idx}.description`, item.description),
        cta: pickText(texts, `programs.items.${idx}.cta`, item.cta),
      })),
    },
    memberships: {
      ...base.memberships,
      sectionKicker: pickText(texts, 'memberships.sectionKicker', base.memberships.sectionKicker),
      sectionTitle: pickText(texts, 'memberships.sectionTitle', base.memberships.sectionTitle),
      sectionSubtitle: pickText(texts, 'memberships.sectionSubtitle', base.memberships.sectionSubtitle),
      plans: base.memberships.plans.map((plan, idx) => ({
        ...plan,
        name: pickText(texts, `memberships.plans.${idx}.name`, plan.name),
        price: pickText(texts, `memberships.plans.${idx}.price`, plan.price),
        period: pickText(texts, `memberships.plans.${idx}.period`, plan.period),
        badge: plan.badge ? pickText(texts, `memberships.plans.${idx}.badge`, plan.badge) : plan.badge,
        description: pickText(texts, `memberships.plans.${idx}.description`, plan.description),
        cta: pickText(texts, `memberships.plans.${idx}.cta`, plan.cta),
        features: plan.features.map((feat, fIdx) =>
          pickText(texts, `memberships.plans.${idx}.features.${fIdx}`, feat)
        ),
      })),
    },
    scheduleContact: {
      ...base.scheduleContact,
      sectionKicker: pickText(texts, 'scheduleContact.sectionKicker', base.scheduleContact.sectionKicker),
      sectionTitle: pickText(texts, 'scheduleContact.sectionTitle', base.scheduleContact.sectionTitle),
      sectionSubtitle: pickText(texts, 'scheduleContact.sectionSubtitle', base.scheduleContact.sectionSubtitle),
      hoursTitle: pickText(texts, 'scheduleContact.hoursTitle', base.scheduleContact.hoursTitle),
      hoursRows: base.scheduleContact.hoursRows.map((row, idx) => ({
        days: pickText(texts, `scheduleContact.hoursRows.${idx}.days`, row.days),
        hours: pickText(texts, `scheduleContact.hoursRows.${idx}.hours`, row.hours),
      })),
      locationTitle: pickText(texts, 'scheduleContact.locationTitle', base.scheduleContact.locationTitle),
      addressLabel: pickText(texts, 'scheduleContact.addressLabel', base.scheduleContact.addressLabel),
      addressValue: pickText(texts, 'scheduleContact.addressValue', base.scheduleContact.addressValue),
      phoneLabel: pickText(texts, 'scheduleContact.phoneLabel', base.scheduleContact.phoneLabel),
      phoneValue: pickText(texts, 'scheduleContact.phoneValue', base.scheduleContact.phoneValue),
      emailLabel: pickText(texts, 'scheduleContact.emailLabel', base.scheduleContact.emailLabel),
      emailValue: pickText(texts, 'scheduleContact.emailValue', base.scheduleContact.emailValue),
      trialBannerTitle: pickText(texts, 'scheduleContact.trialBannerTitle', base.scheduleContact.trialBannerTitle),
      trialBannerDesc: pickText(texts, 'scheduleContact.trialBannerDesc', base.scheduleContact.trialBannerDesc),
      formTitle: pickText(texts, 'scheduleContact.formTitle', base.scheduleContact.formTitle),
      formSubtitle: pickText(texts, 'scheduleContact.formSubtitle', base.scheduleContact.formSubtitle),
      submitCta: pickText(texts, 'scheduleContact.submitCta', base.scheduleContact.submitCta),
    },
    footer: {
      ...base.footer,
      tagline: pickText(texts, 'footer.tagline', base.footer.tagline),
      rights: pickText(texts, 'footer.rights', base.footer.rights),
      addressShort: pickText(texts, 'footer.addressShort', base.footer.addressShort),
    },
  };
}

/**
 * Builds the canonical compact Firestore payload, stripping overrides equal to the language defaults.
 */
export function compactSiteContentDraft(
  language: Language,
  draft: SiteContentDraft
): SiteContentDraft {
  const base = TRANSLATIONS[language];
  const mergedDefault = mergeTranslationWithOverrides(base, {});
  void mergedDefault;

  const cleanDraft = sanitizeSiteContentDraft(draft);
  const compactImages: Partial<Record<SiteImageSlot, string>> = {};
  for (const slot of SITE_IMAGE_SLOTS) {
    const val = cleanDraft.images[slot];
    if (val && val !== DEFAULT_SITE_IMAGES[slot]) {
      compactImages[slot] = val;
    }
  }

  const compactIcons: Partial<Record<SiteIconSlot, LandingIconKey>> = {};
  for (const slot of SITE_ICON_SLOTS) {
    const val = cleanDraft.icons[slot];
    if (val && val !== DEFAULT_SITE_ICONS[slot]) {
      compactIcons[slot] = val;
    }
  }

  return {
    texts: cleanDraft.texts,
    images: compactImages,
    icons: compactIcons,
  };
}

export function countDraftOverrides(draft: SiteContentDraft): number {
  return (
    Object.keys(draft.texts).length +
    Object.keys(draft.images).length +
    Object.keys(draft.icons).length
  );
}
