'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Dumbbell,
  Eye,
  Lock,
  Mail,
  Package,
  Pencil,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '@/lib/firebase';
import {
  sendEmailViaGmailApi,
  type EmailNotificationDoc,
} from '@/lib/gmail';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import {
  WEEKDAY_KEYS,
  type AdminTab,
  type ClientRosterEntry,
  type ClientTask,
  type MemberWorkout,
  type OrderStatus,
  type PaymentRecord,
  type StoreCategory,
  type StoreImageKey,
  type StoreOrder,
  type StoreProduct,
  type SubscriptionPlanId,
  type SubscriptionStatus,
  type TaskPriority,
  type UserProfile,
  type UserRole,
  type WeekdayKey,
  type WeeklyDietDays,
  type WeeklyDietPlan,
} from '@/lib/platform-types';
import {
  DEFAULT_STORE_CATALOG,
  canAssignUserRole,
  createEmptyDietDays,
  createSampleDietDays,
  formatCurrencyUsd,
  getAvailableAdminTabs,
  getOrderDispatchSummary,
  normalizeUserRole,
  resolveAdminTab,
  sanitizeString,
  validateStoreProductInput,
} from '@/lib/platform-utils';
import { usePersistentLanguage } from '@/lib/use-language';
import ConfirmEmailModal from './ConfirmEmailModal';
import { useFirebase } from './FirebaseProvider';
import PlatformNav from './PlatformNav';

interface PendingEmailDraft {
  outboxId?: string;
  to: string;
  subject: string;
  bodyText: string;
}

export default function AdminClient() {
  const [language, setLanguage] = usePersistentLanguage();
  const c = PLATFORM_COPY[language].admin;
  const common = PLATFORM_COPY[language].common;
  const pCopy = PLATFORM_COPY[language];

  const {
    user,
    isAdmin,
    isCoach,
    isStaff,
    authReady,
    gmailConnected,
    gmailToken,
    connectGmail,
    signInWithGoogle,
    signInWithEmail,
  } = useFirebase();

  // Admin gate login form
  const [loginEmail, setLoginEmail] = useState(BOOTSTRAP_ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginResetNotice, setLoginResetNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Live collections
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [clients, setClients] = useState<ClientRosterEntry[]>([]);
  const [tasks, setTasks] = useState<ClientTask[]>([]);
  const [diets, setDiets] = useState<WeeklyDietPlan[]>([]);
  const [workouts, setWorkouts] = useState<MemberWorkout[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [outbox, setOutbox] = useState<EmailNotificationDoc[]>([]);

  // Include Client form
  const [clName, setClName] = useState('');
  const [clEmail, setClEmail] = useState('');
  const [clPhone, setClPhone] = useState('');
  const [clPlan, setClPlan] = useState<SubscriptionPlanId>('pro');
  const [clStatus, setClStatus] = useState<SubscriptionStatus>('active');
  const [clGoal, setClGoal] = useState('');

  // Send Task form
  const [taskClientUid, setTaskClientUid] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Weekly Diet form
  const [dietClientUid, setDietClientUid] = useState('');
  const [dietWeekLabel, setDietWeekLabel] = useState('Semana 1');
  const [dietCals, setDietCals] = useState('2400');
  const [dietProtein, setDietProtein] = useState('180');
  const [dietCarbs, setDietCarbs] = useState('240');
  const [dietFats, setDietFats] = useState('70');
  const [dietDayKey, setDietDayKey] = useState<WeekdayKey>('mon');
  const [dietDays, setDietDays] = useState<WeeklyDietDays>(() => createSampleDietDays());

  // Add Store Product form
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<StoreCategory>('supplements');
  const [prodPrice, setProdPrice] = useState('45');
  const [prodStock, setProdStock] = useState('20');
  const [prodImageKey, setProdImageKey] = useState<StoreImageKey>('whey');
  const [prodDesc, setProdDesc] = useState('');

  // Inline Edit Store Product form
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editProdName, setEditProdName] = useState('');
  const [editProdCategory, setEditProdCategory] = useState<StoreCategory>('supplements');
  const [editProdPrice, setEditProdPrice] = useState('0');
  const [editProdStock, setEditProdStock] = useState('0');
  const [editProdImageKey, setEditProdImageKey] = useState<StoreImageKey>('whey');
  const [editProdDesc, setEditProdDesc] = useState('');
  const [editProdError, setEditProdError] = useState<string | null>(null);

  // Gmail & Confirmation Modal
  const [adminRecipient, setAdminRecipient] = useState(BOOTSTRAP_ADMIN_EMAIL);
  const [manualTo, setManualTo] = useState('');
  const [manualSubject, setManualSubject] = useState('');
  const [manualBody, setManualBody] = useState('');
  const [emailDraft, setEmailDraft] = useState<PendingEmailDraft | null>(null);
  const [emailSending, setEmailSending] = useState(false);
  const [emailModalError, setEmailModalError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const requestedTab = params.get('tab');
    const resolved = resolveAdminTab(requestedTab, isAdmin, isCoach);
    const timerId = window.setTimeout(() => {
      setActiveTab(resolved);
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [isAdmin, isCoach]);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified || !isStaff) {
      return;
    }

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        const list = snap.docs.map((d) => d.data() as UserProfile);
        setUsers(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    const unsubClients = onSnapshot(
      collection(db, 'clients'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClientRosterEntry, 'id'>),
        }));
        setClients(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'clients')
    );

    const unsubTasks = onSnapshot(
      collection(db, 'tasks'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClientTask, 'id'>),
        }));
        setTasks(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'tasks')
    );

    const unsubDiets = onSnapshot(
      collection(db, 'diets'),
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
      collection(db, 'workouts'),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MemberWorkout, 'id'>),
        }));
        setWorkouts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'workouts')
    );

    let unsubProducts = () => {};
    let unsubOrders = () => {};
    let unsubPayments = () => {};
    let unsubOutbox = () => {};

    if (isAdmin) {
      unsubProducts = onSnapshot(
        collection(db, 'products'),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StoreProduct, 'id'>),
          }));
          setProducts(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'products')
      );

      unsubOrders = onSnapshot(
        collection(db, 'orders'),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StoreOrder, 'id'>),
          }));
          setOrders(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
      );

      unsubPayments = onSnapshot(
        collection(db, 'payments'),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PaymentRecord, 'id'>),
          }));
          setPayments(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'payments')
      );

      unsubOutbox = onSnapshot(
        collection(db, 'email_outbox'),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<EmailNotificationDoc, 'id'>),
          }));
          setOutbox(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'email_outbox')
      );
    }

    return () => {
      unsubUsers();
      unsubClients();
      unsubTasks();
      unsubDiets();
      unsubWorkouts();
      unsubProducts();
      unsubOrders();
      unsubPayments();
      unsubOutbox();
    };
  }, [authReady, user, isAdmin, isStaff]);

  const effectiveTaskTargetUid = useMemo(() => {
    if (taskClientUid) return taskClientUid;
    return users[0]?.uid || '';
  }, [taskClientUid, users]);

  const effectiveDietTargetUid = useMemo(() => {
    if (dietClientUid) return dietClientUid;
    return users[0]?.uid || '';
  }, [dietClientUid, users]);

  const totalRevenue = useMemo(
    () =>
      payments
        .filter((p) => p.status === 'succeeded')
        .reduce((sum, p) => sum + Number(p.amountUsd || 0), 0),
    [payments]
  );

  const activeSubsCount = useMemo(
    () => users.filter((u) => u.subscriptionStatus === 'active').length,
    [users]
  );

  const allowedTabs = useMemo(
    () => getAvailableAdminTabs(isAdmin, isCoach),
    [isAdmin, isCoach]
  );

  const effectiveTab: AdminTab = useMemo(() => {
    if (allowedTabs.includes(activeTab)) return activeTab;
    return allowedTabs[0] || 'overview';
  }, [allowedTabs, activeTab]);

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

  const handleIncludeClient = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (clName.trim().length < 2 || clEmail.trim().length < 3) return;
    const id = `cli_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'clients', id), {
        fullName: sanitizeString(clName, 100),
        email: sanitizeString(clEmail, 160),
        ...(clPhone.trim() ? { phone: sanitizeString(clPhone, 32) } : {}),
        planId: clPlan,
        subscriptionStatus: clStatus,
        ...(clGoal.trim() ? { goal: sanitizeString(clGoal, 240) } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setClName('');
      setClEmail('');
      setClPhone('');
      setClGoal('');
      setStatusNotice('Cliente incluido en el registro del gimnasio.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `clients/${id}`);
    }
  };

  const handleUpdateUserPlan = async (
    targetUid: string,
    planId: SubscriptionPlanId,
    subscriptionStatus: SubscriptionStatus
  ) => {
    try {
      await updateDoc(doc(db, 'users', targetUid), {
        planId,
        subscriptionStatus,
        updatedAt: serverTimestamp(),
      });
      setStatusNotice('Membresía actualizada.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
    }
  };

  const handleChangeUserRole = async (targetUser: UserProfile, nextRole: UserRole) => {
    if (
      !canAssignUserRole({
        actorIsAdmin: isAdmin,
        actorUid: user?.uid,
        targetUid: targetUser.uid,
        targetEmail: targetUser.email,
        bootstrapAdminEmail: BOOTSTRAP_ADMIN_EMAIL,
      })
    ) {
      return;
    }

    const safeEmail = sanitizeString(targetUser.email, 160);
    const safeName = sanitizeString(targetUser.displayName, 100);

    try {
      const batch = writeBatch(db);
      if (nextRole === 'admin') {
        batch.set(doc(db, 'admins', targetUser.uid), {
          email: safeEmail,
          displayName: safeName,
          createdAt: serverTimestamp(),
        });
        batch.delete(doc(db, 'coaches', targetUser.uid));
      } else if (nextRole === 'coach') {
        batch.set(doc(db, 'coaches', targetUser.uid), {
          email: safeEmail,
          displayName: safeName,
          createdAt: serverTimestamp(),
        });
        batch.delete(doc(db, 'admins', targetUser.uid));
      } else {
        batch.delete(doc(db, 'admins', targetUser.uid));
        batch.delete(doc(db, 'coaches', targetUser.uid));
      }

      batch.update(doc(db, 'users', targetUser.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setStatusNotice(
        `${targetUser.displayName}: rol actualizado a ${c.roleLabels[nextRole]}.`
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${targetUser.uid}`);
    }
  };

  const handleAssignTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const targetUser = users.find((u) => u.uid === effectiveTaskTargetUid);
    if (!targetUser || taskTitle.trim().length < 2) return;

    const taskId = `tsk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'tasks', taskId), {
        clientUid: targetUser.uid,
        clientName: sanitizeString(targetUser.displayName, 100),
        title: sanitizeString(taskTitle, 120),
        ...(taskDesc.trim() ? { description: sanitizeString(taskDesc, 600) } : {}),
        priority: taskPriority,
        ...(taskDueDate ? { dueDate: sanitizeString(taskDueDate, 20) } : {}),
        status: 'pending',
        assignedBy: sanitizeString(user?.email || user?.uid || 'Admin', 128),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTaskTitle('');
      setTaskDesc('');
      setTaskDueDate('');
      setStatusNotice(`Tarea enviada a ${targetUser.displayName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `tasks/${taskId}`);
    }
  };

  const handleSaveWeeklyDiet = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const targetUser = users.find((u) => u.uid === effectiveDietTargetUid);
    if (!targetUser) return;

    const existingDiet = diets.find((d) => d.clientUid === targetUser.uid);
    const dietId = existingDiet?.id || `diet_${targetUser.uid}`;
    const goalCalories = Math.max(500, Math.min(10000, Number(dietCals) || 2200));
    const proteinGrams = Math.max(0, Math.min(1000, Number(dietProtein) || 150));
    const carbsGrams = Math.max(0, Math.min(1500, Number(dietCarbs) || 220));
    const fatsGrams = Math.max(0, Math.min(500, Number(dietFats) || 65));

    const normalizedDays = WEEKDAY_KEYS.reduce((acc, day) => {
      const d = dietDays[day] || createEmptyDietDays()[day];
      acc[day] = {
        breakfast: sanitizeString(d.breakfast, 240),
        lunch: sanitizeString(d.lunch, 240),
        snack: sanitizeString(d.snack, 240),
        dinner: sanitizeString(d.dinner, 240),
        ...(d.notes?.trim() ? { notes: sanitizeString(d.notes, 240) } : {}),
      };
      return acc;
    }, {} as WeeklyDietDays);

    try {
      if (existingDiet) {
        await updateDoc(doc(db, 'diets', dietId), {
          clientName: sanitizeString(targetUser.displayName, 100),
          weekLabel: sanitizeString(dietWeekLabel || 'Semana 1', 60),
          goalCalories,
          proteinGrams,
          carbsGrams,
          fatsGrams,
          days: normalizedDays,
          updatedBy: sanitizeString(user?.email || user?.uid || 'Admin', 128),
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'diets', dietId), {
          clientUid: targetUser.uid,
          clientName: sanitizeString(targetUser.displayName, 100),
          weekLabel: sanitizeString(dietWeekLabel || 'Semana 1', 60),
          goalCalories,
          proteinGrams,
          carbsGrams,
          fatsGrams,
          days: normalizedDays,
          updatedBy: sanitizeString(user?.email || user?.uid || 'Admin', 128),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      setStatusNotice(`Dieta semanal guardada para ${targetUser.displayName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `diets/${dietId}`);
    }
  };

  const handleSeedStoreCatalog = async () => {
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_STORE_CATALOG) {
        const exists = products.some((p) => p.id === item.id);
        const ref = doc(db, 'products', item.id);
        if (exists) {
          batch.update(ref, {
            name: item.name,
            category: item.category,
            priceUsd: item.priceUsd,
            stock: item.stock,
            imageKey: item.imageKey,
            description: item.description,
            active: item.active,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(ref, {
            name: item.name,
            category: item.category,
            priceUsd: item.priceUsd,
            stock: item.stock,
            imageKey: item.imageKey,
            description: item.description,
            active: item.active,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      await batch.commit();
      setStatusNotice('Catálogo oficial cargado en la tienda.');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const handleAddProduct = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const priceUsd = Number(prodPrice);
    const stock = Number(prodStock);
    if (prodName.trim().length < 2 || !Number.isFinite(priceUsd) || priceUsd <= 0) return;

    const id = `prod_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    try {
      await setDoc(doc(db, 'products', id), {
        name: sanitizeString(prodName, 100),
        category: prodCategory,
        priceUsd,
        stock: Math.max(0, Math.floor(stock || 0)),
        imageKey: prodImageKey,
        description: sanitizeString(prodDesc || prodName, 400),
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProdName('');
      setProdDesc('');
      setStatusNotice('Producto agregado a la tienda.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `products/${id}`);
    }
  };

  const handleStartEditProduct = (prod: StoreProduct) => {
    setEditingProductId(prod.id);
    setEditProdName(prod.name);
    setEditProdCategory(prod.category);
    setEditProdPrice(String(prod.priceUsd));
    setEditProdStock(String(prod.stock));
    setEditProdImageKey(prod.imageKey);
    setEditProdDesc(prod.description);
    setEditProdError(null);
  };

  const handleSaveProductEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingProductId) return;

    const priceUsd = Number(editProdPrice);
    const stock = Math.floor(Number(editProdStock));
    const description = sanitizeString(editProdDesc || editProdName, 400);
    const validationErr = validateStoreProductInput({
      name: editProdName,
      priceUsd,
      stock,
      description,
    });

    if (validationErr) {
      setEditProdError(`Revisa el campo "${validationErr}" antes de guardar.`);
      return;
    }

    try {
      await updateDoc(doc(db, 'products', editingProductId), {
        name: sanitizeString(editProdName, 100),
        category: editProdCategory,
        priceUsd: Math.round(priceUsd * 100) / 100,
        stock: Math.max(0, Math.min(10000, stock)),
        imageKey: editProdImageKey,
        description,
        updatedAt: serverTimestamp(),
      });
      setEditingProductId(null);
      setEditProdError(null);
      setStatusNotice(c.productUpdated);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${editingProductId}`);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
    }
  };

  const handleConfirmEmailSend = async () => {
    if (!emailDraft || !gmailToken) return;
    setEmailSending(true);
    setEmailModalError(null);
    try {
      const sent = await sendEmailViaGmailApi({
        accessToken: gmailToken,
        to: emailDraft.to,
        subject: emailDraft.subject,
        bodyText: emailDraft.bodyText,
      });

      if (emailDraft.outboxId) {
        await updateDoc(doc(db, 'email_outbox', emailDraft.outboxId), {
          status: 'sent',
          gmailMessageId: sent.id,
          sentAt: serverTimestamp(),
        });
      }

      setEmailDraft(null);
      setManualSubject('');
      setManualBody('');
      setStatusNotice(`Correo enviado por Gmail (ID: ${sent.id}).`);
    } catch (err) {
      setEmailModalError(err instanceof Error ? err.message : 'Error enviando correo por Gmail');
    } finally {
      setEmailSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <PlatformNav activeRoute="admin" language={language} onLanguageChange={setLanguage} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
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

            <div className="bg-[#16161A] border border-[#27272C] rounded-lg px-3.5 py-2.5 text-xs text-[#D4D4D8]">
              Admin principal: <strong className="text-white">{BOOTSTRAP_ADMIN_EMAIL}</strong>
            </div>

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
        ) : !user.emailVerified || !isStaff ? (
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
        ) : (
          <div className="space-y-8">
            {/* Staff Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#27272C] pb-6">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF3B1F]">
                    {isAdmin ? c.kicker : c.coachKicker}
                  </p>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider border ${
                      isAdmin
                        ? 'bg-[#E10600]/15 border-[#E10600]/45 text-[#FF3B1F]'
                        : 'bg-[#16161A] border-[#27272C] text-white'
                    }`}
                  >
                    {isAdmin ? common.adminBadge : common.coachBadge}
                  </span>
                </div>
                <h1 className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-white">
                  {isAdmin ? c.title : c.coachTitle}
                </h1>
                <p className="mt-2 text-sm text-[#D4D4D8] max-w-2xl">
                  {isAdmin ? c.subtitle : c.coachSubtitle}
                </p>
              </div>

              {isAdmin && (
                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    href="/?edit=1"
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md text-xs font-semibold uppercase tracking-wider border border-[#E10600]/70 bg-[#101012] hover:bg-[#E10600] text-white transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                    <span>Modo Edición Web</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => void connectGmail()}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-md text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
                      gmailConnected
                        ? 'bg-[#16161A] border-[#27272C] text-white'
                        : 'bg-[#E10600] border-[#E10600] text-white hover:bg-[#FF3B1F]'
                    }`}
                  >
                    <Mail className="w-4 h-4 text-white" aria-hidden="true" />
                    <span>{gmailConnected ? 'Gmail Conectado' : 'Conectar Gmail'}</span>
                  </button>
                </div>
              )}
            </div>

            {isCoach && !isAdmin && (
              <div className="bg-[#101012] border border-[#27272C] rounded-lg px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm text-[#D4D4D8]">
                <Dumbbell className="w-4 h-4 text-[#FF3B1F] shrink-0" aria-hidden="true" />
                <span>{c.coachReadOnlyNotice}</span>
              </div>
            )}

            {statusNotice && (
              <div
                role="status"
                className="bg-[#101012] border border-[#E10600]/60 rounded-lg px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-white"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF3B1F] shrink-0" aria-hidden="true" />
                  <span>{statusNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusNotice(null)}
                  className="text-xs text-[#D4D4D8] hover:text-white cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}

            {/* Mobile-Friendly Scrollable Tabs */}
            <div
              role="tablist"
              aria-label="Admin sections"
              className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
            >
              {(
                [
                  { id: 'overview', label: c.tabs.overview, icon: CreditCard },
                  {
                    id: 'clients',
                    label: isAdmin ? c.tabs.clients : c.coachAthletesTab,
                    icon: Users,
                  },
                  { id: 'tasks', label: c.tabs.tasks, icon: ClipboardList },
                  { id: 'diets', label: c.tabs.diets, icon: Utensils },
                  { id: 'store', label: c.tabs.store, icon: Package },
                  { id: 'gmail', label: 'Correos Gmail', icon: Mail },
                ] as const
              )
                .filter((tab) => allowedTabs.includes(tab.id))
                .map((tab) => {
                  const Icon = tab.icon;
                  const active = effectiveTab === tab.id;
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
                          : 'bg-[#101012] border-[#27272C] text-[#D4D4D8] hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
            </div>

            {/* Tab 1: Overview & Payments Ledger (Admin Only) */}
            {isAdmin && effectiveTab === 'overview' && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-5">
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {c.kpis.clients}
                    </p>
                    <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                      {users.length + clients.length}
                    </p>
                  </div>
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-5">
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {c.kpis.activeSubs}
                    </p>
                    <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#FF3B1F] tabular-nums">
                      {activeSubsCount}
                    </p>
                  </div>
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-5">
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {c.kpis.revenue}
                    </p>
                    <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                      {formatCurrencyUsd(totalRevenue)}
                    </p>
                  </div>
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-5">
                    <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">
                      {c.kpis.orders}
                    </p>
                    <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white tabular-nums">
                      {orders.length}
                    </p>
                  </div>
                </div>

                <section className="space-y-4">
                  <h2 className="font-display text-2xl font-bold uppercase text-white">
                    {c.paymentsTitle}
                  </h2>
                  {payments.length === 0 ? (
                    <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                      Aún no hay pagos Google Pay registrados.
                    </div>
                  ) : (
                    <>
                      {/* Mobile stacked cards */}
                      <div className="md:hidden space-y-3">
                        {payments.map((p) => (
                          <div
                            key={p.id}
                            className="bg-[#101012] border border-[#27272C] rounded-xl p-4 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-white truncate">
                                {p.userName}
                              </span>
                              <span className="font-display text-xl font-bold text-white tabular-nums">
                                {formatCurrencyUsd(p.amountUsd)}
                              </span>
                            </div>
                            <p className="text-xs text-[#D4D4D8] truncate">{p.userEmail}</p>
                            <p className="text-xs font-mono text-[#D4D4D8]/70">
                              {p.type} · {p.transactionRef}
                            </p>
                          </div>
                        ))}
                      </div>

                      {/* Desktop table */}
                      <div className="hidden md:block bg-[#101012] border border-[#27272C] rounded-xl overflow-hidden">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-[#16161A] border-b border-[#27272C] text-xs uppercase tracking-wider text-[#D4D4D8]">
                            <tr>
                              <th className="py-3.5 px-4">Cliente</th>
                              <th className="py-3.5 px-4">Tipo</th>
                              <th className="py-3.5 px-4">Referencia</th>
                              <th className="py-3.5 px-4">Tarjeta</th>
                              <th className="py-3.5 px-4 text-right">Monto</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#27272C]">
                            {payments.map((p) => (
                              <tr key={p.id} className="hover:bg-[#16161A]/60">
                                <td className="py-3.5 px-4">
                                  <p className="font-medium text-white">{p.userName}</p>
                                  <p className="text-xs text-[#D4D4D8]/70">{p.userEmail}</p>
                                </td>
                                <td className="py-3.5 px-4 text-xs uppercase text-[#FF3B1F] font-semibold">
                                  {p.type === 'subscription' ? `Plan ${p.planId}` : 'Tienda'}
                                </td>
                                <td className="py-3.5 px-4 text-xs font-mono text-[#D4D4D8]">
                                  {p.transactionRef}
                                </td>
                                <td className="py-3.5 px-4 text-xs text-[#D4D4D8] tabular-nums">
                                  {p.cardNetwork} •••• {p.cardLast4}
                                </td>
                                <td className="py-3.5 px-4 text-right font-display text-lg font-bold text-white tabular-nums">
                                  {formatCurrencyUsd(p.amountUsd)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </section>
              </div>
            )}

            {/* Tab 2: Clients Management (Admin) / Athletes & Workouts Directory (Coach) */}
            {effectiveTab === 'clients' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {isAdmin && (
                  <form
                    onSubmit={handleIncludeClient}
                    className="lg:col-span-5 bg-[#101012] border border-[#27272C] rounded-xl p-6 space-y-4"
                  >
                    <h2 className="font-display text-xl font-bold uppercase text-white">
                      {c.addClientTitle}
                    </h2>

                    <input
                      type="text"
                      required
                      placeholder="Nombre completo"
                      value={clName}
                      onChange={(e) => setClName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Correo electrónico"
                      value={clEmail}
                      onChange={(e) => setClEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                    />
                    <input
                      type="tel"
                      placeholder="Teléfono / WhatsApp"
                      value={clPhone}
                      onChange={(e) => setClPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        aria-label="Plan"
                        value={clPlan}
                        onChange={(e) => setClPlan(e.target.value as SubscriptionPlanId)}
                        className="px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                      >
                        <option value="none">Sin plan</option>
                        <option value="basic">Básico ($25)</option>
                        <option value="pro">Pro ($40)</option>
                        <option value="vip">VIP ($65)</option>
                      </select>
                      <select
                        aria-label="Estado"
                        value={clStatus}
                        onChange={(e) => setClStatus(e.target.value as SubscriptionStatus)}
                        className="px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                      >
                        <option value="active">Activa</option>
                        <option value="inactive">Inactiva</option>
                        <option value="past_due">Vencida</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      placeholder="Objetivo (Hipertrofia, Fuerza, etc.)"
                      value={clGoal}
                      onChange={(e) => setClGoal(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                    />

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>{c.addClientTitle}</span>
                    </button>
                  </form>
                )}

                <div className={`${isAdmin ? 'lg:col-span-7' : 'lg:col-span-12'} space-y-6`}>
                  <div className="space-y-3">
                    <h2 className="font-display text-2xl font-bold uppercase text-white">
                      Cuentas Registradas ({users.length})
                    </h2>
                    {users.map((u) => {
                      const currentRole = normalizeUserRole(u.role);
                      const isOwnerAccount =
                        u.email.trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();
                      const assignable = canAssignUserRole({
                        actorIsAdmin: isAdmin,
                        actorUid: user?.uid,
                        targetUid: u.uid,
                        targetEmail: u.email,
                        bootstrapAdminEmail: BOOTSTRAP_ADMIN_EMAIL,
                      });

                      return (
                        <div
                          key={u.uid}
                          className="bg-[#101012] border border-[#27272C] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-display text-lg font-bold uppercase text-white truncate">
                                {u.displayName}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border ${
                                  isOwnerAccount || currentRole === 'admin'
                                    ? 'bg-[#E10600]/15 border-[#E10600]/45 text-[#FF3B1F]'
                                    : currentRole === 'coach'
                                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                      : 'bg-[#16161A] border-[#27272C] text-[#D4D4D8]'
                                }`}
                              >
                                {isOwnerAccount
                                  ? c.roleLabels.owner
                                  : c.roleLabels[currentRole]}
                              </span>
                            </div>
                            <p className="text-xs text-[#D4D4D8] truncate">{u.email}</p>
                          </div>

                          {isAdmin ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                aria-label={`Plan de ${u.displayName}`}
                                value={u.planId}
                                onChange={(e) =>
                                  void handleUpdateUserPlan(
                                    u.uid,
                                    e.target.value as SubscriptionPlanId,
                                    u.subscriptionStatus
                                  )
                                }
                                className="bg-[#16161A] border border-[#27272C] rounded-md px-2.5 py-1.5 min-h-[36px] text-xs text-white"
                              >
                                <option value="none">Sin plan</option>
                                <option value="basic">Básico</option>
                                <option value="pro">Pro</option>
                                <option value="vip">VIP</option>
                              </select>
                              <select
                                aria-label={`Estado de ${u.displayName}`}
                                value={u.subscriptionStatus}
                                onChange={(e) =>
                                  void handleUpdateUserPlan(
                                    u.uid,
                                    u.planId,
                                    e.target.value as SubscriptionStatus
                                  )
                                }
                                className="bg-[#16161A] border border-[#27272C] rounded-md px-2.5 py-1.5 min-h-[36px] text-xs text-white"
                              >
                                <option value="inactive">Inactiva</option>
                                <option value="active">Activa</option>
                                <option value="past_due">Vencida</option>
                              </select>
                              {assignable && (
                                <select
                                  aria-label={`${c.assignRoleLabel} de ${u.displayName}`}
                                  value={currentRole}
                                  onChange={(e) =>
                                    void handleChangeUserRole(u, e.target.value as UserRole)
                                  }
                                  className="bg-[#16161A] border border-[#E10600]/45 rounded-md px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-white"
                                >
                                  <option value="member">{c.roleLabels.member}</option>
                                  <option value="coach">{c.roleLabels.coach}</option>
                                  <option value="admin">{c.roleLabels.admin}</option>
                                </select>
                              )}
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#D4D4D8]">
                              <span className="px-2.5 py-1 bg-[#16161A] border border-[#27272C] rounded-md uppercase">
                                {u.planId} · {u.subscriptionStatus}
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {clients.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-display text-xl font-bold uppercase text-white">
                        Clientes Incluidos ({clients.length})
                      </h3>
                      {clients.map((cli) => (
                        <div
                          key={cli.id}
                          className="bg-[#101012] border border-[#27272C] rounded-xl p-4 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-sm text-white truncate">
                              {cli.fullName}
                            </p>
                            <p className="text-xs text-[#D4D4D8] truncate">
                              {cli.email} · {cli.planId.toUpperCase()} ({cli.subscriptionStatus})
                            </p>
                          </div>
                          {isAdmin && (
                            <button
                              type="button"
                              aria-label={`${common.delete} ${cli.fullName}`}
                              onClick={() => void deleteDoc(doc(db, 'clients', cli.id))}
                              className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] hover:border-[#E10600] flex items-center justify-center text-[#D4D4D8] hover:text-[#FF3B1F] shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Athlete Workouts Visibility (for Coaches and Admins) */}
                  <div className="space-y-3">
                    <h3 className="font-display text-xl font-bold uppercase text-white">
                      {c.memberWorkoutsTitle} ({workouts.length})
                    </h3>
                    {workouts.length === 0 ? (
                      <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 text-sm text-[#D4D4D8]">
                        Aún no hay entrenamientos registrados por los atletas.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {workouts.slice(0, 12).map((w) => {
                          const athlete = users.find((usr) => usr.uid === w.userId);
                          return (
                            <div
                              key={w.id}
                              className="bg-[#101012] border border-[#27272C] rounded-xl p-4 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-display text-base font-bold uppercase text-white truncate">
                                  {w.title}
                                </p>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                                    w.completed
                                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-[#16161A] text-[#D4D4D8] border border-[#27272C]'
                                  }`}
                                >
                                  {w.dayLabel}
                                </span>
                              </div>
                              <p className="text-xs text-[#FF3B1F] font-medium truncate">
                                {athlete?.displayName || w.userId} · {w.muscleGroup}
                              </p>
                              <p className="text-xs text-[#D4D4D8] tabular-nums">
                                {w.sets} × {w.reps} @ {w.weightKg} kg
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Send Tasks (Admin & Coach) */}
            {effectiveTab === 'tasks' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                  onSubmit={handleAssignTask}
                  className="lg:col-span-5 bg-[#101012] border border-[#27272C] rounded-xl p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold uppercase text-white">
                    {c.assignTaskTitle}
                  </h2>

                  <div>
                    <label htmlFor="task-client" className="block text-xs text-[#D4D4D8] mb-1">
                      Cliente
                    </label>
                    <select
                      id="task-client"
                      value={effectiveTaskTargetUid}
                      onChange={(e) => setTaskClientUid(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    >
                      {users.map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.displayName} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Título de la tarea"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                  />

                  <textarea
                    rows={3}
                    placeholder="Indicaciones del entrenamiento o hábito"
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <select
                      aria-label="Prioridad"
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                      className="px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                    >
                      <option value="low">Prioridad Baja</option>
                      <option value="medium">Prioridad Media</option>
                      <option value="high">Prioridad Alta</option>
                    </select>
                    <input
                      type="date"
                      aria-label="Fecha límite"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!effectiveTaskTargetUid}
                    className="w-full py-3 bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-50 text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                  >
                    {c.assignTaskTitle}
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-3">
                  <h2 className="font-display text-2xl font-bold uppercase text-white">
                    Tareas Enviadas ({tasks.length})
                  </h2>
                  {tasks.map((tsk) => (
                    <div
                      key={tsk.id}
                      className="bg-[#101012] border border-[#27272C] rounded-xl p-4 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <p className="font-display text-lg font-bold uppercase text-white">
                          {tsk.title}
                        </p>
                        <p className="text-xs text-[#FF3B1F]">
                          {tsk.clientName} · {pCopy.taskStatuses[tsk.status]}
                        </p>
                        {tsk.description && (
                          <p className="text-xs text-[#D4D4D8]">{tsk.description}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`${common.delete} ${tsk.title}`}
                        onClick={() => void deleteDoc(doc(db, 'tasks', tsk.id))}
                        className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] hover:border-[#E10600] flex items-center justify-center text-[#D4D4D8] hover:text-[#FF3B1F] shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 4: Weekly Daily Diets (Admin & Coach) */}
            {effectiveTab === 'diets' && (
              <form
                onSubmit={handleSaveWeeklyDiet}
                className="bg-[#101012] border border-[#27272C] rounded-xl p-5 sm:p-7 space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold uppercase text-white">
                    {c.dietEditorTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setDietDays(createSampleDietDays())}
                    className="px-4 py-2 bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] rounded-md text-xs font-semibold uppercase tracking-wider text-white cursor-pointer"
                  >
                    Cargar Plantilla Ejemplo
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <div className="lg:col-span-2">
                    <label htmlFor="diet-client" className="block text-xs text-[#D4D4D8] mb-1">
                      Cliente
                    </label>
                    <select
                      id="diet-client"
                      value={effectiveDietTargetUid}
                      onChange={(e) => setDietClientUid(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    >
                      {users.map((u) => (
                        <option key={u.uid} value={u.uid}>
                          {u.displayName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="diet-week" className="block text-xs text-[#D4D4D8] mb-1">
                      Semana
                    </label>
                    <input
                      id="diet-week"
                      type="text"
                      value={dietWeekLabel}
                      onChange={(e) => setDietWeekLabel(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="diet-kcal" className="block text-xs text-[#D4D4D8] mb-1">
                      Kcal
                    </label>
                    <input
                      id="diet-kcal"
                      type="number"
                      value={dietCals}
                      onChange={(e) => setDietCals(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="diet-p" className="block text-xs text-[#D4D4D8] mb-1">
                      Prot (g)
                    </label>
                    <input
                      id="diet-p"
                      type="number"
                      value={dietProtein}
                      onChange={(e) => setDietProtein(e.target.value)}
                      className="w-full px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="diet-c" className="block text-xs text-[#D4D4D8] mb-1">
                        Carb (g)
                      </label>
                      <input
                        id="diet-c"
                        type="number"
                        value={dietCarbs}
                        onChange={(e) => setDietCarbs(e.target.value)}
                        className="w-full px-2.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="diet-f" className="block text-xs text-[#D4D4D8] mb-1">
                        Grasa (g)
                      </label>
                      <input
                        id="diet-f"
                        type="number"
                        value={dietFats}
                        onChange={(e) => setDietFats(e.target.value)}
                        className="w-full px-2.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                {/* Day selector */}
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                  {WEEKDAY_KEYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setDietDayKey(day)}
                      className={`py-2.5 px-2 rounded-md text-xs font-semibold uppercase tracking-wider border cursor-pointer ${
                        dietDayKey === day
                          ? 'bg-[#E10600] border-[#E10600] text-white'
                          : 'bg-[#16161A] border-[#27272C] text-[#D4D4D8] hover:text-white'
                      }`}
                    >
                      {pCopy.weekdays[day].slice(0, 3)}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(
                    [
                      ['breakfast', pCopy.portal.meals.breakfast],
                      ['lunch', pCopy.portal.meals.lunch],
                      ['snack', pCopy.portal.meals.snack],
                      ['dinner', pCopy.portal.meals.dinner],
                    ] as const
                  ).map(([mealKey, label]) => (
                    <div key={mealKey}>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#FF3B1F] mb-1.5">
                        {pCopy.weekdays[dietDayKey]} · {label}
                      </label>
                      <textarea
                        rows={2}
                        value={dietDays[dietDayKey]?.[mealKey] || ''}
                        onChange={(e) =>
                          setDietDays((prev) => ({
                            ...prev,
                            [dietDayKey]: {
                              ...prev[dietDayKey],
                              [mealKey]: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                      />
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D8] mb-1.5">
                    {pCopy.portal.meals.notes}
                  </label>
                  <input
                    type="text"
                    value={dietDays[dietDayKey]?.notes || ''}
                    onChange={(e) =>
                      setDietDays((prev) => ({
                        ...prev,
                        [dietDayKey]: {
                          ...prev[dietDayKey],
                          notes: e.target.value,
                        },
                      }))
                    }
                    className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!effectiveDietTargetUid}
                  className="px-6 py-3 min-h-[46px] bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-50 text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                >
                  {common.save}
                </button>
              </form>
            )}

            {/* Tab 5: Store Catalog & Orders (Admin Only) */}
            {isAdmin && effectiveTab === 'store' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleAddProduct}
                    className="lg:col-span-5 bg-[#101012] border border-[#27272C] rounded-xl p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-xl font-bold uppercase text-white">
                        {c.addProductTitle}
                      </h2>
                      <button
                        type="button"
                        onClick={() => void handleSeedStoreCatalog()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#16161A] hover:bg-[#E10600] border border-[#27272C] rounded-md text-xs font-semibold text-white cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{c.seedCatalogBtn}</span>
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Nombre del producto"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        aria-label="Categoría"
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value as StoreCategory)}
                        className="px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                      >
                        <option value="supplements">Suplementos</option>
                        <option value="gear">Equipamiento</option>
                        <option value="apparel">Indumentaria</option>
                      </select>
                      <select
                        aria-label="Imagen"
                        value={prodImageKey}
                        onChange={(e) => setProdImageKey(e.target.value as StoreImageKey)}
                        className="px-3 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                      >
                        <option value="whey">Proteína Whey</option>
                        <option value="belt">Cinturón Powerlifting</option>
                        <option value="hoodie">Hoodie Danko</option>
                        <option value="shaker">Pre-Workout + Shaker</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        step="0.5"
                        min={1}
                        placeholder="Precio USD"
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                      />
                      <input
                        type="number"
                        min={0}
                        placeholder="Stock"
                        value={prodStock}
                        onChange={(e) => setProdStock(e.target.value)}
                        className="px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                      />
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Descripción corta"
                      value={prodDesc}
                      onChange={(e) => setProdDesc(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />

                    <button
                      type="submit"
                      className="w-full py-3 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                    >
                      {c.addProductTitle}
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-6">
                    <div className="space-y-3">
                      <h2 className="font-display text-2xl font-bold uppercase text-white">
                        Catálogo ({products.length})
                      </h2>
                      {products.map((prod) => {
                        const isEditing = editingProductId === prod.id;
                        return (
                          <div
                            key={prod.id}
                            className="bg-[#101012] border border-[#27272C] rounded-xl p-4 space-y-4"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="min-w-0">
                                <p className="font-display text-lg font-bold uppercase text-white truncate">
                                  {prod.name}
                                </p>
                                <p className="text-xs text-[#D4D4D8] tabular-nums">
                                  {formatCurrencyUsd(prod.priceUsd)} · Stock: {prod.stock} ·{' '}
                                  {prod.active ? common.active : common.inactive}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    isEditing
                                      ? setEditingProductId(null)
                                      : handleStartEditProduct(prod)
                                  }
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] bg-[#16161A] hover:border-[#E10600] border border-[#27272C] rounded-md text-xs font-semibold text-white cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5 text-[#FF3B1F]" aria-hidden="true" />
                                  <span>{isEditing ? common.cancel : c.editProductBtn}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    void updateDoc(doc(db, 'products', prod.id), {
                                      active: !prod.active,
                                      updatedAt: serverTimestamp(),
                                    })
                                  }
                                  className="px-3 py-1.5 min-h-[36px] bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white cursor-pointer"
                                >
                                  {prod.active ? 'Pausar' : 'Activar'}
                                </button>
                                <button
                                  type="button"
                                  aria-label={`${common.delete} ${prod.name}`}
                                  onClick={() => void deleteDoc(doc(db, 'products', prod.id))}
                                  className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] hover:border-[#E10600] flex items-center justify-center text-[#D4D4D8] hover:text-[#FF3B1F] cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {isEditing && (
                              <form
                                onSubmit={handleSaveProductEdit}
                                className="pt-4 border-t border-[#27272C] space-y-3"
                              >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[11px] uppercase tracking-wider text-[#D4D4D8]/80 mb-1">
                                      Nombre
                                    </label>
                                    <input
                                      type="text"
                                      required
                                      maxLength={100}
                                      value={editProdName}
                                      onChange={(e) => setEditProdName(e.target.value)}
                                      className="w-full px-3 py-2 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                                    />
                                  </div>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <label className="block text-[11px] uppercase tracking-wider text-[#D4D4D8]/80 mb-1">
                                        Categoría
                                      </label>
                                      <select
                                        aria-label="Editar categoría"
                                        value={editProdCategory}
                                        onChange={(e) =>
                                          setEditProdCategory(e.target.value as StoreCategory)
                                        }
                                        className="w-full px-2.5 py-2 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                                      >
                                        <option value="supplements">Suplementos</option>
                                        <option value="gear">Equipamiento</option>
                                        <option value="apparel">Indumentaria</option>
                                      </select>
                                    </div>
                                    <div>
                                      <label className="block text-[11px] uppercase tracking-wider text-[#D4D4D8]/80 mb-1">
                                        Imagen
                                      </label>
                                      <select
                                        aria-label="Editar imagen"
                                        value={editProdImageKey}
                                        onChange={(e) =>
                                          setEditProdImageKey(e.target.value as StoreImageKey)
                                        }
                                        className="w-full px-2.5 py-2 bg-[#16161A] border border-[#27272C] rounded-md text-xs text-white"
                                      >
                                        <option value="whey">Whey</option>
                                        <option value="belt">Cinturón</option>
                                        <option value="hoodie">Hoodie</option>
                                        <option value="shaker">Shaker</option>
                                      </select>
                                    </div>
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                  <div>
                                    <label className="block text-[11px] uppercase tracking-wider text-[#D4D4D8]/80 mb-1">
                                      Precio USD
                                    </label>
                                    <input
                                      type="number"
                                      step="0.01"
                                      min={0.5}
                                      max={10000}
                                      required
                                      value={editProdPrice}
                                      onChange={(e) => setEditProdPrice(e.target.value)}
                                      className="w-full px-3 py-2 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                                    />
                                  </div>
                                  <div>
                                    <label className="block text-[11px] uppercase tracking-wider text-[#D4D4D8]/80 mb-1">
                                      Stock
                                    </label>
                                    <input
                                      type="number"
                                      min={0}
                                      max={10000}
                                      required
                                      value={editProdStock}
                                      onChange={(e) => setEditProdStock(e.target.value)}
                                      className="w-full px-3 py-2 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white tabular-nums"
                                    />
                                  </div>
                                </div>

                                <div>
                                  <label className="block text-[11px] uppercase tracking-wider text-[#D4D4D8]/80 mb-1">
                                    Descripción
                                  </label>
                                  <textarea
                                    rows={2}
                                    required
                                    maxLength={400}
                                    value={editProdDesc}
                                    onChange={(e) => setEditProdDesc(e.target.value)}
                                    className="w-full px-3 py-2 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white focus:outline-none focus:border-[#E10600]"
                                  />
                                </div>

                                {editProdError && (
                                  <p role="alert" className="text-xs text-[#FF3B1F]">
                                    {editProdError}
                                  </p>
                                )}

                                <div className="flex flex-wrap items-center gap-2">
                                  <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{c.saveProductBtn}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingProductId(null);
                                      setEditProdError(null);
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] bg-[#16161A] border border-[#27272C] text-xs font-semibold uppercase tracking-wider text-[#D4D4D8] hover:text-white rounded-md cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{common.cancel}</span>
                                  </button>
                                </div>
                              </form>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-3">
                      <h2 className="font-display text-2xl font-bold uppercase text-white">
                        {c.ordersTitle} ({orders.length})
                      </h2>
                      {orders.map((ord) => {
                        const dispatchSummary = getOrderDispatchSummary(ord.items);
                        return (
                          <div
                            key={ord.id}
                            className="bg-[#101012] border border-[#27272C] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold text-sm text-white truncate">
                                  {ord.userName} ({ord.userEmail})
                                </p>
                                <span
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider tabular-nums ${
                                    dispatchSummary.allDispatched
                                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                      : 'bg-[#16161A] text-[#D4D4D8] border border-[#27272C]'
                                  }`}
                                >
                                  {dispatchSummary.dispatchedLines}/{dispatchSummary.totalLines}{' '}
                                  {c.dispatchedBadge}
                                </span>
                              </div>
                              <p className="text-xs text-[#D4D4D8] tabular-nums">
                                {ord.items.map((i) => `${i.qty}x ${i.name}`).join(', ')} —{' '}
                                <strong className="text-white">
                                  {formatCurrencyUsd(ord.totalUsd)}
                                </strong>
                              </p>
                            </div>
                            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                              <select
                                aria-label={`Estado pedido ${ord.id}`}
                                value={ord.status}
                                onChange={(e) =>
                                  void handleOrderStatusChange(
                                    ord.id,
                                    e.target.value as OrderStatus
                                  )
                                }
                                className="bg-[#16161A] border border-[#27272C] rounded-md px-3 py-2 min-h-[38px] text-xs text-white"
                              >
                                <option value="paid">{pCopy.orderStatuses.paid}</option>
                                <option value="preparing">{pCopy.orderStatuses.preparing}</option>
                                <option value="ready">{pCopy.orderStatuses.ready}</option>
                                <option value="delivered">{pCopy.orderStatuses.delivered}</option>
                              </select>
                              <Link
                                href={`/admin/pedidos/${ord.id}`}
                                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[38px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md whitespace-nowrap"
                              >
                                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{c.viewDetailBtn}</span>
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 6: Gmail Outbox & Manual Dispatch (Admin Only) */}
            {isAdmin && effectiveTab === 'gmail' && (
              <div className="space-y-6">
                <div className="bg-[#101012] border border-[#27272C] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="flex-1 max-w-md">
                    <label
                      htmlFor="admin-recipient-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D8] mb-1.5"
                    >
                      Correo receptor del Administrador (Solicitudes, Pedidos, Registros, Pagos)
                    </label>
                    <input
                      id="admin-recipient-email"
                      type="email"
                      value={adminRecipient}
                      onChange={(e) => setAdminRecipient(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void connectGmail()}
                    className="px-5 py-2.5 min-h-[44px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer shrink-0"
                  >
                    {gmailConnected ? 'Reconectar Cuenta Gmail' : 'Conectar Google Gmail'}
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 space-y-3">
                    <h2 className="font-display text-2xl font-bold uppercase text-white">
                      Cola de Notificaciones ({outbox.length})
                    </h2>
                    {outbox.length === 0 ? (
                      <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                        No hay notificaciones en cola todavía.
                      </div>
                    ) : (
                      outbox.map((item) => (
                        <div
                          key={item.id}
                          className="bg-[#101012] border border-[#27272C] rounded-xl p-4 sm:p-5 space-y-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F]">
                              {item.eventType}
                            </span>
                            <span className="text-xs font-medium text-[#D4D4D8]">
                              {item.status === 'sent' ? 'Enviado por Gmail' : 'Pendiente de envío'}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold uppercase text-white">
                            {item.subject}
                          </h3>
                          <pre className="text-xs text-[#D4D4D8] whitespace-pre-wrap font-sans leading-relaxed bg-[#16161A] border border-[#27272C] rounded-lg p-3">
                            {item.bodyText}
                          </pre>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <span className="text-xs text-[#D4D4D8]/70">
                              Para: {adminRecipient || item.recipientEmail}
                            </span>
                            {item.status !== 'sent' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEmailModalError(null);
                                  setEmailDraft({
                                    outboxId: item.id,
                                    to: adminRecipient || item.recipientEmail,
                                    subject: item.subject,
                                    bodyText: item.bodyText,
                                  });
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Enviar por Gmail</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="lg:col-span-5 bg-[#101012] border border-[#27272C] rounded-xl p-6 space-y-4">
                    <h2 className="font-display text-xl font-bold uppercase text-white">
                      Enviar Correo Manual
                    </h2>
                    <input
                      type="email"
                      placeholder="Destinatario (ej. cliente@correo.com)"
                      value={manualTo}
                      onChange={(e) => setManualTo(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="Asunto"
                      value={manualSubject}
                      onChange={(e) => setManualSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />
                    <textarea
                      rows={5}
                      placeholder="Mensaje para el cliente o equipo..."
                      value={manualBody}
                      onChange={(e) => setManualBody(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#16161A] border border-[#27272C] rounded-md text-sm text-white"
                    />
                    {(!manualTo.trim() || !manualSubject.trim() || !manualBody.trim()) && (
                      <p className="text-xs text-[#D4D4D8]/65 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Completa destinatario, asunto y mensaje para revisar antes de enviar.</span>
                      </p>
                    )}
                    <button
                      type="button"
                      disabled={!manualTo.trim() || !manualSubject.trim() || !manualBody.trim()}
                      onClick={() => {
                        setEmailModalError(null);
                        setEmailDraft({
                          to: manualTo.trim(),
                          subject: manualSubject.trim(),
                          bodyText: manualBody.trim(),
                        });
                      }}
                      className="w-full py-3 bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-45 text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Revisar y Enviar</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <ConfirmEmailModal
        open={Boolean(emailDraft)}
        recipientEmail={emailDraft?.to || ''}
        subject={emailDraft?.subject || ''}
        bodyText={emailDraft?.bodyText || ''}
        sending={emailSending}
        gmailConnected={gmailConnected}
        errorMsg={emailModalError}
        onConnectGmail={async () => {
          setEmailModalError(null);
          try {
            await connectGmail();
          } catch (err) {
            setEmailModalError(err instanceof Error ? err.message : 'Error al conectar Gmail');
          }
        }}
        onConfirm={handleConfirmEmailSend}
        onClose={() => {
          setEmailDraft(null);
          setEmailModalError(null);
        }}
      />
    </div>
  );
}
