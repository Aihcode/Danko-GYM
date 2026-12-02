export type UserRole = 'member' | 'coach' | 'admin';
export type AdminTab = 'overview' | 'clients' | 'tasks' | 'diets' | 'store' | 'gmail';
export type SubscriptionPlanId = 'none' | 'basic' | 'pro' | 'vip';
export type PaidPlanId = 'basic' | 'pro' | 'vip';
export type SubscriptionStatus = 'inactive' | 'active' | 'past_due';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type StoreCategory = 'supplements' | 'gear' | 'apparel';
export type StoreImageKey = 'whey' | 'belt' | 'hoodie' | 'shaker';
export type OrderStatus = 'paid' | 'preparing' | 'ready' | 'delivered';

export const WEEKDAY_KEYS: WeekdayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  role: UserRole;
  planId: SubscriptionPlanId;
  subscriptionStatus: SubscriptionStatus;
  subscriptionEndsAt?: string;
  lastPaymentId?: string;
  goal?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientRosterEntry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  planId: SubscriptionPlanId;
  subscriptionStatus: SubscriptionStatus;
  goal?: string;
  linkedUid?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientTask {
  id: string;
  clientUid: string;
  clientName: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string;
  status: TaskStatus;
  assignedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DietDayMeals {
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
  notes?: string;
}

export type WeeklyDietDays = Record<WeekdayKey, DietDayMeals>;

export interface WeeklyDietPlan {
  id: string;
  clientUid: string;
  clientName: string;
  weekLabel: string;
  goalCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatsGrams: number;
  days: WeeklyDietDays;
  updatedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MemberWorkout {
  id: string;
  userId: string;
  title: string;
  muscleGroup: string;
  dayLabel: string;
  sets: number;
  reps: number;
  weightKg: number;
  notes?: string;
  completed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreProduct {
  id: string;
  name: string;
  category: StoreCategory;
  priceUsd: number;
  stock: number;
  imageKey: StoreImageKey;
  description: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  name: string;
  qty: number;
  priceUsd: number;
  dispatched?: boolean;
}

export interface StoreOrder {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: OrderItem[];
  totalUsd: number;
  paymentMethod: 'google_pay';
  paymentId: string;
  cardLast4: string;
  status: OrderStatus;
  dispatchNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  type: 'subscription' | 'store';
  planId: SubscriptionPlanId;
  amountUsd: number;
  currency: 'USD';
  provider: 'google_pay';
  transactionRef: string;
  cardNetwork: string;
  cardLast4: string;
  status: 'succeeded' | 'refunded';
  createdAt?: unknown;
}

export interface CartEntry {
  product: StoreProduct;
  qty: number;
}
