export function normalizeApiBaseUrl(value) {
  let url;
  try {
    url = new URL(value?.trim() ?? '');
  } catch {
    return null;
  }

  if (!['http:', 'https:'].includes(url.protocol)
    || url.username || url.password || url.search || url.hash) {
    return null;
  }

  return url.href.replace(/\/+$/, '');
}
