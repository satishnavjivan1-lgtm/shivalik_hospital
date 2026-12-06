'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import gu from '@/locales/gu.json';
import en from '@/locales/en.json';

export type Lang = 'gu' | 'en';
const DICTS = { gu, en };

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  dict: typeof gu;
  pick: (enText?: string | null, guText?: string | null) => string;
}

const LanguageContext = createContext<I18nCtx>({
  lang: 'gu',
  setLang: () => {},
  toggleLang: () => {},
  dict: gu,
  pick: (enText, guText) => guText || enText || '',
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('gu');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('shivalik_lang');
      if (saved === 'en' || saved === 'gu') setLangState(saved);
    } catch {}
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem('shivalik_lang', l);
    } catch {}
  };

  const toggleLang = () => setLang(lang === 'gu' ? 'en' : 'gu');

  const pick = (enText?: string | null, guText?: string | null) => {
    if (lang === 'gu') return guText || enText || '';
    return enText || guText || '';
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, dict: DICTS[lang], pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
