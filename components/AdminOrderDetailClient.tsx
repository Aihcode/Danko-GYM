'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  CheckSquare,
  CreditCard,
  Lock,
  PackageCheck,
  Printer,
  ShieldAlert,
  Square,
  User,
} from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '@/lib/firebase';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import type { OrderStatus, PaymentRecord, StoreOrder } from '@/lib/platform-types';
import {
  deriveOrderStatusAfterDispatch,
  formatCurrencyUsd,
  getOrderDispatchSummary,
  sanitizeString,
  setAllOrderItemsDispatched,
  toggleOrderItemDispatched,
} from '@/lib/platform-utils';
import { usePersistentLanguage } from '@/lib/use-language';
import DankoLogo from './DankoLogo';
import { useFirebase } from './FirebaseProvider';
import PlatformNav from './PlatformNav';

interface AdminOrderDetailClientProps {
  orderId: string;
}

function formatFirestoreTimestamp(value: unknown): string {
  if (!value || typeof value !== 'object') return '—';
  const maybeTs = value as { toDate?: () => Date; seconds?: number };
  if (typeof maybeTs.toDate === 'function') {
    return maybeTs.toDate().toLocaleString();
  }
  if (typeof maybeTs.seconds === 'number') {
    return new Date(maybeTs.seconds * 1000).toLocaleString();
  }
  return '—';
}

export default function AdminOrderDetailClient({ orderId }: AdminOrderDetailClientProps) {
  const [language, setLanguage] = usePersistentLanguage();
  const c = PLATFORM_COPY[language].admin;
  const d = c.orderDetail;
  const common = PLATFORM_COPY[language].common;
  const pCopy = PLATFORM_COPY[language];

  const { user, isAdmin, authReady, signInWithGoogle, signInWithEmail } = useFirebase();

  const [loginEmail, setLoginEmail] = useState(BOOTSTRAP_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginResetNotice, setLoginResetNotice] = useState<string | null>(null);

  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [orderLoaded, setOrderLoaded] = useState(false);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !isAdmin || !orderId) {
      return;
    }

    const orderRef = doc(db, 'orders', orderId);
    const unsubOrder = onSnapshot(
      orderRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Omit<StoreOrder, 'id'>;
          const loadedOrder: StoreOrder = { id: snap.id, ...data };
          setOrder(loadedOrder);
          setNotesDraft(data.dispatchNotes || '');
        } else {
          setOrder(null);
        }
        setOrderLoaded(true);
      },
      (err) => {
        setOrderLoaded(true);
        handleFirestoreError(err, OperationType.GET, `orders/${orderId}`);
      }
    );

    return () => unsubOrder();
  }, [authReady, user, isAdmin, orderId]);

  const paymentId = order?.paymentId || '';

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !isAdmin || !paymentId) {
      return;
    }

    const unsubPayment = onSnapshot(
      doc(db, 'payments', paymentId),
      (snap) => {
        if (snap.exists()) {
          setPayment({ id: snap.id, ...(snap.data() as Omit<PaymentRecord, 'id'>) });
        }
      },
      () => {
        setPayment(null);
      }
    );

    return () => unsubPayment();
  }, [authReady, user, isAdmin, paymentId]);

  const dispatchSummary = useMemo(
    () => getOrderDispatchSummary(order?.items || []),
    [order?.items]
  );

  const handleAdminEmailLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);
    setLoginResetNotice(null);
    try {
      await signInWithEmail(loginEmail, loginPassword);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Error de autenticación');
    }
  };

  const handleSendAdminPasswordSetup = async () => {
    setLoginError(null);
    setLoginResetNotice(null);
    const targetEmail = (loginEmail || BOOTSTRAP_ADMIN_EMAIL).trim();
    if (!targetEmail) return;
    try {
      await sendPasswordResetEmail(auth, targetEmail);
      setLoginResetNotice(
        `Enlace para definir/restablecer contraseña enviado a ${targetEmail}.`
      );
    } catch (err) {
      setLoginError(
        err instanceof Error
          ? err.message
          : 'No se pudo enviar el enlace de contraseña.'
      );
    }
  };

  const handleToggleItemDispatched = async (productId: string) => {
    if (!order || saving) return;
    setSaving(true);
    setNotice(null);
    const updatedItems = toggleOrderItemDispatched(order.items, productId);
    const nextStatus = deriveOrderStatusAfterDispatch(order.status, updatedItems);

    try {
      await updateDoc(doc(db, 'orders', order.id), {
        items: updatedItems,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSetAllDispatched = async (dispatched: boolean) => {
    if (!order || saving) return;
    setSaving(true);
    setNotice(null);
    const updatedItems = setAllOrderItemsDispatched(order.items, dispatched);
    const nextStatus = deriveOrderStatusAfterDispatch(order.status, updatedItems);

    try {
      await updateDoc(doc(db, 'orders', order.id), {
        items: updatedItems,
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (status: OrderStatus) => {
    if (!order || saving) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotes = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!order || saving) return;
    setSaving(true);
    setNotice(null);
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        dispatchNotes: sanitizeString(notesDraft, 400),
        updatedAt: serverTimestamp(),
      });
      setNotice(d.notesSaved);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white print:bg-white print:text-black flex flex-col">
      <PlatformNav activeRoute="admin" language={language} onLanguageChange={setLanguage} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 print:p-0 print:max-w-none">
        {!authReady ? (
          <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
            {common.loading}
          </div>
        ) : !user ? (
          <div className="max-w-md mx-auto bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-lg bg-[#E10600]/15 border border-[#E10600]/40 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3B1F]">
                  {c.kicker}
                </p>
                <h1 className="font-display text-2xl font-bold uppercase text-white">
                  {c.loginGateTitle}
                </h1>
              </div>
            </div>
            <p className="text-sm text-[#D4D4D8]">{c.loginGateDesc}</p>

            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full py-3 px-4 min-h-[46px] bg-white hover:bg-[#F4F4F5] text-[#050505] font-semibold text-sm rounded-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="w-5 h-5 rounded-full bg-[#050505] text-white text-xs font-bold flex items-center justify-center">
                G
              </span>
              <span>{PLATFORM_COPY[language].auth.googleBtn}</span>
            </button>

            <form onSubmit={handleAdminEmailLogin} className="space-y-3 pt-2 border-t border-[#27272C]">
              <input
                type="email"
                placeholder={PLATFORM_COPY[language].auth.emailLabel}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
              />
              <input
                type="password"
                placeholder={PLATFORM_COPY[language].auth.passwordLabel}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
              />
              {loginError && (
                <p role="alert" className="text-xs text-[#FF3B1F]">
                  {loginError}
                </p>
              )}
              {loginResetNotice && (
                <p role="status" className="text-xs text-white bg-[#16161A] border border-[#27272C] rounded-md p-2.5">
                  {loginResetNotice}
                </p>
              )}
              <button
                type="submit"
                className="w-full py-3 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
              >
                {common.login}
              </button>
              <button
                type="button"
                onClick={() => void handleSendAdminPasswordSetup()}
                className="w-full py-2 text-xs text-[#D4D4D8] hover:text-white underline underline-offset-2 cursor-pointer"
              >
                Definir o restablecer contraseña por correo
              </button>
            </form>
          </div>
        ) : !user.emailVerified || !isAdmin ? (
          <div className="max-w-lg mx-auto bg-[#101012] border border-[#E10600]/40 rounded-xl p-7 sm:p-9 text-center space-y-5">
            <ShieldAlert className="w-10 h-10 text-[#FF3B1F] mx-auto" aria-hidden="true" />
            <div className="space-y-2">
              <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                {c.restrictedTitle}
              </h1>
              <p className="text-sm text-[#D4D4D8] leading-relaxed">{c.restrictedDesc}</p>
            </div>
            <Link
              href="/portal"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[44px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md"
            >
              {common.portal}
            </Link>
          </div>
        ) : !orderLoaded ? (
          <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
            {common.loading}
          </div>
        ) : !order ? (
          <div className="max-w-lg mx-auto bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center space-y-4">
            <p className="text-sm text-[#D4D4D8]">{d.orderNotFound}</p>
            <Link
              href="/admin?tab=store"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{d.backToOrders}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Action Toolbar (Hidden in print) */}
            <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <Link
                href="/admin?tab=store"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4D4D8] hover:text-white min-h-[40px]"
              >
                <ArrowLeft className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                <span>{d.backToOrders}</span>
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label={`Estado pedido ${order.id}`}
                  value={order.status}
                  disabled={saving}
                  onChange={(e) => void handleStatusChange(e.target.value as OrderStatus)}
                  className="bg-[#101012] border border-[#27272C] rounded-md px-3 py-2 min-h-[42px] text-xs font-semibold text-white"
                >
                  <option value="paid">{pCopy.orderStatuses.paid}</option>
                  <option value="preparing">{pCopy.orderStatuses.preparing}</option>
                  <option value="ready">{pCopy.orderStatuses.ready}</option>
                  <option value="delivered">{pCopy.orderStatuses.delivered}</option>
                </select>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleSetAllDispatched(!dispatchSummary.allDispatched)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[42px] bg-[#101012] hover:border-[#E10600] border border-[#27272C] rounded-md text-xs font-semibold uppercase tracking-wider text-white cursor-pointer disabled:opacity-50"
                >
                  <PackageCheck className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                  <span>
                    {dispatchSummary.allDispatched ? d.unmarkAll : d.markAllDispatched}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>{d.printOrder}</span>
                </button>
              </div>
            </div>

            {notice && (
              <div
                role="status"
                className="print:hidden bg-[#101012] border border-[#E10600]/60 rounded-lg px-4 py-3 flex items-center gap-2 text-xs sm:text-sm text-white"
              >
                <CheckCircle2 className="w-4 h-4 text-[#FF3B1F] shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </div>
            )}

            {/* Printable Order Sheet */}
            <article className="bg-[#101012] border border-[#27272C] rounded-2xl p-5 sm:p-8 space-y-6 print:bg-white print:text-black print:border-zinc-300 print:rounded-none print:p-6">
              {/* Slip Brand Header */}
              <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#27272C] print:border-zinc-300 pb-6">
                <div className="flex items-center gap-3.5">
                  <DankoLogo variant="footer" alt="DANKO GYM - Fitness Center" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3B1F] print:text-red-700">
                      DANKO GYM · FITNESS CENTER
                    </p>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white print:text-black">
                      {d.title}
                    </h1>
                  </div>
                </div>

                <div className="sm:text-right space-y-1">
                  <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/75 print:text-zinc-600">
                    {d.orderNumber}
                  </p>
                  <p className="font-mono text-sm font-semibold text-white print:text-black break-all">
                    {order.id}
                  </p>
                  <p className="text-xs text-[#D4D4D8]/75 print:text-zinc-600">
                    {formatFirestoreTimestamp(order.createdAt)}
                  </p>
                </div>
              </header>

              {/* Status & Dispatch Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#16161A] print:bg-zinc-100 border border-[#27272C] print:border-zinc-300 rounded-xl p-4">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/75 print:text-zinc-600">
                    {d.dispatchProgress}
                  </p>
                  <p className="font-display text-lg font-bold uppercase text-white print:text-black tabular-nums">
                    {dispatchSummary.dispatchedLines} / {dispatchSummary.totalLines} ({dispatchSummary.dispatchedUnits}{' '}
                    / {dispatchSummary.totalUnits} u.)
                  </p>
                </div>

                <span className="inline-flex items-center self-start sm:self-auto px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider bg-[#E10600]/15 border border-[#E10600]/45 text-[#FF3B1F] print:bg-white print:text-black print:border-zinc-400">
                  {pCopy.orderStatuses[order.status]}
                </span>
              </div>

              {/* Member & Payment Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#16161A] print:bg-white border border-[#27272C] print:border-zinc-300 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF3B1F] print:text-red-700">
                    <User className="w-4 h-4" aria-hidden="true" />
                    <span>{d.memberInfo}</span>
                  </div>
                  <p className="font-display text-lg font-bold uppercase text-white print:text-black">
                    {order.userName}
                  </p>
                  <p className="text-xs text-[#D4D4D8] print:text-zinc-700 break-all">
                    {order.userEmail}
                  </p>
                  <p className="text-xs font-mono text-[#D4D4D8]/70 print:text-zinc-500 break-all">
                    UID: {order.userId}
                  </p>
                </div>

                <div className="bg-[#16161A] print:bg-white border border-[#27272C] print:border-zinc-300 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF3B1F] print:text-red-700">
                    <CreditCard className="w-4 h-4" aria-hidden="true" />
                    <span>{d.paymentInfo}</span>
                  </div>
                  <p className="font-display text-lg font-bold uppercase text-white print:text-black tabular-nums">
                    {payment?.cardNetwork || 'Google Pay'} •••• {order.cardLast4}
                  </p>
                  <p className="text-xs font-mono text-[#D4D4D8] print:text-zinc-700 break-all">
                    Ref: {payment?.transactionRef || order.paymentId}
                  </p>
                  <p className="text-xs text-[#D4D4D8]/75 print:text-zinc-600 tabular-nums">
                    {d.totalPaid}:{' '}
                    <strong className="text-white print:text-black">
                      {formatCurrencyUsd(order.totalUsd)}
                    </strong>
                  </p>
                </div>
              </div>

              {/* Products Checklist - Mobile Cards */}
              <div className="md:hidden print:hidden space-y-3">
                {order.items.map((item) => {
                  const dispatched = Boolean(item.dispatched);
                  return (
                    <div
                      key={item.productId}
                      className={`border rounded-xl p-4 space-y-3 ${
                        dispatched
                          ? 'bg-emerald-950/20 border-emerald-500/40'
                          : 'bg-[#16161A] border-[#27272C]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-white">{item.name}</p>
                          <p className="text-xs text-[#D4D4D8]/75 tabular-nums">
                            {d.qtyCol}: {item.qty} × {formatCurrencyUsd(item.priceUsd)}
                          </p>
                        </div>
                        <span className="font-display text-lg font-bold text-white tabular-nums shrink-0">
                          {formatCurrencyUsd(item.priceUsd * item.qty)}
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void handleToggleItemDispatched(item.productId)}
                        className={`w-full py-2.5 px-3 min-h-[44px] rounded-md text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 border cursor-pointer disabled:opacity-50 ${
                          dispatched
                            ? 'bg-emerald-600 border-emerald-500 text-white'
                            : 'bg-[#101012] border-[#27272C] hover:border-[#E10600] text-white'
                        }`}
                      >
                        {dispatched ? (
                          <CheckSquare className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Square className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{dispatched ? d.unmarkDispatched : d.markDispatched}</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Products Checklist - Desktop & Print Table */}
              <div className="hidden md:block print:block border border-[#27272C] print:border-zinc-300 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#16161A] print:bg-zinc-100 border-b border-[#27272C] print:border-zinc-300 text-xs uppercase tracking-wider text-[#D4D4D8] print:text-black">
                    <tr>
                      <th className="py-3.5 px-4">{d.dispatchCol}</th>
                      <th className="py-3.5 px-4">{d.productCol}</th>
                      <th className="py-3.5 px-4 text-right">{d.qtyCol}</th>
                      <th className="py-3.5 px-4 text-right">{d.unitPriceCol}</th>
                      <th className="py-3.5 px-4 text-right">{d.subtotalCol}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#27272C] print:divide-zinc-300">
                    {order.items.map((item) => {
                      const dispatched = Boolean(item.dispatched);
                      return (
                        <tr
                          key={item.productId}
                          className={
                            dispatched
                              ? 'bg-emerald-950/15 print:bg-white'
                              : 'hover:bg-[#16161A]/60 print:bg-white'
                          }
                        >
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => void handleToggleItemDispatched(item.productId)}
                              className={`print:hidden inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-md text-xs font-semibold uppercase tracking-wider border cursor-pointer disabled:opacity-50 ${
                                dispatched
                                  ? 'bg-emerald-600 border-emerald-500 text-white'
                                  : 'bg-[#16161A] border-[#27272C] hover:border-[#E10600] text-white'
                              }`}
                            >
                              {dispatched ? (
                                <CheckSquare className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              <span>{dispatched ? d.dispatchedStatus : d.pendingDispatchStatus}</span>
                            </button>

                            <span className="hidden print:inline font-mono text-xs font-semibold text-black">
                              {dispatched
                                ? `[✓] ${d.dispatchedStatus}`
                                : `[ ] ${d.pendingDispatchStatus}`}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-white print:text-black">{item.name}</p>
                            <p className="text-xs font-mono text-[#D4D4D8]/60 print:text-zinc-500">
                              {item.productId}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums text-white print:text-black">
                            {item.qty}
                          </td>
                          <td className="py-3.5 px-4 text-right tabular-nums text-[#D4D4D8] print:text-black">
                            {formatCurrencyUsd(item.priceUsd)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-display text-lg font-bold text-white print:text-black tabular-nums">
                            {formatCurrencyUsd(item.priceUsd * item.qty)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Order Total Row */}
              <div className="flex items-center justify-between pt-2 border-t border-[#27272C] print:border-zinc-300">
                <span className="text-sm uppercase tracking-wider text-[#D4D4D8] print:text-zinc-700">
                  {d.totalPaid}
                </span>
                <span className="font-display text-3xl font-bold text-white print:text-black tabular-nums">
                  {formatCurrencyUsd(order.totalUsd)}
                </span>
              </div>

              {/* Dispatch Notes Editor (interactive on screen, clean block in print) */}
              <form onSubmit={handleSaveNotes} className="print:hidden space-y-2.5 pt-2">
                <label
                  htmlFor="dispatch-notes"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D8]"
                >
                  {d.dispatchNotesLabel}
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="dispatch-notes"
                    type="text"
                    maxLength={400}
                    placeholder={d.dispatchNotesPlaceholder}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 min-h-[42px] bg-[#16161A] hover:border-[#E10600] border border-[#27272C] rounded-md text-xs font-semibold uppercase tracking-wider text-white cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    {d.saveNotes}
                  </button>
                </div>
              </form>

              {order.dispatchNotes && (
                <div className="hidden print:block border border-zinc-300 rounded-lg p-3 text-xs text-black">
                  <p className="font-semibold uppercase tracking-wider mb-1">
                    {d.dispatchNotesLabel}
                  </p>
                  <p>{order.dispatchNotes}</p>
                </div>
              )}

              {/* Print-Only Signature Footer */}
              <div className="hidden print:grid grid-cols-2 gap-10 pt-10 mt-6 border-t border-zinc-300 text-xs text-black">
                <div className="pt-8 border-t border-zinc-400">
                  <p className="font-semibold">{d.dispatchedByLabel}</p>
                </div>
                <div className="pt-8 border-t border-zinc-400">
                  <p className="font-semibold">{d.receivedByLabel}</p>
                </div>
              </div>
            </article>
          </div>
        )}
      </main>
    </div>
  );
}
