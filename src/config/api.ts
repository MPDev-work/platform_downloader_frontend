let raw = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').trim();

// Ensure protocol is present
if (!raw.startsWith('http://') && !raw.startsWith('https://')) {
  raw = `https://${raw}`;
}

// Remove trailing slash
raw = raw.replace(/\/$/, '');

// Ensure /api endpoint suffix is present for API calls
export const API_URL = raw.endsWith('/api') ? raw : `${raw}/api`;

// Base domain URL without /api (for serving files at /api/files/:filename)
export const API_BASE_URL = API_URL.replace(/\/api$/, '');
