'use client';

import { useEffect, useMemo, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import beltImg from '@/src/assets/images/store_lifting_belt_1796214526021.jpg';
import hoodieImg from '@/src/assets/images/store_training_hoodie_1796214525257.jpg';
import shakerImg from '@/src/assets/images/store_preworkout_shaker_1796214525238.jpg';
import wheyImg from '@/src/assets/images/store_whey_protein_1796214525051.jpg';
import { OperationType, db, handleFirestoreError } from '@/lib/firebase';
import { enqueueEmailNotification } from '@/lib/gmail';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import type {
  CartEntry,
  StoreCategory,
  StoreImageKey,
  StoreOrder,
  StoreProduct,
} from '@/lib/platform-types';
import {
  DEFAULT_STORE_CATALOG,
  calculateCartTotal,
  cartEntriesToOrderItems,
  formatCurrencyUsd,
  sanitizeString,
} from '@/lib/platform-utils';
import { usePersistentLanguage } from '@/lib/use-language';
import { useFirebase } from './FirebaseProvider';
import GooglePayModal, { type GooglePaySuccessResult } from './GooglePayModal';
import PlatformNav from './PlatformNav';

const PRODUCT_IMAGE_MAP: Record<StoreImageKey, StaticImageData> = {
  whey: wheyImg,
  belt: beltImg,
  hoodie: hoodieImg,
  shaker: shakerImg,
};

export default function StoreClient() {
  const [language, setLanguage] = usePersistentLanguage();
  const c = PLATFORM_COPY[language].store;
  const common = PLATFORM_COPY[language].common;
  const pCopy = PLATFORM_COPY[language];

  const { user, profile, isAdmin, authReady } = useFirebase();

  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | StoreCategory>('all');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderBanner, setOrderBanner] = useState(false);

  const isVerifiedMember = Boolean(user?.emailVerified);

  useEffect(() => {
    if (!authReady || !user || !isVerifiedMember) {
      return;
    }

    const unsubProducts = onSnapshot(
      query(collection(db, 'products'), where('active', '==', true)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StoreProduct, 'id'>),
        }));
        setProducts(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'products')
    );

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StoreOrder, 'id'>),
        }));
        setOrders(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
    );

    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, [authReady, user, isVerifiedMember]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const cartTotal = useMemo(() => calculateCartTotal(cart), [cart]);

  const handleAddToCart = (product: StoreProduct) => {
    if (product.stock <= 0) return;
    setOrderBanner(false);
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, qty: Math.min(product.stock, item.qty + 1) }
            : item
        );
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.product.id === productId ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const handleSeedCatalog = async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const item of DEFAULT_STORE_CATALOG) {
        batch.set(doc(db, 'products', item.id), {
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
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const handleStoreGooglePaySuccess = async (result: GooglePaySuccessResult) => {
    if (!user || cart.length === 0) return;

    const totalUsd = calculateCartTotal(cart);
    const items = cartEntriesToOrderItems(cart);
    if (items.length === 0 || totalUsd <= 0) return;

    const paymentId = `pay_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const orderId = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const userEmail = sanitizeString(user.email || profile?.email || 'member@dankogym.com', 160);
    const userName = sanitizeString(
      profile?.displayName || user.displayName || userEmail.split('@')[0],
      100
    );
    const safeUserName = userName.length >= 2 ? userName : 'Atleta Danko';

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'payments', paymentId), {
        userId: user.uid,
        userEmail,
        userName: safeUserName,
        type: 'store',
        planId: profile?.planId || 'none',
        amountUsd: totalUsd,
        currency: 'USD',
        provider: 'google_pay',
        transactionRef: result.transactionRef,
        cardNetwork: result.cardNetwork,
        cardLast4: result.cardLast4,
        status: 'succeeded',
        createdAt: serverTimestamp(),
      });

      batch.set(doc(db, 'orders', orderId), {
        userId: user.uid,
        userEmail,
        userName: safeUserName,
        items,
        totalUsd,
        paymentMethod: 'google_pay',
        paymentId,
        cardLast4: result.cardLast4,
        status: 'paid',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      setCart([]);
      setOrderBanner(true);

      const summaryLines = items.map(
        (i) => `- ${i.qty}x ${i.name} (${formatCurrencyUsd(i.priceUsd)})`
      );
      void enqueueEmailNotification({
        eventType: 'store_order',
        senderName: safeUserName,
        subject: `[DANKO GYM] Nuevo pedido tienda (${formatCurrencyUsd(totalUsd)}) - ${safeUserName}`,
        bodyText: [
          'Nuevo pedido pagado en la Tienda Exclusiva de Miembros:',
          `Cliente: ${safeUserName} (${userEmail})`,
          `Pedido ID: ${orderId}`,
          `Referencia Google Pay: ${result.transactionRef}`,
          `Total: ${formatCurrencyUsd(totalUsd)}`,
          'Artículos:',
          ...summaryLines,
        ].join('\n'),
      }).catch(() => {});
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <PlatformNav activeRoute="store" language={language} onLanguageChange={setLanguage} />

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
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF3B1F]">
                {c.kicker}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                {c.lockedTitle}
              </h1>
              <p className="text-sm text-[#D4D4D8] leading-relaxed">{c.lockedDesc}</p>
            </div>
            <Link
              href="/acceso"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[46px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md"
            >
              {c.lockedCta}
            </Link>
          </div>
        ) : (
          <div className="space-y-10">
            {/* Store Hero Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#27272C] pb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF3B1F]">
                  {c.kicker}
                </p>
                <h1 className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold uppercase tracking-tight text-white">
                  {c.title}
                </h1>
                <p className="mt-2 text-sm text-[#D4D4D8] max-w-2xl">{c.subtitle}</p>
              </div>

              {isAdmin && products.length === 0 && (
                <button
                  type="button"
                  onClick={() => void handleSeedCatalog()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>{pCopy.admin.seedCatalogBtn}</span>
                </button>
              )}
            </div>

            {orderBanner && (
              <div
                role="status"
                className="bg-[#101012] border border-[#E10600] rounded-xl p-4 flex items-center gap-3 text-sm text-white"
              >
                <CheckCircle2 className="w-5 h-5 text-[#FF3B1F] shrink-0" aria-hidden="true" />
                <span>{c.orderSuccess}</span>
              </div>
            )}

            {/* Category Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {(['all', 'supplements', 'gear', 'apparel'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 min-h-[40px] rounded-md text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 border cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? 'bg-[#E10600] border-[#E10600] text-white'
                      : 'bg-[#101012] border-[#27272C] text-[#D4D4D8] hover:text-white'
                  }`}
                >
                  {cat === 'all' ? c.allCategories : c.categories[cat]}
                </button>
              ))}
            </div>

            {/* Catalog + Cart Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                {filteredProducts.length === 0 ? (
                  <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
                    {language === 'es'
                      ? 'No hay artículos disponibles en esta categoría todavía.'
                      : 'No products available in this category yet.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {filteredProducts.map((product) => {
                      const imgSrc = PRODUCT_IMAGE_MAP[product.imageKey] || wheyImg;
                      return (
                        <article
                          key={product.id}
                          className="bg-[#101012] border border-[#27272C] hover:border-[#E10600]/60 rounded-xl overflow-hidden flex flex-col transition-colors"
                        >
                          <div className="relative h-52 bg-[#16161A]">
                            <Image
                              src={imgSrc}
                              alt={product.name}
                              fill
                              sizes="(max-width: 640px) 100vw, 400px"
                              referrerPolicy="no-referrer"
                              className="object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#101012] via-transparent to-transparent" />
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-semibold uppercase tracking-wider text-[#FF3B1F]">
                                  {c.categories[product.category]}
                                </span>
                                <span className="text-[#D4D4D8]/70 tabular-nums">
                                  {product.stock > 0
                                    ? `${c.inStock} (${product.stock})`
                                    : c.outOfStock}
                                </span>
                              </div>
                              <h2 className="font-display text-xl font-bold uppercase text-white">
                                {product.name}
                              </h2>
                              <p className="text-xs text-[#D4D4D8] leading-relaxed">
                                {product.description}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-[#27272C] flex items-center justify-between gap-3">
                              <span className="font-display text-2xl font-bold text-white tabular-nums">
                                {formatCurrencyUsd(product.priceUsd)}
                              </span>
                              <button
                                type="button"
                                disabled={product.stock <= 0}
                                onClick={() => handleAddToCart(product)}
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-40 text-white font-display text-xs font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{c.addToCart}</span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Cart Panel */}
              <aside className="lg:col-span-4 bg-[#101012] border border-[#27272C] rounded-xl p-5 sm:p-6 space-y-5 lg:sticky lg:top-24">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-bold uppercase text-white">
                    {c.cartTitle}
                  </h2>
                  <span className="text-xs font-semibold text-[#FF3B1F] tabular-nums">
                    {cart.reduce((s, e) => s + e.qty, 0)} items
                  </span>
                </div>

                {cart.length === 0 ? (
                  <p className="text-sm text-[#D4D4D8]/75 py-4">{c.cartEmpty}</p>
                ) : (
                  <div className="space-y-4">
                    <div className="divide-y divide-[#27272C]">
                      {cart.map((entry) => (
                        <div key={entry.product.id} className="py-3 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-medium text-white">{entry.product.name}</p>
                            <button
                              type="button"
                              aria-label={`${common.delete} ${entry.product.name}`}
                              onClick={() => handleUpdateQty(entry.product.id, -entry.qty)}
                              className="text-[#D4D4D8]/60 hover:text-[#FF3B1F] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-[#27272C] rounded-md bg-[#16161A]">
                              <button
                                type="button"
                                aria-label="Menos"
                                onClick={() => handleUpdateQty(entry.product.id, -1)}
                                className="w-8 h-8 flex items-center justify-center text-[#D4D4D8] hover:text-white cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-semibold tabular-nums">
                                {entry.qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Más"
                                onClick={() => handleUpdateQty(entry.product.id, 1)}
                                className="w-8 h-8 flex items-center justify-center text-[#D4D4D8] hover:text-white cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-semibold text-white tabular-nums">
                              {formatCurrencyUsd(entry.product.priceUsd * entry.qty)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#27272C] pt-4 flex items-center justify-between">
                      <span className="text-sm uppercase tracking-wider text-[#D4D4D8]">
                        {c.total}
                      </span>
                      <span className="font-display text-3xl font-bold text-white tabular-nums">
                        {formatCurrencyUsd(cartTotal)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="w-full py-3.5 px-4 min-h-[48px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" aria-hidden="true" />
                      <span>{c.checkoutGPay}</span>
                    </button>
                  </div>
                )}
              </aside>
            </div>

            {/* Member Orders History */}
            <section className="space-y-4 pt-4 border-t border-[#27272C]">
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                {c.myOrdersTitle}
              </h2>
              {orders.length === 0 ? (
                <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 text-sm text-[#D4D4D8]">
                  {c.myOrdersEmpty}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-[#101012] border border-[#27272C] rounded-xl p-5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-[#D4D4D8]/75">{order.id}</span>
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#FF3B1F]">
                          {pCopy.orderStatuses[order.status]}
                        </span>
                      </div>
                      <ul className="text-xs text-[#D4D4D8] space-y-1">
                        {order.items.map((item) => (
                          <li key={item.productId}>
                            {item.qty}x {item.name} ({formatCurrencyUsd(item.priceUsd)})
                          </li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-[#27272C] flex items-center justify-between text-sm">
                        <span className="text-xs text-[#D4D4D8]/70">Google Pay •••• {order.cardLast4}</span>
                        <span className="font-display text-xl font-bold text-white tabular-nums">
                          {formatCurrencyUsd(order.totalUsd)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <GooglePayModal
        open={checkoutOpen}
        title={c.cartTitle}
        amountUsd={cartTotal}
        copy={pCopy.gpay}
        onClose={() => setCheckoutOpen(false)}
        onSuccess={handleStoreGooglePaySuccess}
      />
    </div>
  );
}
