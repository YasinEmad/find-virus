export function normalizeUrl(rawUrl: string): string | null {
  try {
    const trimmed = rawUrl.trim();
    const url = new URL(trimmed.includes('://') ? trimmed : `http://${trimmed}`);
    url.hash = '';
    url.hostname = url.hostname.toLowerCase();
    if ((url.protocol === 'http:' && url.port === '80') || (url.protocol === 'https:' && url.port === '443')) {
      url.port = '';
    }

    return url.href.replace(/\/$/, '');
  } catch {
    return null;
  }
}
