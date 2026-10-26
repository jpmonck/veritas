import { timingSafeEqual } from 'crypto';

/**
 * Compare a caller-supplied secret with the configured one in constant time.
 *
 * `timingSafeEqual` throws when the buffers differ in length, so the length is
 * checked first. That check leaks only the length of the secret, which is not
 * useful for recovering it; the content comparison never short-circuits.
 */
export function safeCompare(provided: string, expected: string): boolean {
  const left = Buffer.from(provided, 'utf8');
  const right = Buffer.from(expected, 'utf8');

  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Read `Authorization: Bearer <token>`; returns null for any other shape. */
export function readBearerToken(header: string | null | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer[ \t]+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}
