'use client'
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { T, type Lang, type Translations } from './translations'

interface LangContextValue {
  lang: Lang
  setLang: (l: Lang) => void
  t: Translations
  isRtl: boolean
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  t: T.en,
  isRtl: false,
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en')

  useEffect(() => {
    const saved = localStorage.getItem('malahi_lang')
    if (saved === 'ar') setLangState('ar')
  }, [])

  const setLang = (l: Lang) => {
    setLangState(l)
    localStorage.setItem('malahi_lang', l)
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: T[lang], isRtl: lang === 'ar' }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
