import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  getPlanDisplayLabel,
  hasValidationErrors,
  isValidLanguage,
  resolveStoredLanguage,
  validateContactForm,
  type Language,
} from './gym-data';

test('supports all four requested languages with complete sections', () => {
  const languages: Language[] = ['es', 'en', 'fr', 'ht'];
  assert.equal(LANGUAGE_OPTIONS.length, 4);

  for (const lang of languages) {
    const t = TRANSLATIONS[lang];
    assert.ok(t.hero.headline.length > 0, `${lang} hero headline present`);
    assert.equal(t.programs.items.length, 4, `${lang} has 4 programs`);
    assert.equal(t.memberships.plans.length, 3, `${lang} has 3 plans`);
    assert.equal(t.scheduleContact.hoursRows.length, 3, `${lang} has 3 schedule rows`);
    assert.ok(t.footer.rights.includes('DANKO GYM'), `${lang} footer mentions DANKO GYM`);
  }
});

test('resolves stored language safely and defaults to Spanish', () => {
  assert.equal(isValidLanguage('es'), true);
  assert.equal(isValidLanguage('ht'), true);
  assert.equal(isValidLanguage('de'), false);
  assert.equal(resolveStoredLanguage(null), 'es');
  assert.equal(resolveStoredLanguage('invalid'), 'es');
  assert.equal(resolveStoredLanguage('fr'), 'fr');
  assert.equal(resolveStoredLanguage('ht'), 'ht');
});

test('formats plan display labels across languages', () => {
  assert.equal(getPlanDisplayLabel('pro', 'es'), 'Plan Pro ($40/mes)');
  assert.equal(getPlanDisplayLabel('vip', 'en'), 'VIP Elite Plan ($65/mo)');
  assert.equal(getPlanDisplayLabel('trial', 'fr'), 'Séance d’Essai Gratuite (0 $)');
  assert.equal(getPlanDisplayLabel('basic', 'ht'), 'Plan Bazik ($25/mwa)');
});

test('validates contact form fields properly', () => {
  const emptyErrors = validateContactForm(
    { name: '  ', phone: '', plan: 'pro', message: '' },
    'es'
  );
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.phone);
  assert.ok(emptyErrors.message);

  const shortPhoneErrors = validateContactForm(
    { name: 'Ana', phone: '123', plan: 'basic', message: 'Hola' },
    'en'
  );
  assert.equal(hasValidationErrors(shortPhoneErrors), true);
  assert.equal(shortPhoneErrors.name, undefined);
  assert.ok(shortPhoneErrors.phone);

  const validErrors = validateContactForm(
    { name: 'Carlos Danko', phone: '+1 (809) 555-0194', plan: 'vip', message: 'Quiero empezar mañana.' },
    'ht'
  );
  assert.equal(hasValidationErrors(validErrors), false);
});
