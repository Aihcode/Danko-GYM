'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import {
  LANGUAGE_STORAGE_KEY,
  resolveStoredLanguage,
  type Language,
} from './gym-data';

const LANG_EVENT = 'danko-language-change';

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(LANG_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(LANG_EVENT, callback);
  };
}

function getSnapshot(): Language {
  try {
    return resolveStoredLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY));
  } catch {
    return 'es';
  }
}

function getServerSnapshot(): Language {
  return 'es';
}

export function usePersistentLanguage() {
  const language = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLang: Language) => {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    document.documentElement.lang = nextLang;
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  return [language, setLanguage] as const;
}
