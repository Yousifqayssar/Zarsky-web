import { useApp } from '@/context/AppContext';
import t from './translations';

export function useTranslation() {
  const { language } = useApp();
  return t[language] ?? t['en'];
}
