
import { useAuth } from '../context/AuthContext';
import { translations, Language } from '../lib/translations';

export const useTranslation = () => {
  const { user } = useAuth();
  const lang = (user?.language as Language) || 'fr';

  const t = (key: string): string => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  return { t, lang };
};
