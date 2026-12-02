import type {
  AdminTab,
  CartEntry,
  OrderItem,
  OrderStatus,
  PaidPlanId,
  StoreCategory,
  StoreImageKey,
  SubscriptionPlanId,
  UserRole,
  WeeklyDietDays,
} from './platform-types';

export const PLAN_PRICES_USD: Record<PaidPlanId, number> = {
  basic: 25,
  pro: 40,
  vip: 65,
};

export function getPlanPriceUsd(planId: PaidPlanId): number {
  return PLAN_PRICES_USD[planId];
}

export function isPaidPlan(planId: SubscriptionPlanId): planId is PaidPlanId {
  return planId === 'basic' || planId === 'pro' || planId === 'vip';
}

export function formatCurrencyUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function sanitizeString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function computeNextMonthIso(baseDate: Date = new Date()): string {
  const next = new Date(baseDate.getTime());
  next.setDate(next.getDate() + 30);
  return next.toISOString().slice(0, 10);
}

export function calculateCartTotal(entries: CartEntry[]): number {
  const total = entries.reduce((sum, entry) => {
    const qty = Math.max(0, Math.min(50, Math.floor(entry.qty)));
    return sum + entry.product.priceUsd * qty;
  }, 0);
  return Math.round(total * 100) / 100;
}

export function cartEntriesToOrderItems(entries: CartEntry[]): OrderItem[] {
  return entries
    .filter((e) => e.qty > 0)
    .slice(0, 20)
    .map((e) => ({
      productId: sanitizeString(e.product.id, 128),
      name: sanitizeString(e.product.name, 100),
      qty: Math.max(1, Math.min(50, Math.floor(e.qty))),
      priceUsd: Number(e.product.priceUsd),
      dispatched: false,
    }));
}

export function toggleOrderItemDispatched(
  items: OrderItem[],
  productId: string
): OrderItem[] {
  return items.map((item) =>
    item.productId === productId
      ? { ...item, dispatched: !Boolean(item.dispatched) }
      : { ...item, dispatched: Boolean(item.dispatched) }
  );
}

export function setAllOrderItemsDispatched(
  items: OrderItem[],
  dispatched: boolean
): OrderItem[] {
  return items.map((item) => ({
    ...item,
    dispatched,
  }));
}

export interface OrderDispatchSummary {
  totalLines: number;
  dispatchedLines: number;
  totalUnits: number;
  dispatchedUnits: number;
  allDispatched: boolean;
}

export function getOrderDispatchSummary(items: OrderItem[]): OrderDispatchSummary {
  const totalLines = items.length;
  let dispatchedLines = 0;
  let totalUnits = 0;
  let dispatchedUnits = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(Number(item.qty) || 0));
    totalUnits += qty;
    if (Boolean(item.dispatched)) {
      dispatchedLines += 1;
      dispatchedUnits += qty;
    }
  }

  return {
    totalLines,
    dispatchedLines,
    totalUnits,
    dispatchedUnits,
    allDispatched: totalLines > 0 && dispatchedLines === totalLines,
  };
}

export function deriveOrderStatusAfterDispatch(
  currentStatus: OrderStatus,
  items: OrderItem[]
): OrderStatus {
  const summary = getOrderDispatchSummary(items);
  if (summary.allDispatched) {
    return 'delivered';
  }
  if (summary.dispatchedLines > 0) {
    return currentStatus === 'ready' ? 'ready' : 'preparing';
  }
  if (currentStatus === 'delivered') {
    return 'preparing';
  }
  return currentStatus;
}

export function createEmptyDietDays(): WeeklyDietDays {
  return {
    mon: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
    tue: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
    wed: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
    thu: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
    fri: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
    sat: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
    sun: { breakfast: '', lunch: '', snack: '', dinner: '', notes: '' },
  };
}

export function createSampleDietDays(): WeeklyDietDays {
  return {
    mon: {
      breakfast: '4 claras + 2 huevos enteros, 60g avena con frutos rojos',
      lunch: '200g pechuga a la plancha, 180g arroz basmati, brócoli',
      snack: '1 scoop Danko Pro Whey + 25g almendras',
      dinner: '200g salmón o tilapia, 200g batata asada y ensalada verde',
      notes: '3.0L agua + electrolitos post-entreno',
    },
    tue: {
      breakfast: 'Tortilla de 3 huevos, 2 rebanadas pan integral, aguacate',
      lunch: '200g carne magra de res, 180g pasta integral, espinacas',
      snack: 'Yogurt griego natural + 1 banana',
      dinner: '180g pechuga de pavo, vegetales salteados y quinoa',
      notes: 'Priorizar proteína post-sesión de fuerza',
    },
    wed: {
      breakfast: 'Panqueques de avena y clara de huevo con canela',
      lunch: '200g pollo al horno, 200g papa horneada, espárragos',
      snack: 'Batido de proteína + manzana verde',
      dinner: '200g pescado blanco, ensalada mixta con aceite de oliva',
      notes: 'Día de acondicionamiento / HIIT',
    },
    thu: {
      breakfast: '3 huevos revueltos + 50g avena cocida',
      lunch: '200g lomo de cerdo magro, arroz jazmín y zucchini',
      snack: 'Tostadas de arroz + crema de maní natural',
      dinner: '180g atún sellado con vegetales al vapor',
      notes: '3.0L agua mínimo',
    },
    fri: {
      breakfast: 'Batido de whey, 60g avena, chía y leche de almendras',
      lunch: '200g pechuga a la parrilla, 180g camote y ejotes',
      snack: 'Queso cottage + fresas frescas',
      dinner: '200g filete de res magro, ensalada verde y pimientos',
      notes: 'Carga moderada para sesión pesada',
    },
    sat: {
      breakfast: 'Omelette de espinacas y champiñones + fruta',
      lunch: '220g pollo teriyaki casero con arroz blanco',
      snack: '1 scoop whey + puñado de nueces',
      dinner: 'Cena libre controlada rica en proteína',
      notes: 'Mantener hidratación',
    },
    sun: {
      breakfast: 'Huevos pochados + pan masa madre + tomate',
      lunch: '200g salmón al horno con papas rústicas',
      snack: 'Yogurt griego + arándanos',
      dinner: 'Crema de vegetales + 160g pechuga desmenuzada',
      notes: 'Descanso activo y movilidad',
    },
  };
}

export function validateWorkoutFields(input: {
  title: string;
  muscleGroup: string;
  dayLabel: string;
  sets: number;
  reps: number;
  weightKg: number;
}): string | null {
  if (input.title.trim().length < 2 || input.title.trim().length > 100) {
    return 'title';
  }
  if (input.muscleGroup.trim().length < 2 || input.muscleGroup.trim().length > 50) {
    return 'muscleGroup';
  }
  if (input.dayLabel.trim().length < 2 || input.dayLabel.trim().length > 30) {
    return 'dayLabel';
  }
  if (!Number.isFinite(input.sets) || input.sets < 1 || input.sets > 50) {
    return 'sets';
  }
  if (!Number.isFinite(input.reps) || input.reps < 1 || input.reps > 200) {
    return 'reps';
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg < 0 || input.weightKg > 1000) {
    return 'weightKg';
  }
  return null;
}

export function validateStoreProductInput(input: {
  name: string;
  priceUsd: number;
  stock: number;
  description: string;
}): string | null {
  if (input.name.trim().length < 2 || input.name.trim().length > 100) {
    return 'name';
  }
  if (!Number.isFinite(input.priceUsd) || input.priceUsd <= 0 || input.priceUsd > 10000) {
    return 'priceUsd';
  }
  if (!Number.isFinite(input.stock) || input.stock < 0 || input.stock > 10000) {
    return 'stock';
  }
  if (input.description.trim().length < 2 || input.description.trim().length > 400) {
    return 'description';
  }
  return null;
}

const ALL_ADMIN_TABS: AdminTab[] = ['overview', 'clients', 'tasks', 'diets', 'store', 'gmail'];
const COACH_ONLY_TABS: AdminTab[] = ['tasks', 'diets', 'clients'];

export function getAvailableAdminTabs(isAdmin: boolean, isCoach: boolean): AdminTab[] {
  if (isAdmin) return ALL_ADMIN_TABS;
  if (isCoach) return COACH_ONLY_TABS;
  return [];
}

export function resolveAdminTab(
  requestedTab: string | null | undefined,
  isAdmin: boolean,
  isCoach: boolean
): AdminTab {
  const allowed = getAvailableAdminTabs(isAdmin, isCoach);
  if (requestedTab && allowed.includes(requestedTab as AdminTab)) {
    return requestedTab as AdminTab;
  }
  return allowed[0] || 'overview';
}

export function canAssignUserRole(input: {
  actorIsAdmin: boolean;
  actorUid?: string | null;
  targetUid: string;
  targetEmail?: string | null;
  bootstrapAdminEmail?: string;
}): boolean {
  if (!input.actorIsAdmin || !input.actorUid) return false;
  if (input.actorUid === input.targetUid) return false;
  if (
    input.bootstrapAdminEmail &&
    input.targetEmail &&
    input.targetEmail.trim().toLowerCase() === input.bootstrapAdminEmail.trim().toLowerCase()
  ) {
    return false;
  }
  return true;
}

export function normalizeUserRole(role: string | undefined): UserRole {
  if (role === 'admin' || role === 'coach' || role === 'member') {
    return role;
  }
  return 'member';
}

export interface DefaultSeedProduct {
  id: string;
  name: string;
  category: StoreCategory;
  priceUsd: number;
  stock: number;
  imageKey: StoreImageKey;
  description: string;
  active: boolean;
}

export const DEFAULT_STORE_CATALOG: DefaultSeedProduct[] = [
  {
    id: 'prod_danko_whey_2kg',
    name: 'Danko Pro Whey Isolate 2kg',
    category: 'supplements',
    priceUsd: 54,
    stock: 28,
    imageKey: 'whey',
    description:
      'Aislado de suero de rápida absorción con 25g de proteína pura por servicio, 0g azúcar añadido.',
    active: true,
  },
  {
    id: 'prod_danko_lever_belt',
    name: 'Cinturón Powerlifting Palanca 10mm',
    category: 'gear',
    priceUsd: 68,
    stock: 15,
    imageKey: 'belt',
    description:
      'Cuero genuino negro mate con costura roja reforzada y hebilla de acero para sentadilla y peso muerto.',
    active: true,
  },
  {
    id: 'prod_danko_hoodie',
    name: 'Hoodie Heavyweight Danko Black',
    category: 'apparel',
    priceUsd: 48,
    stock: 32,
    imageKey: 'hoodie',
    description:
      'Algodón de alto gramaje 420gsm corte atlético oversize con emblema Danko bordado en rojo intenso.',
    active: true,
  },
  {
    id: 'prod_danko_pre_shaker',
    name: 'Combo Pre-Workout Pulse + Shaker Acero',
    category: 'supplements',
    priceUsd: 39,
    stock: 40,
    imageKey: 'shaker',
    description:
      'Pre-entreno de enfoque y congestión muscular (30 servicios) junto a shaker térmico en acero inoxidable.',
    active: true,
  },
];
