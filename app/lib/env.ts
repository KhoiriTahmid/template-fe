export function getClientApiUrl(): string {
  const url =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
    'http://localhost:3001';
  return String(url).replace(/\/+$/, '');
}

export function getServerApiUrl(): string {
  const url =
    process.env.API_INTERNAL_URL ||
    process.env.VITE_API_URL ||
    'http://localhost:3001';
  return url.replace(/\/+$/, '');
}

export function getAppName(): string {
  return (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_NAME) ||
    'My App'
  );
}
