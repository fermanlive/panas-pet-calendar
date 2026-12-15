const DEFAULT_API_URL = import.meta.env.DEV
  ? 'http://localhost:4000'
  : 'https://panas-pet-calendar-api-836752294343.us-central1.run.app';
const RAW_API_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL;
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'panas_auth_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    body:
      options.body && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const detail =
      payload?.errors?.[0]?.message ||
      payload?.message ||
      `Error del servidor (${response.status})`;
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  return payload;
}
