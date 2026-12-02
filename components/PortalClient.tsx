'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Dumbbell,
  Flame,
  Lock,
  Plus,
  ShoppingBag,
  Trash2,
  Utensils,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '@/lib/firebase';
import { enqueueEmailNotification } from '@/lib/gmail';
import { TRANSLATIONS } from '@/lib/gym-data';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import {
  WEEKDAY_KEYS,
  type ClientTask,
  type MemberWorkout,
  type PaidPlanId,
  type PaymentRecord,
  type TaskStatus,
  type WeekdayKey,
  type WeeklyDietPlan,
} from '@/lib/platform-types';
import {
  computeNextMonthIso,
  formatCurrencyUsd,
  getPlanPriceUsd,
  sanitizeString,
  validateWorkoutFields,
} from '@/lib/platform-utils';
import { usePersistentLanguage } from '@/lib/use-language';
import { useFirebase } from './FirebaseProvider';
import GooglePayModal, { type GooglePaySuccessResult } from './GooglePayModal';
import PlatformNav from './PlatformNav';

type PortalTab = 'overview' | 'tasks' | 'diet' | 'workouts' | 'payments';

const PAID_PLANS: PaidPlanId[] = ['basic', 'pro', 'vip'];

export default function PortalClient() {
  const [language, setLanguage] = usePersistentLanguage();
  const c = PLATFORM_COPY[language].portal;
  const common = PLATFORM_COPY[language].common;
  const pCopy = PLATFORM_COPY[language];
  const membershipPlans = TRANSLATIONS[language].memberships.plans;

  const { user, profile, isAdmin, authReady } = useFirebase();

  const [activeTab, setActiveTab] = useState<PortalTab>('overview');
  const [selectedDay, setSelectedDay] = useState<WeekdayKey>('mon');
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlanId | null>(null);

  const [tasks, setTasks] = useState<ClientTask[]>([]);
  const [diets, setDiets] = useState<WeeklyDietPlan[]>([]);
  const [workouts, setWorkouts] = useState<MemberWorkout[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  // Workout form state
  const [wTitle, setWTitle] = useState('');
  const [wMuscle, setWMuscle] = useState('');
  const [wDay, setWDay] = useState('Lunes');
  const [wSets, setWSets] = useState('4');
  const [wReps, setWReps] = useState('10');
  const [wWeight, setWWeight] = useState('60');
  const [wNotes, setWNotes] = useState('');
  const [wError, setWError] = useState<string | null>(null);
  const [savingWorkout, setSavingWorkout] = useState(false);

  const isVerifiedMember = Boolean(user?.emailVerified);

  useEffect(() => {
    if (!authReady || !user || !isVerifiedMember) {
      return;
    }

    const unsubTasks = onSnapshot(
      query(collection(db, 'tasks'), where('clientUid', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientTask, 'id'>) }));
        setTasks(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'tasks')
    );

    const unsubDiets = onSnapshot(
      query(collection(db, 'diets'), where('clientUid', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<WeeklyDietPlan, 'id'>),
        }));
        setDiets(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'diets')
    );

    const unsubWorkouts = onSnapshot(
      query(collection(db, 'workouts'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MemberWorkout, 'id'>),
        }));
        setWorkouts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'workouts')
    );

    const unsubPayments = onSnapshot(
      query(collection(db, 'payments'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PaymentRecord, 'id'>),
        }));
        setPayments(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'payments')
    );

    return () => {
      unsubTasks();
      unsubDiets();
      unsubWorkouts();
      unsubPayments();
    };
  }, [authReady, user, isVerifiedMember]);

  const activeDiet = useMemo(() => (diets.length > 0 ? diets[0] : null), [diets]);

  const handlePlanGooglePaySuccess = async (result: GooglePaySuccessResult) => {
    if (!user || !checkoutPlan) return;

    const amountUsd = getPlanPriceUsd(checkoutPlan);
    const paymentId = `pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const nextExpiry = computeNextMonthIso();
    const userEmail = sanitizeString(user.email || profile?.email || 'member@dankogym.com', 160);
    const userName = sanitizeString(
      profile?.displayName || user.displayName || userEmail.split('@')[0],
      100
    );

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'payments', paymentId), {
        userId: user.uid,
        userEmail,
        userName: userName.length >= 2 ? userName : 'Atleta Danko',
        type: 'subscription',
        planId: checkoutPlan,
        amountUsd,
        currency: 'USD',
        provider: 'google_pay',
        transactionRef: result.transactionRef,
        cardNetwork: result.cardNetwork,
        cardLast4: result.cardLast4,
        status: 'succeeded',
        createdAt: serverTimestamp(),
      });

      batch.update(doc(db, 'users', user.uid), {
        planId: checkoutPlan,
        subscriptionStatus: 'active',
        subscriptionEndsAt: nextExpiry,
        lastPaymentId: paymentId,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      const planObj = membershipPlans.find((p) => p.id === checkoutPlan);
      void enqueueEmailNotification({
        eventType: 'subscription_payment',
        senderName: userName,
        subject: `[DANKO GYM] Pago de membresía ${planObj?.name || checkoutPlan} - ${userName}`,
        bodyText: [
          'Nuevo pago de suscripción procesado con Google Pay:',
          `Cliente: ${userName} (${userEmail})`,
          `Plan: ${planObj?.name || checkoutPlan}`,
          `Monto: ${formatCurrencyUsd(amountUsd)}`,
          `Referencia Google Pay: ${result.transactionRef}`,
          `Tarjeta: ${result.cardNetwork} •••• ${result.cardLast4}`,
          `Vigencia hasta: ${nextExpiry}`,
        ].join('\n'),
      }).catch(() => {});
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `payments/${paymentId}`);
    }
  };

  const handleTaskStatusChange = async (task: ClientTask, nextStatus: TaskStatus) => {
    if (task.status === 'completed') return;
    try {
      await updateDoc(doc(db, 'tasks', task.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `tasks/${task.id}`);
    }
  };

  const handleAddWorkout = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;
    setWError(null);

    const sets = Number(wSets);
    const reps = Number(wReps);
    const weightKg = Number(wWeight);

    const invalid = validateWorkoutFields({
      title: wTitle,
      muscleGroup: wMuscle,
      dayLabel: wDay,
      sets,
      reps,
      weightKg,
    });

    if (invalid) {
      setWError(
        language === 'es'
          ? 'Verifica todos los campos del ejercicio (título, grupo muscular, series, reps y peso válidos).'
          : 'Please check all workout fields (valid title, muscle group, sets, reps, and weight).'
      );
      return;
    }

    setSavingWorkout(true);
    const workoutId = `wk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'workouts', workoutId), {
        userId: user.uid,
        title: sanitizeString(wTitle, 100),
        muscleGroup: sanitizeString(wMuscle, 50),
        dayLabel: sanitizeString(wDay, 30),
        sets,
        reps,
        weightKg,
        ...(wNotes.trim() ? { notes: sanitizeString(wNotes, 300) } : {}),
        completed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setWTitle('');
      setWMuscle('');
      setWNotes('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `workouts/${workoutId}`);
    } finally {
      setSavingWorkout(false);
    }
  };

  const handleToggleWorkout = async (wk: MemberWorkout) => {
    try {
      await updateDoc(doc(db, 'workouts', wk.id), {
        completed: !wk.completed,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `workouts/${wk.id}`);
    }
  };

  const handleDeleteWorkout = async (workoutId: string) => {
    try {
      await deleteDoc(doc(db, 'workouts', workoutId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `workouts/${workoutId}`);
    }
  };

  const currentPlanLabel = useMemo(() => {
    if (!profile || profile.planId === 'none') return c.noPlan;
    const found = membershipPlans.find((p) => p.id === profile.planId);
    return found ? `${found.name} (${found.price}${found.period})` : profile.planId.toUpperCase();
  }, [profile, membershipPlans, c.noPlan]);

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <PlatformNav activeRoute="portal" language={language} onLanguageChange={setLanguage} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!authReady ? (
          <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
            {common.loading}
          </div>
        ) : !user || !isVerifiedMember ? (
          <div className="max-w-lg mx-auto bg-[#101012] border border-[#27272C] rounded-xl p-7 sm:p-9 text-center space-y-5">
            <div className="w-12 h-12 rounded-xl bg-[#E10600]/15 border border-[#E10600]/40 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6 text-[#FF3B1F]" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                {c.title}
              </h1>
              <p className="text-sm text-[#D4D4D8] leading-relaxed">
                {user && !isVerifiedMember
                  ? PLATFORM_COPY[language].auth.verifyBody
                  : c.subtitle}
              </p>
            </div>
            <Link
              href="/acceso"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[46px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md"
            >
              {common.login}
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Portal Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#27272C] pb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF3B1F]">
                  {profile?.displayName || user.displayName || user.email}
                </p>
                <h1 className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-white">
                  {c.title}
                </h1>
                <p className="mt-2 text-sm text-[#D4D4D8] max-w-2xl">{c.subtitle}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/store"
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] bg-[#101012] hover:bg-[#16161A] border border-[#27272C] hover:border-[#E10600] rounded-md text-xs font-semibold uppercase tracking-wider text-white"
                >
                  <ShoppingBag className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                  <span>{common.store}</span>
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] bg-[#E10600] hover:bg-[#FF3B1F] rounded-md text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    <span>{common.admin}</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Scrollable Tabs on Mobile */}
            <div
              role="tablist"
              aria-label="Portal sections"
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {(
                [
                  { id: 'overview', label: c.tabs.overview, icon: Flame },
                  { id: 'tasks', label: c.tabs.tasks, icon: ClipboardList },
                  { id: 'diet', label: c.tabs.diet, icon: Utensils },
                  { id: 'workouts', label: c.tabs.workouts, icon: Dumbbell },
                  { id: 'payments', label: c.tabs.payments, icon: CreditCard },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E10600] border-[#E10600] text-white'
                        : 'bg-[#101012] border-[#27272C] text-[#D4D4D8] hover:text-white hover:border-[#E10600]/60'
                    }`}
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Overview & Google Pay Subscription */}
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <section className="bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#D4D4D8]/70">
                      {c.subscriptionTitle}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                      {currentPlanLabel}
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#D4D4D8]">
                      <span>
                        Estado:{' '}
                        <strong
                          className={
                            profile?.subscriptionStatus === 'active'
                              ? 'text-[#FF3B1F]'
                              : 'text-[#D4D4D8]'
                          }
                        >
                          {profile?.subscriptionStatus === 'active' ? common.active : common.inactive}
                        </strong>
                      </span>
                      {profile?.subscriptionEndsAt && (
                        <span className="tabular-nums">
                          {c.renewsOn}: <strong className="text-white">{profile.subscriptionEndsAt}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={!profile}
                    onClick={() =>
                      setCheckoutPlan(
                        profile?.planId && profile.planId !== 'none'
                          ? (profile.planId as PaidPlanId)
                          : 'pro'
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-50 text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer shrink-0"
                  >
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    <span>{c.payWithGPay}</span>
                  </button>
                </section>

                <section className="space-y-4">
                  <h2 className="font-display text-2xl font-bold uppercase text-white">
                    {c.changePlanTitle}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {PAID_PLANS.map((planId) => {
                      const plan = membershipPlans.find((p) => p.id === planId);
                      if (!plan) return null;
                      const isCurrent =
                        profile?.planId === planId && profile?.subscriptionStatus === 'active';
                      return (
                        <div
                          key={planId}
                          className={`bg-[#101012] border rounded-xl p-6 flex flex-col justify-between gap-5 ${
                            plan.highlighted
                              ? 'border-[#E10600]'
                              : 'border-[#27272C]'
                          }`}
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-display text-xl font-bold uppercase text-white">
                                {plan.name}
                              </h3>
                              {isCurrent && (
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F]">
                                  {common.active}
                                </span>
                              )}
                            </div>
                            <p className="font-display text-4xl font-bold text-white tabular-nums">
                              {plan.price}
                              <span className="text-sm font-sans font-normal text-[#D4D4D8]/70">
                                {plan.period}
                              </span>
                            </p>
                            <ul className="space-y-2 text-xs text-[#D4D4D8]">
                              {plan.features.map((feat) => (
                                <li key={feat} className="flex items-start gap-2">
                                  <CheckCircle2
                                    className="w-3.5 h-3.5 text-[#FF3B1F] shrink-0 mt-0.5"
                                    aria-hidden="true"
                                  />
                                  <span>{feat}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            disabled={!profile}
                            onClick={() => setCheckoutPlan(planId)}
                            className="w-full py-3 px-4 min-h-[44px] bg-[#16161A] hover:bg-[#E10600] border border-[#27272C] hover:border-[#E10600] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer"
                          >
                            Google Pay · {formatCurrencyUsd(getPlanPriceUsd(planId))}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* Tab 2: Coach Assigned Tasks */}
            {activeTab === 'tasks' && (
              <section className="space-y-4">
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  {c.tasksTitle}
                </h2>
                {tasks.length === 0 ? (
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                    {c.tasksEmpty}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tasks.map((task) => (
                      <div
                        key={task.id}
                        className="bg-[#101012] border border-[#27272C] rounded-xl p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-display text-lg font-bold uppercase text-white">
                            {task.title}
                          </h3>
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F] shrink-0">
                            {pCopy.priorities[task.priority]}
                          </span>
                        </div>
                        {task.description && (
                          <p className="text-sm text-[#D4D4D8] leading-relaxed">
                            {task.description}
                          </p>
                        )}
                        <div className="pt-2 border-t border-[#27272C] flex flex-wrap items-center justify-between gap-3 text-xs">
                          <span className="text-[#D4D4D8]/70 tabular-nums">
                            {task.dueDate ? `Fecha límite: ${task.dueDate}` : `Coach: ${task.assignedBy}`}
                          </span>
                          <select
                            aria-label={`Estado ${task.title}`}
                            disabled={task.status === 'completed'}
                            value={task.status}
                            onChange={(e) =>
                              void handleTaskStatusChange(task, e.target.value as TaskStatus)
                            }
                            className="bg-[#16161A] border border-[#27272C] rounded-md px-3 py-1.5 text-xs text-white disabled:opacity-60 cursor-pointer"
                          >
                            <option value="pending">{pCopy.taskStatuses.pending}</option>
                            <option value="in_progress">{pCopy.taskStatuses.in_progress}</option>
                            <option value="completed">{pCopy.taskStatuses.completed}</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Tab 3: Weekly Daily Diet */}
            {activeTab === 'diet' && (
              <section className="space-y-5">
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  {c.dietTitle}
                </h2>
                {!activeDiet ? (
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                    {c.dietEmpty}
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="bg-[#101012] border border-[#27272C] rounded-xl p-5 grid grid-cols-2 sm:grid-cols-5 gap-4">
                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Semana</p>
                        <p className="mt-1 font-display text-lg font-bold uppercase text-white">
                          {activeDiet.weekLabel}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Calorías</p>
                        <p className="mt-1 font-display text-2xl font-bold text-[#FF3B1F] tabular-nums">
                          {activeDiet.goalCalories} kcal
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Proteína</p>
                        <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                          {activeDiet.proteinGrams}g
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Carbs</p>
                        <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                          {activeDiet.carbsGrams}g
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Grasas</p>
                        <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                          {activeDiet.fatsGrams}g
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                      {WEEKDAY_KEYS.map((dayKey) => (
                        <button
                          key={dayKey}
                          type="button"
                          onClick={() => setSelectedDay(dayKey)}
                          className={`py-2.5 px-2 rounded-md text-xs font-semibold uppercase tracking-wider border cursor-pointer transition-colors ${
                            selectedDay === dayKey
                              ? 'bg-[#E10600] border-[#E10600] text-white'
                              : 'bg-[#101012] border-[#27272C] text-[#D4D4D8] hover:text-white'
                          }`}
                        >
                          {pCopy.weekdays[dayKey].slice(0, 3)}
                        </button>
                      ))}
                    </div>

                    <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 space-y-4">
                      <h3 className="font-display text-xl font-bold uppercase text-white">
                        {pCopy.weekdays[selectedDay]}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {(
                          [
                            ['breakfast', c.meals.breakfast],
                            ['lunch', c.meals.lunch],
                            ['snack', c.meals.snack],
                            ['dinner', c.meals.dinner],
                          ] as const
                        ).map(([mealKey, label]) => (
                          <div
                            key={mealKey}
                            className="bg-[#16161A] border border-[#27272C] rounded-lg p-4"
                          >
                            <p className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F]">
                              {label}
                            </p>
                            <p className="mt-1.5 text-white leading-relaxed">
                              {activeDiet.days[selectedDay]?.[mealKey] || '—'}
                            </p>
                          </div>
                        ))}
                      </div>
                      {activeDiet.days[selectedDay]?.notes && (
                        <div className="border-t border-[#27272C] pt-3 text-xs text-[#D4D4D8]">
                          <strong className="text-white">{c.meals.notes}:</strong>{' '}
                          {activeDiet.days[selectedDay].notes}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Tab 4: Member Workouts */}
            {activeTab === 'workouts' && (
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAddWorkout}
                  className="lg:col-span-5 bg-[#101012] border border-[#27272C] rounded-xl p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold uppercase text-white">
                    {c.workoutsAdd}
                  </h2>

                  <div>
                    <label htmlFor="wk-title" className="block text-xs text-[#D4D4D8] mb-1">
                      {c.workoutForm.title}
                    </label>
                    <input
                      id="wk-title"
                      type="text"
                      value={wTitle}
                      onChange={(e) => setWTitle(e.target.value)}
                      placeholder="Press de Banca Plano"
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="wk-muscle" className="block text-xs text-[#D4D4D8] mb-1">
                        {c.workoutForm.muscleGroup}
                      </label>
                      <input
                        id="wk-muscle"
                        type="text"
                        value={wMuscle}
                        onChange={(e) => setWMuscle(e.target.value)}
                        placeholder="Pecho"
                        className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                      />
                    </div>
                    <div>
                      <label htmlFor="wk-day" className="block text-xs text-[#D4D4D8] mb-1">
                        {c.workoutForm.dayLabel}
                      </label>
                      <input
                        id="wk-day"
                        type="text"
                        value={wDay}
                        onChange={(e) => setWDay(e.target.value)}
                        className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="wk-sets" className="block text-xs text-[#D4D4D8] mb-1">
                        {c.workoutForm.sets}
                      </label>
                      <input
                        id="wk-sets"
                        type="number"
                        min={1}
                        max={50}
                        value={wSets}
                        onChange={(e) => setWSets(e.target.value)}
                        className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums focus:outline-none focus:border-[#E10600]"
                      />
                    </div>
                    <div>
                      <label htmlFor="wk-reps" className="block text-xs text-[#D4D4D8] mb-1">
                        {c.workoutForm.reps}
                      </label>
                      <input
                        id="wk-reps"
                        type="number"
                        min={1}
                        max={200}
                        value={wReps}
                        onChange={(e) => setWReps(e.target.value)}
                        className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums focus:outline-none focus:border-[#E10600]"
                      />
                    </div>
                    <div>
                      <label htmlFor="wk-weight" className="block text-xs text-[#D4D4D8] mb-1">
                        {c.workoutForm.weightKg}
                      </label>
                      <input
                        id="wk-weight"
                        type="number"
                        min={0}
                        max={1000}
                        step="0.5"
                        value={wWeight}
                        onChange={(e) => setWWeight(e.target.value)}
                        className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums focus:outline-none focus:border-[#E10600]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="wk-notes" className="block text-xs text-[#D4D4D8] mb-1">
                      {c.workoutForm.notes}
                    </label>
                    <input
                      id="wk-notes"
                      type="text"
                      value={wNotes}
                      onChange={(e) => setWNotes(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                    />
                  </div>

                  {wError && (
                    <p role="alert" className="text-xs text-[#FF3B1F]">
                      {wError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={savingWorkout}
                    className="w-full py-3 px-4 min-h-[44px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{c.workoutForm.submit}</span>
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl font-bold uppercase text-white">
                    {c.workoutsTitle}
                  </h2>
                  {workouts.length === 0 ? (
                    <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                      {c.workoutsEmpty}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {workouts.map((wk) => (
                        <div
                          key={wk.id}
                          className="bg-[#101012] border border-[#27272C] rounded-xl p-4 sm:p-5 flex items-center justify-between gap-4"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Completar ${wk.title}`}
                                onClick={() => void handleToggleWorkout(wk)}
                                className={`w-5 h-5 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                                  wk.completed
                                    ? 'bg-[#E10600] border-[#E10600] text-white'
                                    : 'border-[#27272C] bg-[#16161A]'
                                }`}
                              >
                                {wk.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                              </button>
                              <h3
                                className={`font-display text-lg font-bold uppercase truncate ${
                                  wk.completed ? 'line-through text-[#D4D4D8]/60' : 'text-white'
                                }`}
                              >
                                {wk.title}
                              </h3>
                            </div>
                            <p className="text-xs text-[#D4D4D8] tabular-nums">
                              {wk.muscleGroup} · {wk.dayLabel} ·{' '}
                              <strong className="text-white">
                                {wk.sets}x{wk.reps} @ {wk.weightKg}kg
                              </strong>
                            </p>
                            {wk.notes && (
                              <p className="text-xs text-[#D4D4D8]/70">{wk.notes}</p>
                            )}
                          </div>

                          <button
                            type="button"
                            aria-label={`${common.delete} ${wk.title}`}
                            onClick={() => void handleDeleteWorkout(wk.id)}
                            className="w-9 h-9 rounded-md bg-[#16161A] hover:bg-[#E10600]/20 border border-[#27272C] hover:border-[#E10600] flex items-center justify-center text-[#D4D4D8] hover:text-[#FF3B1F] shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Tab 5: Payment Receipts */}
            {activeTab === 'payments' && (
              <section className="space-y-4">
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  {c.paymentsTitle}
                </h2>
                {payments.length === 0 ? (
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                    {c.paymentsEmpty}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {payments.map((pay) => (
                      <div
                        key={pay.id}
                        className="bg-[#101012] border border-[#27272C] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="font-display text-lg font-bold uppercase text-white">
                            {pay.type === 'subscription'
                              ? `Membresía ${pay.planId.toUpperCase()}`
                              : 'Compra Tienda Danko'}
                          </p>
                          <p className="text-xs text-[#D4D4D8] font-mono tabular-nums break-all">
                            {pay.transactionRef} · {pay.cardNetwork} •••• {pay.cardLast4}
                          </p>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-4">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F]">
                            {pay.status}
                          </span>
                          <span className="font-display text-2xl font-bold text-white tabular-nums">
                            {formatCurrencyUsd(pay.amountUsd)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      <GooglePayModal
        open={Boolean(checkoutPlan)}
        title={
          checkoutPlan
            ? membershipPlans.find((p) => p.id === checkoutPlan)?.name || checkoutPlan
            : ''
        }
        amountUsd={checkoutPlan ? getPlanPriceUsd(checkoutPlan) : 0}
        copy={pCopy.gpay}
        onClose={() => setCheckoutPlan(null)}
        onSuccess={handlePlanGooglePaySuccess}
      />
    </div>
  );
}
