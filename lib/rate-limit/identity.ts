import { createHmac } from 'crypto';

/**
 * Resolve the caller identity used for a rate-limit bucket.
 *
 * The bucket key is derived from the authenticated Supabase user id when the
 * caller has one, and from the client IP otherwise. IP addresses are never
 * stored raw: they are HMACed so the rate-limit table holds a pseudonym rather
 * than a browsing history.
 *
 * `x-forwarded-for` is set by Vercel/the reverse proxy in front of the app. The
 * left-most value is the original client. Do not trust query parameters or
 * user-supplied headers for this.
 */
const IP_HEADERS = [
  'x-forwarded-for',
  'x-real-ip',
  'cf-connecting-ip',
  'x-vercel-forwarded-for',
] as const;

const FALLBACK_IP = 'unknown';

function normalizeIp(raw: string): string {
  let value = raw.trim();

  if (!value) return FALLBACK_IP;

  // "[2001:db8::1]:443" -> "2001:db8::1"
  if (value.startsWith('[')) {
    const end = value.indexOf(']');
    if (end > 0) value = value.slice(1, end);
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(value)) {
    // "203.0.113.7:53122" -> "203.0.113.7"
    value = value.slice(0, value.indexOf(':'));
  }

  // IPv4-mapped IPv6 is the same caller as the IPv4 address.
  if (/^::ffff:/i.test(value)) value = value.slice(7);

  return value || FALLBACK_IP;
}

export function getClientIp(headers: Headers): string {
  for (const header of IP_HEADERS) {
    const value = headers.get(header);
    if (!value) continue;
    const first = value.split(',')[0];
    if (first) return normalizeIp(first);
  }
  return FALLBACK_IP;
}

/**
 * A salt is recommended (`RATE_LIMIT_HASH_SALT`) so an attacker cannot rebuild
 * the IPv4 space and reverse the hashes. The default keeps the code working
 * before the env var is set; it is not a secret.
 */
function identitySalt(): string {
  return process.env.RATE_LIMIT_HASH_SALT || 'veritas-api-rate-limit-v1';
}

export function hashClientIp(ip: string): string {
  return createHmac('sha256', identitySalt()).update(ip).digest('hex').slice(0, 32);
}

export function ipIdentity(headers: Headers): string {
  return `ip:${hashClientIp(getClientIp(headers))}`;
}

export function userIdentity(userId: string): string {
  return `user:${userId}`;
}

/** The prefix stored in `api_rate_limits.bucket_key`, before the window suffix. */
export function policyIdentity(
  policyName: string,
  headers: Headers,
  userId?: string | null,
): string {
  return userId ? `${policyName}:${userIdentity(userId)}` : `${policyName}:${ipIdentity(headers)}`;
}

export function anonymousGlobalIdentity(policyName: string): string {
  return `${policyName}:global-anonymous`;
}
