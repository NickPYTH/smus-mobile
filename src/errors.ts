type ApiError = { status?: number | string; data?: unknown };

const first = (value: unknown): string | null => {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return first(value[0]);
  return null;
};

export const errorText = (error: unknown, fallback = 'Не получилось. Попробуйте ещё раз.') => {
  const { status } = (error ?? {}) as ApiError;
  if (status === 'FETCH_ERROR') return 'Нет связи с сервером. Проверьте подключение.';
  const data = (error as ApiError | undefined)?.data;
  if (data && typeof data === 'object') {
    for (const value of Object.values(data)) {
      const text = first(value);
      if (text) return text;
    }
  }
  return fallback;
};
