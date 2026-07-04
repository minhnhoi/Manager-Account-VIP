import React, { createContext, useState, useEffect, useContext } from 'react';
import { translations } from '../i18n/translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'vi'; // Default VI as requested
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  /**
   * Translate key path (e.g. 'auth.loginBtn')
   * @param {string} path 
   * @param {object} replace 
   * @returns {string} translation
   */
  const t = (path, replace = {}) => {
    const keys = path.split('.');
    let current = translations[language] || translations['en'];

    for (const key of keys) {
      if (current[key] !== undefined) {
        current = current[key];
      } else {
        // Fallback to English
        let fallback = translations['en'];
        for (const fbKey of keys) {
          if (fallback[fbKey] !== undefined) {
            fallback = fallback[fbKey];
          } else {
            return path; // Key not found
          }
        }
        current = fallback;
        break;
      }
    }

    if (typeof current === 'string') {
      let result = current;
      Object.keys(replace).forEach(key => {
        result = result.replace(`{${key}}`, replace[key]);
      });
      return result;
    }

    return path;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
