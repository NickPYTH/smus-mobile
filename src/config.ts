export const ORIGIN = 'https://smus-gts.ru';
export const API_URL = `${ORIGIN}/api/`;

/** Пути вроде /media/... приходят без домена. */
export const mediaUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
};
