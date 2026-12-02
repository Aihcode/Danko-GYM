import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { BOOTSTRAP_ADMIN_EMAIL, auth, db } from './firebase';
import type { UserProfile } from './platform-types';
import { sanitizeString } from './platform-utils';

export const GMAIL_SCOPES = ['https://www.googleapis.com/auth/gmail.send'] as const;

export type EmailEventType =
  | 'contact_request'
  | 'member_registration'
  | 'subscription_payment'
  | 'store_order';

export interface EmailNotificationDoc {
  id: string;
  eventType: EmailEventType;
  recipientEmail: string;
  senderName: string;
  subject: string;
  bodyText: string;
  status: 'pending' | 'sent';
  gmailMessageId?: string;
  createdAt?: unknown;
  sentAt?: unknown;
}

// Strictly in-memory OAuth access token cache (never stored in localStorage/sessionStorage)
let cachedGmailAccessToken: string | null = null;

export function getCachedGmailToken(): string | null {
  return cachedGmailAccessToken;
}

export function setCachedGmailToken(token: string | null): void {
  cachedGmailAccessToken = token;
}

export function clearCachedGmailToken(): void {
  cachedGmailAccessToken = null;
}

export async function connectGmailWithPopup(): Promise<string> {
  const provider = new GoogleAuthProvider();
  for (const scope of GMAIL_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({ prompt: 'consent select_account' });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error('No se pudo obtener el token de acceso de Gmail.');
  }
  cachedGmailAccessToken = credential.accessToken;
  return credential.accessToken;
}

export async function sendEmailViaGmailApi(params: {
  accessToken: string;
  to: string;
  subject: string;
  bodyText: string;
}): Promise<{ id: string }> {
  const res = await fetch('/api/gmail/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.accessToken}`,
    },
    body: JSON.stringify({
      to: params.to,
      subject: params.subject,
      bodyText: params.bodyText,
    }),
  });

  const data = (await res.json()) as { id?: string; error?: string };
  if (!res.ok || !data.id) {
    throw new Error(data.error || 'Error al enviar el correo mediante Gmail.');
  }
  return { id: data.id };
}

export async function enqueueEmailNotification(input: {
  eventType: EmailEventType;
  recipientEmail?: string;
  senderName: string;
  subject: string;
  bodyText: string;
}): Promise<string> {
  const notificationId = `mail_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payload = {
    eventType: input.eventType,
    recipientEmail: sanitizeString(input.recipientEmail || BOOTSTRAP_ADMIN_EMAIL, 160),
    senderName: sanitizeString(input.senderName, 100) || 'DANKO GYM',
    subject: sanitizeString(input.subject, 180),
    bodyText: sanitizeString(input.bodyText, 2000),
    status: 'pending' as const,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'email_outbox', notificationId), payload);
  return notificationId;
}

export function buildRegistrationNotification(profile: Pick<UserProfile, 'displayName' | 'email' | 'phone' | 'goal'>) {
  return {
    eventType: 'member_registration' as const,
    senderName: profile.displayName,
    subject: `[DANKO GYM] Nuevo registro de miembro: ${profile.displayName}`,
    bodyText: [
      'Se ha registrado un nuevo miembro en DANKO GYM - Fitness Center.',
      `Nombre: ${profile.displayName}`,
      `Correo: ${profile.email}`,
      `Teléfono: ${profile.phone || 'No especificado'}`,
      `Objetivo: ${profile.goal || 'No especificado'}`,
    ].join('\n'),
  };
}
