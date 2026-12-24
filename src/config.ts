import { Platform } from 'react-native';

/** В браузере запросы идут через локальный прокси, иначе браузер режет их из‑за CORS. */
export const ORIGIN = Platform.OS === 'web' ? 'http://127.0.0.1:8090' : 'https://smus-gts.ru';
export const API_URL = `${ORIGIN}/api/`;

/** Пути вроде /media/... приходят без домена. */
export const mediaUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
};
