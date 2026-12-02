'use client';

import { Mail, Send, X } from 'lucide-react';

interface ConfirmEmailModalProps {
  open: boolean;
  recipientEmail: string;
  subject: string;
  bodyText: string;
  sending: boolean;
  gmailConnected: boolean;
  errorMsg: string | null;
  onConnectGmail: () => Promise<void>;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export default function ConfirmEmailModal({
  open,
  recipientEmail,
  subject,
  bodyText,
  sending,
  gmailConnected,
  errorMsg,
  onConnectGmail,
  onConfirm,
  onClose,
}: ConfirmEmailModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-email-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="max-w-lg w-full bg-[#101012] border border-[#27272C] rounded-xl p-5 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E10600]/15 border border-[#E10600]/40 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-[#FF3B1F]" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#FF3B1F]">
                Google Gmail
              </p>
              <h2
                id="confirm-email-title"
                className="font-display text-xl sm:text-2xl font-bold uppercase text-white"
              >
                Confirmar Envío de Correo
              </h2>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
            className="w-9 h-9 rounded-md bg-[#16161A] border border-[#27272C] flex items-center justify-center text-[#D4D4D8] hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#16161A] border border-[#27272C] rounded-lg p-4 space-y-3 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Destinatario</p>
            <p className="mt-0.5 font-medium text-white break-all">{recipientEmail}</p>
          </div>
          <div className="border-t border-[#27272C] pt-2.5">
            <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Asunto</p>
            <p className="mt-0.5 font-semibold text-white break-words">{subject}</p>
          </div>
          <div className="border-t border-[#27272C] pt-2.5">
            <p className="text-xs uppercase tracking-wider text-[#D4D4D8]/65">Contenido</p>
            <pre className="mt-1 text-xs text-[#D4D4D8] whitespace-pre-wrap font-sans leading-relaxed max-h-44 overflow-y-auto">
              {bodyText}
            </pre>
          </div>
        </div>

        {!gmailConnected && (
          <div className="bg-[#16161A] border border-[#E10600]/40 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-[#D4D4D8]">
              Conecta tu cuenta de Google con permiso de envío de Gmail antes de confirmar.
            </p>
            <button
              type="button"
              onClick={() => void onConnectGmail()}
              className="px-3.5 py-2 bg-[#E10600] hover:bg-[#FF3B1F] text-white text-xs font-semibold uppercase tracking-wider rounded-md whitespace-nowrap cursor-pointer shrink-0"
            >
              Conectar Gmail
            </button>
          </div>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs text-[#FF3B1F] break-words">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
          <button
            type="button"
            disabled={sending}
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] text-sm font-medium text-[#D4D4D8] hover:text-white rounded-md cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={sending || !gmailConnected}
            onClick={() => void onConfirm()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-50 text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{sending ? 'Enviando...' : 'Confirmar y Enviar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
