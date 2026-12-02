'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type AuthProvider,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  facebookProvider,
  githubProvider,
  googleProvider,
  handleFirestoreError,
  testFirestoreConnection,
} from '@/lib/firebase';
import {
  GMAIL_SCOPES,
  buildRegistrationNotification,
  clearCachedGmailToken,
  connectGmailWithPopup,
  enqueueEmailNotification,
  setCachedGmailToken,
} from '@/lib/gmail';
import type { UserProfile } from '@/lib/platform-types';
import { sanitizeString } from '@/lib/platform-utils';

interface FirebaseContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  isCoach: boolean;
  isStaff: boolean;
  authReady: boolean;
  gmailConnected: boolean;
  gmailToken: string | null;
  connectGmail: () => Promise<string>;
  signInWithGoogle: () => Promise<void>;
  signInWithFacebook: () => Promise<void>;
  signInWithGithub: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (input: {
    displayName: string;
    email: string;
    password: string;
    phone?: string;
    goal?: string;
  }) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshCurrentUser: () => Promise<boolean>;
  logout: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used inside FirebaseProvider');
  }
  return ctx;
}

export default function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);
  const [isCoachDoc, setIsCoachDoc] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [gmailToken, setGmailToken] = useState<string | null>(null);

  const ensureUserProfile = useCallback(
    async (firebaseUser: User, extra?: { displayName?: string; phone?: string; goal?: string }) => {
      if (!firebaseUser.emailVerified) {
        return;
      }

      const userRef = doc(db, 'users', firebaseUser.uid);
      const isBootstrap =
        Boolean(firebaseUser.emailVerified) &&
        firebaseUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

      const resolvedName = sanitizeString(
        extra?.displayName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Atleta Danko',
        100
      );
      const safeName = resolvedName.length >= 2 ? resolvedName : 'Atleta Danko';
      const safeEmail = sanitizeString(firebaseUser.email || 'member@dankogym.com', 160);

      try {
        let matchedRosterPlan: 'none' | 'basic' | 'pro' | 'vip' = 'none';
        let matchedRosterStatus: 'inactive' | 'active' | 'past_due' = 'inactive';
        let matchedGoal = sanitizeString(extra?.goal || '', 240);
        let matchedPhone = sanitizeString(extra?.phone || '', 32);

        if (isBootstrap) {
          try {
            const rosterQ = query(collection(db, 'clients'), where('email', '==', safeEmail));
            const rosterSnap = await getDocs(rosterQ);
            if (!rosterSnap.empty) {
              const firstDoc = rosterSnap.docs[0];
              const d = firstDoc.data();
              matchedRosterPlan = d.planId || 'none';
              matchedRosterStatus = d.subscriptionStatus || 'inactive';
              matchedGoal = matchedGoal || d.goal || '';
              matchedPhone = matchedPhone || d.phone || '';
              await updateDoc(doc(db, 'clients', firstDoc.id), {
                linkedUid: firebaseUser.uid,
                updatedAt: serverTimestamp(),
              });
            }
          } catch {
            // Non-admin users cannot list clients collection; safe to ignore
          }
        }

        await setDoc(
          userRef,
          {
            uid: firebaseUser.uid,
            displayName: safeName,
            email: safeEmail,
            ...(matchedPhone ? { phone: matchedPhone } : {}),
            ...(matchedGoal ? { goal: matchedGoal } : {}),
            role: isBootstrap ? 'admin' : 'member',
            planId: matchedRosterPlan,
            subscriptionStatus: matchedRosterStatus,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        );

        // Enqueue registration email notification for admin Gmail dispatch
        await enqueueEmailNotification(
          buildRegistrationNotification({
            displayName: safeName,
            email: safeEmail,
            phone: matchedPhone,
            goal: matchedGoal,
          })
        );
      } catch (err) {
        void err;
      }
    },
    []
  );

  useEffect(() => {
    void testFirestoreConnection();

    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setProfile(null);
        setIsAdminDoc(false);
        setIsCoachDoc(false);
        clearCachedGmailToken();
        setGmailToken(null);
        setAuthReady(true);
      }
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!user) {
      return;
    }

    const userPath = `users/${user.uid}`;
    const userRef = doc(db, 'users', user.uid);

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else {
          setProfile(null);
          if (user.emailVerified) {
            void ensureUserProfile(user);
          }
        }
        setAuthReady(true);
      },
      (error) => {
        setAuthReady(true);
        handleFirestoreError(error, OperationType.GET, userPath);
      }
    );

    const adminRef = doc(db, 'admins', user.uid);
    const unsubAdmin = onSnapshot(
      adminRef,
      (snap) => {
        setIsAdminDoc(snap.exists());
      },
      () => {
        setIsAdminDoc(false);
      }
    );

    const coachRef = doc(db, 'coaches', user.uid);
    const unsubCoach = onSnapshot(
      coachRef,
      (snap) => {
        setIsCoachDoc(snap.exists());
      },
      () => {
        setIsCoachDoc(false);
      }
    );

    return () => {
      unsubProfile();
      unsubAdmin();
      unsubCoach();
    };
  }, [user, ensureUserProfile]);

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    // Request Gmail scope automatically if signing in as admin or general Google login
    for (const scope of GMAIL_SCOPES) {
      provider.addScope(scope);
    }
    const cred = await signInWithPopup(auth, provider);
    const oauthCred = GoogleAuthProvider.credentialFromResult(cred);
    if (oauthCred?.accessToken) {
      setCachedGmailToken(oauthCred.accessToken);
      setGmailToken(oauthCred.accessToken);
    }
    if (cred.user.emailVerified && profile?.uid !== cred.user.uid) {
      await ensureUserProfile(cred.user);
    }
  };

  const signInWithProvider = async (provider: AuthProvider) => {
    const cred = await signInWithPopup(auth, provider);
    if (cred.user.emailVerified && profile?.uid !== cred.user.uid) {
      await ensureUserProfile(cred.user);
    }
  };

  const signInWithFacebook = () => signInWithProvider(facebookProvider);
  const signInWithGithub = () => signInWithProvider(githubProvider);

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user.emailVerified) {
      await ensureUserProfile(cred.user);
    }
  };

  const registerWithEmail = async (input: {
    displayName: string;
    email: string;
    password: string;
    phone?: string;
    goal?: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(
      auth,
      input.email.trim(),
      input.password
    );
    await updateProfile(cred.user, {
      displayName: sanitizeString(input.displayName, 100),
    });
    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user);
    } else {
      await ensureUserProfile(cred.user, input);
    }
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshCurrentUser = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setUser(refreshed);
    if (refreshed.emailVerified) {
      await ensureUserProfile(refreshed);
    }
    return refreshed.emailVerified;
  };

  const connectGmail = async (): Promise<string> => {
    const token = await connectGmailWithPopup();
    setGmailToken(token);
    return token;
  };

  const logout = async () => {
    clearCachedGmailToken();
    setGmailToken(null);
    await signOut(auth);
  };

  const isBootstrapAdmin =
    Boolean(user?.emailVerified) &&
    user?.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;

  const isAdmin = isBootstrapAdmin || isAdminDoc;
  const isCoach = !isAdmin && isCoachDoc;
  const isStaff = isAdmin || isCoach;

  // Suppress unused import lint if googleProvider is kept exported in lib/firebase.ts
  void googleProvider;

  return (
    <FirebaseContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        isCoach,
        isStaff,
        authReady,
        gmailConnected: Boolean(gmailToken),
        gmailToken,
        connectGmail,
        signInWithGoogle,
        signInWithFacebook,
        signInWithGithub,
        signInWithEmail,
        registerWithEmail,
        resendVerificationEmail,
        refreshCurrentUser,
        logout,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}
