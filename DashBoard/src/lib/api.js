export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5008/api';

export async function apiRequest(endpoint, options = {}) {
  const headers = new Headers(options.headers || {});

  // Removed token/Authorization logic entirely

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload !== null
        ? payload.message || payload.error || 'Request failed'
        : 'Request failed';
    throw new Error(message);
  }

  return payload;
}