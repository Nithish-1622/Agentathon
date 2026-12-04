const PBKDF2_PREFIX = '$pbkdf2-sha256$';
const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const KEY_BITS = 256;

const ADMIN_PASSWORD_HASH =
  '$pbkdf2-sha256$100000$3ad0f2b33d9c81639282fc459a5e58ac$d55e99b41f374078dd5da695c309f52706bcd605f3a9cbe0ed2d7f551e888695';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> | null {
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) {
    return null;
  }
  const buffer = new ArrayBuffer(hex.length / 2);
  const out = new Uint8Array(buffer);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePbkdf2Hex(
  password: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    KEY_BITS
  );
  return bytesToHex(new Uint8Array(bits));
}

export function isPbkdf2Hash(value: unknown): value is string {
  return typeof value === 'string' && value.startsWith(PBKDF2_PREFIX);
}

export function isLegacyBcryptHash(value: unknown): value is string {
  return typeof value === 'string' && /^\$2[aby]\$/.test(value);
}

export function isAnyPasswordHash(value: unknown): value is string {
  return isPbkdf2Hash(value) || isLegacyBcryptHash(value);
}

/**
 * Hash a user password client-side with salted PBKDF2-SHA-256 before writing to storage or Supabase.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(new ArrayBuffer(SALT_BYTES));
  crypto.getRandomValues(salt);
  const hashHex = await derivePbkdf2Hex(password, salt, PBKDF2_ITERATIONS);
  return `${PBKDF2_PREFIX}${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${hashHex}`;
}

/**
 * Verify a candidate password against a stored `$pbkdf2-sha256$...` digest.
 */
export async function verifyPasswordHash(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!isPbkdf2Hash(storedHash)) return false;
  const parts = storedHash.split('$');
  // Expected: ["", "pbkdf2-sha256", iterations, saltHex, hashHex]
  if (parts.length !== 5) return false;
  const iterations = Number(parts[2]);
  const salt = hexToBytes(parts[3]);
  const expectedHex = parts[4];
  if (!Number.isFinite(iterations) || iterations < 1000 || !salt || !expectedHex) {
    return false;
  }
  const derivedHex = await derivePbkdf2Hex(password, salt, iterations);
  return constantTimeEqualHex(derivedHex, expectedHex);
}

export async function verifyAdminPasswordClient(password: string): Promise<boolean> {
  if (!password) return false;
  return verifyPasswordHash(password, ADMIN_PASSWORD_HASH);
}
