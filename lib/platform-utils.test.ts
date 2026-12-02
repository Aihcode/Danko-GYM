import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STORE_CATALOG,
  calculateCartTotal,
  cartEntriesToOrderItems,
  computeNextMonthIso,
  createEmptyDietDays,
  createSampleDietDays,
  getPlanPriceUsd,
  isPaidPlan,
  sanitizeString,
  validateWorkoutFields,
} from './platform-utils';
import { WEEKDAY_KEYS } from './platform-types';

test('computes subscription prices and paid plan guards', () => {
  assert.equal(getPlanPriceUsd('basic'), 25);
  assert.equal(getPlanPriceUsd('pro'), 40);
  assert.equal(getPlanPriceUsd('vip'), 65);
  assert.equal(isPaidPlan('none'), false);
  assert.equal(isPaidPlan('pro'), true);
});

test('calculates cart totals and converts entries safely', () => {
  const p1 = { ...DEFAULT_STORE_CATALOG[0], createdAt: null, updatedAt: null };
  const p2 = { ...DEFAULT_STORE_CATALOG[1], createdAt: null, updatedAt: null };
  const cart = [
    { product: p1, qty: 2 },
    { product: p2, qty: 1 },
  ];
  assert.equal(calculateCartTotal(cart), 54 * 2 + 68);
  const items = cartEntriesToOrderItems(cart);
  assert.equal(items.length, 2);
  assert.equal(items[0].qty, 2);
  assert.equal(items[1].priceUsd, 68);
});

test('creates complete 7-day weekly diet structures', () => {
  const empty = createEmptyDietDays();
  const sample = createSampleDietDays();
  for (const key of WEEKDAY_KEYS) {
    assert.ok(key in empty);
    assert.ok(sample[key].breakfast.length > 0);
    assert.ok(sample[key].dinner.length > 0);
  }
});

test('validates workout fields against blueprint boundaries', () => {
  assert.equal(
    validateWorkoutFields({
      title: 'Sentadilla Barra',
      muscleGroup: 'Pierna',
      dayLabel: 'Lunes',
      sets: 4,
      reps: 8,
      weightKg: 140,
    }),
    null
  );
  assert.equal(
    validateWorkoutFields({
      title: 'A',
      muscleGroup: 'Pierna',
      dayLabel: 'Lunes',
      sets: 4,
      reps: 8,
      weightKg: 140,
    }),
    'title'
  );
  assert.equal(
    validateWorkoutFields({
      title: 'Press Banca',
      muscleGroup: 'Pecho',
      dayLabel: 'Martes',
      sets: 100,
      reps: 8,
      weightKg: 100,
    }),
    'sets'
  );
});

test('sanitizes strings and computes renewal date', () => {
  assert.equal(sanitizeString('  Danko Gym  ', 5), 'Danko');
  assert.equal(computeNextMonthIso(new Date('2026-01-01T00:00:00Z')), '2026-01-31');
});
