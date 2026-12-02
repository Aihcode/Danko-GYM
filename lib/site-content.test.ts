import assert from 'node:assert/strict';
import test from 'node:test';
import { TRANSLATIONS } from './gym-data';
import {
  DEFAULT_SITE_ICONS,
  DEFAULT_SITE_IMAGES,
  compactSiteContentDraft,
  countDraftOverrides,
  createEmptySiteContentDraft,
  isValidSiteImageValue,
  mergeTranslationWithOverrides,
  resolveSiteIcon,
  resolveSiteImage,
  sanitizeSiteContentDraft,
} from './site-content';

test('mergeTranslationWithOverrides overlays text keys without mutating base translation', () => {
  const base = TRANSLATIONS.es;
  const originalHeadline = base.hero.headline;

  const merged = mergeTranslationWithOverrides(base, {
    'hero.headline': 'DOMINA TU ENTRENO',
    'programs.items.0.title': 'Hipertrofia Elite',
    'memberships.plans.1.price': '$45',
    'memberships.plans.1.features.0': 'Acceso VIP 24/7',
    'footer.tagline': 'Danko Gym 2026',
  });

  assert.equal(merged.hero.headline, 'DOMINA TU ENTRENO');
  assert.equal(merged.programs.items[0].title, 'Hipertrofia Elite');
  assert.equal(merged.memberships.plans[1].price, '$45');
  assert.equal(merged.memberships.plans[1].features[0], 'Acceso VIP 24/7');
  assert.equal(merged.footer.tagline, 'Danko Gym 2026');
  assert.equal(base.hero.headline, originalHeadline);
});

test('isValidSiteImageValue validates presets, picsum, none, and bounded data URIs', () => {
  assert.equal(isValidSiteImageValue('none'), true);
  assert.equal(isValidSiteImageValue('preset:hero_gym'), true);
  assert.equal(isValidSiteImageValue('preset:unknown_asset'), false);
  assert.equal(isValidSiteImageValue('https://picsum.photos/seed/gym/1200/800'), true);
  assert.equal(isValidSiteImageValue('https://evil.example.com/payload.png'), false);
  assert.equal(isValidSiteImageValue('javascript:alert(1)'), false);
  assert.equal(isValidSiteImageValue('data:image/jpeg;base64,AAAA'), true);
});

test('sanitizeSiteContentDraft strips invalid slots, invalid icons, and empty text overrides', () => {
  const sanitized = sanitizeSiteContentDraft({
    texts: {
      'hero.headline': '  Nuevo Titulo  ',
      'empty.field': '   ',
      'bad$key': 'ignored',
    },
    images: {
      heroBg: 'preset:powerlifting',
      invalidSlot: 'preset:hero_gym',
      prog_hiit: 'https://malicious.site/x.jpg',
    },
    icons: {
      prog_hypertrophy: 'trophy',
      prog_hiit: 'not_an_icon',
      badSlot: 'flame',
    },
  });

  assert.deepEqual(sanitized.texts, { 'hero.headline': 'Nuevo Titulo' });
  assert.deepEqual(sanitized.images, { heroBg: 'preset:powerlifting' });
  assert.deepEqual(sanitized.icons, { prog_hypertrophy: 'trophy' });
});

test('resolveSiteImage and resolveSiteIcon return overrides or fallback defaults', () => {
  const empty = createEmptySiteContentDraft();
  assert.equal(resolveSiteImage(empty, 'heroBg'), DEFAULT_SITE_IMAGES.heroBg);
  assert.equal(resolveSiteIcon(empty, 'prog_hiit'), DEFAULT_SITE_ICONS.prog_hiit);

  const customized = sanitizeSiteContentDraft({
    images: { prog_coaching: 'preset:danko_logo' },
    icons: { prog_coaching: 'zap' },
  });
  assert.equal(resolveSiteImage(customized, 'prog_coaching'), 'preset:danko_logo');
  assert.equal(resolveSiteIcon(customized, 'prog_coaching'), 'zap');
});

test('compactSiteContentDraft drops image and icon overrides identical to defaults', () => {
  const compacted = compactSiteContentDraft('es', {
    texts: { 'hero.headline': 'Danko Elite' },
    images: {
      heroBg: DEFAULT_SITE_IMAGES.heroBg,
      prog_hiit: 'preset:hero_gym',
    },
    icons: {
      prog_hypertrophy: DEFAULT_SITE_ICONS.prog_hypertrophy,
      prog_coaching: 'award',
    },
  });

  assert.deepEqual(compacted.images, { prog_hiit: 'preset:hero_gym' });
  assert.deepEqual(compacted.icons, { prog_coaching: 'award' });
  assert.equal(countDraftOverrides(compacted), 3);
});
