import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { Language } from "@shared/i18n";
import { translations, isRtl } from "@shared/i18n";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
  isRtl: boolean;
  syncWithUser: (userLanguage: Language | null | undefined) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("language") as Language) || "en";
    }
    return "en";
  });

  const applyLanguage = (lang: Language) => {
    document.documentElement.dir = isRtl(lang) ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  };

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
    applyLanguage(lang);
  };

  const syncWithUser = (userLanguage: Language | null | undefined) => {
    if (userLanguage && userLanguage !== language) {
      setLanguageState(userLanguage);
      localStorage.setItem("language", userLanguage);
      applyLanguage(userLanguage);
    }
  };

  useEffect(() => {
    applyLanguage(language);
  }, [language]);

  const t = (key: keyof typeof translations.en): string => {
    return translations[language][key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRtl: isRtl(language), syncWithUser }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
