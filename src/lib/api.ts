// Centralized API client for LearnHub SaaS

export const API_BASE = (
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
) ? `${window.location.protocol}//${window.location.hostname}:8000` : '';

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const primaryUrl = path.startsWith('http')
    ? path
    : `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;

  try {
    const res = await fetch(primaryUrl, options);
    return res;
  } catch (err) {
    // If direct port 8000 connection fails, fallback to relative proxy
    if (API_BASE && !path.startsWith('http')) {
      try {
        const fallbackRes = await fetch(path, options);
        return fallbackRes;
      } catch (_) {}
    }
    throw err;
  }
}
