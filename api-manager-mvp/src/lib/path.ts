export function normalizePrefix(value?: string | null) {
  if (!value || value === '/') return '/';
  const trimmed = value.startsWith('/') ? value : `/${value}`;
  return trimmed.endsWith('/') && trimmed.length > 1 ? trimmed.slice(0, -1) : trimmed;
}

export function joinPaths(base: string, suffix: string) {
  const normalizedBase = normalizePrefix(base);
  const normalizedSuffix = suffix ? (suffix.startsWith('/') ? suffix : `/${suffix}`) : '';

  if (normalizedBase === '/' && !normalizedSuffix) return '/';
  if (normalizedBase === '/') return normalizedSuffix || '/';
  return `${normalizedBase}${normalizedSuffix}`.replace(/\/+/g, '/');
}
