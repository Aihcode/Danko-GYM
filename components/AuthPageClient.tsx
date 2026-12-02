'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Globe,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { PLATFORM_COPY } from '@/lib/platform-i18n';
import { usePersistentLanguage } from '@/lib/use-language';
import { useFirebase } from './FirebaseProvider';
import PlatformNav from './PlatformNav';

export default function AuthPageClient() {
  const router = useRouter();
  const [language, setLanguage] = usePersistentLanguage();
  const c = PLATFORM_COPY[language].auth;
  const common = PLATFORM_COPY[language].common;

  const {
    user,
    isAdmin,
    isCoach,
    isStaff,
    authReady,
    signInWithGoogle,
    signInWithFacebook,
    signInWithGithub,
    signInWithEmail,
    registerWithEmail,
    resendVerificationEmail,
    refreshCurrentUser,
  } = useFirebase();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (authReady && user?.emailVerified) {
      router.replace(isStaff ? '/admin' : '/portal');
    }
  }, [authReady, user, isStaff, router]);

  const formatAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('operation-not-allowed') || raw.includes('auth/unauthorized-domain')) {
      return c.providerDisabledNote;
    }
    if (raw.includes('popup-closed-by-user')) {
      return language === 'es'
        ? 'Se cerró la ventana de inicio de sesión antes de completar.'
        : 'Sign-in window was closed before completing.';
    }
    if (raw.includes('invalid-credential') || raw.includes('wrong-password')) {
      return language === 'es'
        ? 'Correo o contraseña incorrectos.'
        : 'Invalid email or password.';
    }
    if (raw.includes('email-already-in-use')) {
      return language === 'es'
        ? 'Este correo ya está registrado. Inicia sesión en la pestaña correspondiente.'
        : 'This email is already registered. Please sign in.';
    }
    if (raw.includes('weak-password')) {
      return language === 'es'
        ? 'La contraseña debe tener al menos 6 caracteres.'
        : 'Password must be at least 6 characters.';
    }
    return raw;
  };

  const handleSocial = async (fn: () => Promise<void>) => {
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      await fn();
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg(
        language === 'es'
          ? 'Ingresa tu correo electrónico y contraseña.'
          : 'Please enter your email and password.'
      );
      return;
    }

    if (mode === 'register' && displayName.trim().length < 2) {
      setErrorMsg(
        language === 'es'
          ? 'Ingresa tu nombre completo (mínimo 2 caracteres).'
          : 'Please enter your full name (at least 2 characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
      } else {
        await registerWithEmail({
          displayName,
          email,
          password,
          phone,
          goal,
        });
      }
    } catch (err) {
      setErrorMsg(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col">
      <PlatformNav activeRoute="auth" language={language} onLanguageChange={setLanguage} />

      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="max-w-lg w-full">
          {!authReady ? (
            <div className="bg-[#101012] border border-[#27272C] rounded-xl p-8 text-center text-sm text-[#D4D4D8]">
              {common.loading}
            </div>
          ) : user && user.emailVerified ? (
            <div className="bg-[#101012] border border-[#27272C] rounded-xl p-7 text-center space-y-5">
              <CheckCircle2 className="w-10 h-10 text-[#FF3B1F] mx-auto" aria-hidden="true" />
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold uppercase text-white">
                  {user.displayName || user.email}
                </h1>
                <p className="text-sm text-[#D4D4D8]">{user.email}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/portal"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md"
                >
                  <span>{common.portal}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                {isStaff && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#16161A] border border-[#27272C] hover:border-[#E10600] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                    <span>{isCoach && !isAdmin ? common.coachNav : common.admin}</span>
                  </Link>
                )}
              </div>
            </div>
          ) : user && !user.emailVerified ? (
            <div className="bg-[#101012] border border-[#E10600]/40 rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3">
                <Mail className="w-6 h-6 text-[#FF3B1F] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h1 className="font-display text-2xl font-bold uppercase text-white">
                    {c.verifyTitle}
                  </h1>
                  <p className="mt-2 text-sm text-[#D4D4D8] leading-relaxed">{c.verifyBody}</p>
                  <p className="mt-2 text-xs text-white font-medium break-all">{user.email}</p>
                </div>
              </div>

              {infoMsg && (
                <p role="status" className="text-xs text-[#FF3B1F]">
                  {infoMsg}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    await resendVerificationEmail();
                    setInfoMsg(c.verifySentNotice);
                  }}
                  className="flex-1 py-3 px-4 min-h-[44px] bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] text-xs font-semibold uppercase tracking-wider text-white rounded-md cursor-pointer"
                >
                  {c.verifyResend}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const verified = await refreshCurrentUser();
                    if (!verified) {
                      setInfoMsg(
                        language === 'es'
                          ? 'Aún no detectamos la verificación. Revisa tu bandeja de entrada o spam.'
                          : 'Verification not detected yet. Check your inbox or spam folder.'
                      );
                    }
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 min-h-[44px] bg-[#E10600] hover:bg-[#FF3B1F] text-white font-display text-sm font-semibold uppercase tracking-wider rounded-md cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>{c.verifyRefresh}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-[#101012] border border-[#27272C] rounded-xl p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#FF3B1F]">
                  {c.kicker}
                </p>
                <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
                  {mode === 'login' ? c.loginTitle : c.registerTitle}
                </h1>
                <p className="mt-2 text-sm text-[#D4D4D8] leading-relaxed">{c.subtitle}</p>
              </div>

              {/* Mode Switch */}
              <div
                role="tablist"
                aria-label="Auth mode"
                className="grid grid-cols-2 bg-[#16161A] p-1 rounded-lg border border-[#27272C]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  onClick={() => {
                    setMode('login');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#E10600] text-white'
                      : 'text-[#D4D4D8] hover:text-white'
                  }`}
                >
                  {c.tabLogin}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                  }}
                  className={`py-2.5 text-xs font-semibold uppercase tracking-wider rounded-md transition-colors cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#E10600] text-white'
                      : 'text-[#D4D4D8] hover:text-white'
                  }`}
                >
                  {c.tabRegister}
                </button>
              </div>

              {/* Social Logins */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSocial(signInWithGoogle)}
                  className="w-full py-3 px-4 min-h-[46px] bg-white hover:bg-[#F4F4F5] text-[#050505] font-semibold text-sm rounded-md flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full bg-[#050505] text-white text-xs font-bold flex items-center justify-center"
                  >
                    G
                  </span>
                  <span>{c.googleBtn}</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSocial(signInWithFacebook)}
                    className="py-2.5 px-3 min-h-[44px] bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] hover:border-[#E10600]/60 text-white text-xs font-semibold rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Globe className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                    <span>{c.facebookBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSocial(signInWithGithub)}
                    className="py-2.5 px-3 min-h-[44px] bg-[#16161A] hover:bg-[#1E1E24] border border-[#27272C] hover:border-[#E10600]/60 text-white text-xs font-semibold rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <UserPlus className="w-4 h-4 text-[#FF3B1F]" aria-hidden="true" />
                    <span>{c.githubBtn}</span>
                  </button>
                </div>
              </div>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#27272C]" />
                <span className="shrink mx-3 text-xs uppercase tracking-wider text-[#D4D4D8]/60">
                  {c.socialDivider}
                </span>
                <div className="flex-grow border-t border-[#27272C]" />
              </div>

              {/* Email & Password Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {mode === 'register' && (
                  <>
                    <div>
                      <label htmlFor="auth-name" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                        {c.nameLabel}
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label htmlFor="auth-phone" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                          {c.phoneLabel}
                        </label>
                        <input
                          id="auth-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-sm text-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="auth-goal" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                          {c.goalLabel}
                        </label>
                        <input
                          id="auth-goal"
                          type="text"
                          value={goal}
                          onChange={(e) => setGoal(e.target.value)}
                          placeholder="Hipertrofia / Fuerza / Déficit"
                          className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-sm text-white placeholder:text-[#D4D4D8]/35 focus:outline-none"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                    {c.emailLabel}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-sm text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="auth-password" className="block text-xs font-medium text-[#D4D4D8] mb-1.5">
                    {c.passwordLabel}
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 min-h-[44px] bg-[#16161A] border border-[#27272C] focus:border-[#E10600] rounded-md text-sm text-white focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 text-xs text-[#FF3B1F] bg-[#E10600]/10 border border-[#E10600]/30 rounded-md p-3"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 min-h-[48px] bg-[#E10600] hover:bg-[#FF3B1F] disabled:opacity-60 text-white font-display text-base font-semibold uppercase tracking-wider rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>{mode === 'login' ? c.submitLogin : c.submitRegister}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
