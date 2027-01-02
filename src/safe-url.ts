const ALLOWED_PROTOCOLS = ['https:', 'http:'] as const;

export function toSafeUrl(value: string, base: string): string | null {
  let url: URL;
  try {
    url = new URL(value, base);
  } catch {
    return null;
  }
  return ALLOWED_PROTOCOLS.some((protocol) => protocol === url.protocol)
    ? url.href
    : null;
}
