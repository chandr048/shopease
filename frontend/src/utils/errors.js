export function apiError(e, fallback) {
  const data = e.response?.data;
  if (data?.message) return data.message;
  if (data && typeof data === 'object') return Object.values(data).join(', ');
  return fallback;
}