'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import type { PlatformCopy } from '@/lib/platform-i18n';
import { formatCurrencyUsd } from '@/lib/platform-utils';

export interface GooglePaySuccessResult {
  transactionRef: string;
  cardNetwork: string;
  cardLast4: string;
}

interface GooglePayModalProps {
  open: boolean;
  title: string;
  amountUsd: number;
  copy: PlatformCopy['gpay'];
  onClose: () => void;
  onSuccess: (result: GooglePaySuccessResult) => Promise<void>;
}

interface GooglePaymentsClient {
  isReadyToPay: (req: unknown) => Promise<{ result: boolean }>;
  loadPaymentData: (req: unknown) => Promise<{
    paymentMethodData?: {
      info?: {
        cardNetwork?: string;
        cardDetails?: string;
      };
    };
  }>;
}

declare global {
  interface Window {
    google?: {
      payments?: {
        api?: {
          PaymentsClient: new (opts: { environment: 'TEST' | 'PRODUCTION' }) => GooglePaymentsClient;
        };
      };
    };
  }
}

const TEST_CARDS = [
  { id: 'visa', label: 'Google Wallet Test · Visa •••• 4242', network: 'VISA', last4: '4242' },
  {
    id: 'mc',
    label: 'Google Wallet Test · Mastercard •••• 8888',
    network: 'MASTERCARD',
    last4: '8888',
  },
];

export default function GooglePayModal({
  open,
  title,
  amountUsd,
  copy,
  onClose,
  onSuccess,
}: GooglePayModalProps) {
  const [gpayReady, setGpayReady] = useState(false);
  const [selectedCardId, setSelectedCardId] = useState<'visa' | 'mc'>('visa');
  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [doneRef, setDoneRef] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    const baseRequest = {
      apiVersion: 2,
      apiVersionMinor: 0,
      allowedPaymentMethods: [
        {
          type: 'CARD',
          parameters: {
            allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
            allowedCardNetworks: ['MASTERCARD', 'VISA'],
          },
          tokenizationSpecification: {
            type: 'PAYMENT_GATEWAY',
            parameters: {
              gateway: 'example',
              gatewayMerchantId: 'exampleGatewayMerchantId',
            },
          },
        },
      ],
    };

    const checkReady = async () => {
      try {
        if (!window.google?.payments?.api?.PaymentsClient) {
          await new Promise<void>((resolve, reject) => {
            const existing = document.querySelector<HTMLScriptElement>(
              'script[src="https://pay.google.com/gp/p/js/pay.js"]'
            );
            if (existing) {
              existing.addEventListener('load', () => resolve(), { once: true });
              existing.addEventListener('error', () => reject(new Error('load failed')), {
                once: true,
              });
              return;
            }
            const script = document.createElement('script');
            script.src = 'https://pay.google.com/gp/p/js/pay.js';
            script.async = true;
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('load failed'));
            document.head.appendChild(script);
          });
        }

        const ClientCtor = window.google?.payments?.api?.PaymentsClient;
        if (!ClientCtor) return;
        const client = new ClientCtor({ environment: 'TEST' });
        const res = await client.isReadyToPay(baseRequest);
        if (!cancelled) {
          setGpayReady(Boolean(res.result));
        }
      } catch {
        if (!cancelled) {
          setGpayReady(false);
        }
      }
    };

    void checkReady();
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const handleNativeGooglePay = async () => {
    setErrorMsg(null);
    setProcessing(true);
    try {
      const ClientCtor = window.google?.payments?.api?.PaymentsClient;
      if (!ClientCtor) {
        throw new Error('Google Pay unavailable');
      }
      const client = new ClientCtor({ environment: 'TEST' });
      const paymentDataRequest = {
        apiVersion: 2,
        apiVersionMinor: 0,
        allowedPaymentMethods: [
          {
            type: 'CARD',
            parameters: {
              allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
              allowedCardNetworks: ['MASTERCARD', 'VISA'],
            },
            tokenizationSpecification: {
              type: 'PAYMENT_GATEWAY',
              parameters: {
                gateway: 'example',
                gatewayMerchantId: 'exampleGatewayMerchantId',
              },
            },
          },
        ],
        merchantInfo: {
          merchantId: '12345678901234567890',
          merchantName: 'DANKO GYM - Fitness Center',
        },
        transactionInfo: {
          totalPriceStatus: 'FINAL',
          totalPrice: amountUsd.toFixed(2),
          currencyCode: 'USD',
          countryCode: 'US',
        },
      };

      const data = await client.loadPaymentData(paymentDataRequest);
      const cardNetwork = data.paymentMethodData?.info?.cardNetwork || 'VISA';
      const cardLast4 = (data.paymentMethodData?.info?.cardDetails || '4242').slice(-4);
      const txRef = `GPAY-${Date.now().toString(36).toUpperCase()}`;

      await onSuccess({
        transactionRef: txRef,
        cardNetwork,
        cardLast4,
      });
      setDoneRef(txRef);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Pay error';
      if (!msg.toLowerCase().includes('cancel')) {
        setErrorMsg(msg);
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleTestCardPay = async () => {
    setErrorMsg(null);
    setProcessing(true);
    try {
      const card = TEST_CARDS.find((c) => c.id === selectedCardId) || TEST_CARDS[0];
      const txRef = `GPAY-TEST-${Date.now().toString(36).toUpperCase()}`;
      await onSuccess({
        transactionRef: txRef,
        cardNetwork: card.network,
        cardLast4: card.last4,
      });
      setDoneRef(txRef);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Payment processing failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gpay-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-7 space-y-5 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3B1F]">
              Google Pay
            </p>
            <h2
              id="gpay-modal-title"
              className="mt-1 font-display text-2xl font-bold uppercase text-white"
            >
              {copy.modalTitle}
            </h2>
            <p className="mt-1 text-xs text-[#D4D4D8]">{copy.modalSubtitle}</p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              setDoneRef(null);
              setErrorMsg(null);
              onClose();
            }}
            className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] flex items-center justify-center text-[#D4D4D8] hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="border-y border-[#27272C] py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/70">{title}</p>
            <p className="text-xs text-[#D4D4D8] mt-0.5">{copy.amountLabel}</p>
          </div>
          <span className="font-display text-3xl font-bold text-white tabular-nums">
            {formatCurrencyUsd(amountUsd)}
          </span>
        </div>

        {doneRef ? (
          <div role="status" className="space-y-4 py-2">
            <div className="flex items-center gap-3 text-white">
              <CheckCircle2 className="w-6 h-6 text-[#FF3B1F] shrink-0" aria-hidden="true" />
              <div>
                <p className="font-display text-xl font-bold uppercase">{copy.successTitle}</p>
                <p className="text-xs text-[#D4D4D8] font-mono tabular-nums">{doneRef}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setDoneRef(null);
                onClose();
              }}
              className="w-full py-3 px-4 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
            >
              OK
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {gpayReady && (
              <button
                type="button"
                disabled={processing}
                onClick={handleNativeGooglePay}
                className="w-full py-3.5 px-5 bg-white hover:bg-[#F4F4F5] text-[#050505] font-semibold text-sm rounded-md flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4 text-[#050505]" aria-hidden="true" />
                <span>{processing ? copy.processing : copy.officialPayLabel}</span>
              </button>
            )}

            <div className="bg-[#16161A] border border-[#27272C] rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D4D4D8]">
                <CreditCard className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                <span>{copy.sandboxTitle}</span>
              </div>
              <p className="text-xs text-[#D4D4D8]/80 leading-relaxed">{copy.sandboxDesc}</p>

              <div>
                <label
                  htmlFor="gpay-test-card"
                  className="block text-xs font-medium text-[#D4D4D8] mb-1.5"
                >
                  {copy.cardLabel}
                </label>
                <select
                  id="gpay-test-card"
                  value={selectedCardId}
                  onChange={(e) => setSelectedCardId(e.target.value as 'visa' | 'mc')}
                  className="w-full px-3 py-2.5 bg-[#050505] border border-[#27272C] rounded-md text-xs text-white focus:outline-none focus:border-[#E10600]"
                >
                  {TEST_CARDS.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={processing}
                onClick={handleTestCardPay}
                className="w-full py-3 px-4 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer disabled:opacity-60"
              >
                {processing ? copy.processing : copy.confirmTestPay}
              </button>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-[#FF3B1F]">
                {errorMsg}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
