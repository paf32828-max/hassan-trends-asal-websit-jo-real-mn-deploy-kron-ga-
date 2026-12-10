export function getSafeBaseUrl(): string {
  const raw = process.env.APP_URL?.trim();
  if (!raw) {
    return 'http://localhost:3000';
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString().replace(/\/+$/, '');
    }
  } catch {
    // Invalid APP_URL placeholder
  }
  return 'http://localhost:3000';
}
