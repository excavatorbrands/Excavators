import { useSyncExternalStore } from 'react';

const storageKey = 'iron-crest-language';
let language = 'en';
try {
  if (window.localStorage.getItem(storageKey) === 'ur') language = 'ur';
} catch {
  // Language can still be switched when local storage is unavailable.
}

const listeners = new Set();
const subscribe = listener => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getLanguage = () => language;
export const useLanguage = () => useSyncExternalStore(subscribe, getLanguage);

function setDocumentLanguage() {
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ur' ? 'rtl' : 'ltr';
}

setDocumentLanguage();

export function switchLanguage() {
  language = language === 'en' ? 'ur' : 'en';
  setDocumentLanguage();
  try {
    window.localStorage.setItem(storageKey, language);
  } catch {
    // The current page can use either language without storage.
  }
  listeners.forEach(listener => listener());
}
