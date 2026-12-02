import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STORE_CATALOG,
  calculateCartTotal,
  canAssignUserRole,
  cartEntriesToOrderItems,
  computeNextMonthIso,
  createEmptyDietDays,
  createSampleDietDays,
  deriveOrderStatusAfterDispatch,
  getAvailableAdminTabs,
  getOrderDispatchSummary,
  getPlanPriceUsd,
  isPaidPlan,
  normalizeUserRole,
  resolveAdminTab,
  sanitizeString,
  setAllOrderItemsDispatched,
  toggleOrderItemDispatched,
  validateStoreProductInput,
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
  assert.equal(items[0].dispatched, false);
  assert.equal(items[1].priceUsd, 68);
});

test('toggles and summarizes dispatched order items', () => {
  const baseItems = [
    { productId: 'p1', name: 'Whey', qty: 2, priceUsd: 54 },
    { productId: 'p2', name: 'Belt', qty: 1, priceUsd: 68, dispatched: false },
  ];

  const afterFirst = toggleOrderItemDispatched(baseItems, 'p1');
  assert.equal(afterFirst[0].dispatched, true);
  assert.equal(afterFirst[1].dispatched, false);
  assert.deepEqual(getOrderDispatchSummary(afterFirst), {
    totalLines: 2,
    dispatchedLines: 1,
    totalUnits: 3,
    dispatchedUnits: 2,
    allDispatched: false,
  });
  assert.equal(deriveOrderStatusAfterDispatch('paid', afterFirst), 'preparing');

  const afterAll = setAllOrderItemsDispatched(afterFirst, true);
  assert.equal(getOrderDispatchSummary(afterAll).allDispatched, true);
  assert.equal(deriveOrderStatusAfterDispatch('preparing', afterAll), 'delivered');

  const afterUndo = toggleOrderItemDispatched(afterAll, 'p2');
  assert.equal(deriveOrderStatusAfterDispatch('delivered', afterUndo), 'preparing');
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

test('validates store product edit fields against blueprint limits', () => {
  assert.equal(
    validateStoreProductInput({
      name: 'Danko Whey 2kg',
      priceUsd: 54,
      stock: 15,
      description: 'Proteína aislada de alta pureza.',
    }),
    null
  );
  assert.equal(
    validateStoreProductInput({
      name: 'A',
      priceUsd: 54,
      stock: 15,
      description: 'Descripción válida',
    }),
    'name'
  );
  assert.equal(
    validateStoreProductInput({
      name: 'Danko Belt',
      priceUsd: 0,
      stock: 5,
      description: 'Descripción válida',
    }),
    'priceUsd'
  );
  assert.equal(
    validateStoreProductInput({
      name: 'Danko Belt',
      priceUsd: 50,
      stock: -1,
      description: 'Descripción válida',
    }),
    'stock'
  );
});

test('sanitizes strings and computes renewal date', () => {
  assert.equal(sanitizeString('  Danko Gym  ', 5), 'Danko');
  assert.equal(computeNextMonthIso(new Date('2026-01-01T00:00:00Z')), '2026-01-31');
});

test('resolves admin vs coach tabs and role assignment permissions', () => {
  assert.deepEqual(getAvailableAdminTabs(true, false), [
    'overview',
    'clients',
    'tasks',
    'diets',
    'store',
    'gmail',
  ]);
  assert.deepEqual(getAvailableAdminTabs(false, true), ['tasks', 'diets', 'clients']);
  assert.deepEqual(getAvailableAdminTabs(false, false), []);

  assert.equal(resolveAdminTab('store', true, false), 'store');
  assert.equal(resolveAdminTab('store', false, true), 'tasks');
  assert.equal(resolveAdminTab('diets', false, true), 'diets');
  assert.equal(resolveAdminTab('gmail', false, true), 'tasks');

  assert.equal(
    canAssignUserRole({
      actorIsAdmin: true,
      actorUid: 'admin_2',
      targetUid: 'member_1',
      targetEmail: 'user@example.com',
      bootstrapAdminEmail: 'hermidesm05@gmail.com',
    }),
    true
  );
  assert.equal(
    canAssignUserRole({
      actorIsAdmin: false,
      actorUid: 'coach_1',
      targetUid: 'member_1',
      targetEmail: 'user@example.com',
      bootstrapAdminEmail: 'hermidesm05@gmail.com',
    }),
    false
  );
  assert.equal(
    canAssignUserRole({
      actorIsAdmin: true,
      actorUid: 'admin_2',
      targetUid: 'admin_2',
      targetEmail: 'admin2@example.com',
      bootstrapAdminEmail: 'hermidesm05@gmail.com',
    }),
    false
  );
  assert.equal(
    canAssignUserRole({
      actorIsAdmin: true,
      actorUid: 'admin_2',
      targetUid: 'owner_1',
      targetEmail: 'HERMIDESM05@GMAIL.COM',
      bootstrapAdminEmail: 'hermidesm05@gmail.com',
    }),
    false
  );
  assert.equal(normalizeUserRole('coach'), 'coach');
  assert.equal(normalizeUserRole('unknown'), 'member');
});
