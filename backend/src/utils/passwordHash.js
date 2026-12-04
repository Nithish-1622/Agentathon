const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const PBKDF2_PREFIX = '$pbkdf2-sha256$';
const PBKDF2_ITERATIONS = 100000;
const SALT_BYTES = 16;
const KEY_BYTES = 32;

const ADMIN_PASSWORD_HASH =
  '$pbkdf2-sha256$100000$3ad0f2b33d9c81639282fc459a5e58ac$d55e99b41f374078dd5da695c309f52706bcd605f3a9cbe0ed2d7f551e888695';

function isPbkdf2Hash(value) {
  return typeof value === 'string' && value.startsWith(PBKDF2_PREFIX);
}

function isLegacyBcryptHash(value) {
  return typeof value === 'string' && /^\$2[aby]\$/.test(value);
}

function isHashedPassword(value) {
  return isPbkdf2Hash(value) || isLegacyBcryptHash(value);
}

/**
 * Hash a password using salted PBKDF2-HMAC-SHA256 (matching the frontend format).
 */
function hashPassword(password) {
  const salt = crypto.randomBytes(SALT_BYTES);
  const derived = crypto.pbkdf2Sync(String(password), salt, PBKDF2_ITERATIONS, KEY_BYTES, 'sha256');
  return `${PBKDF2_PREFIX}${PBKDF2_ITERATIONS}$${salt.toString('hex')}$${derived.toString('hex')}`;
}

/**
 * Verify a plaintext password against a stored PBKDF2 or legacy bcrypt hash.
 */
function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') return false;

  if (isPbkdf2Hash(storedHash)) {
    const parts = storedHash.split('$');
    if (parts.length !== 5) return false;
    const iterations = Number(parts[2]);
    const saltHex = parts[3];
    const expectedHex = parts[4];
    if (!Number.isFinite(iterations) || iterations < 1000 || !saltHex || !expectedHex) {
      return false;
    }
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(expectedHex, 'hex');
    const derived = crypto.pbkdf2Sync(String(password), salt, iterations, expected.length, 'sha256');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }

  if (isLegacyBcryptHash(storedHash)) {
    try {
      return bcrypt.compareSync(String(password), storedHash);
    } catch {
      return false;
    }
  }

  return false;
}

function verifyAdminPassword(password) {
  if (!password) return false;
  if (process.env.ADMIN_PASSWORD) {
    const a = crypto.createHash('sha256').update(String(password)).digest();
    const b = crypto.createHash('sha256').update(String(process.env.ADMIN_PASSWORD)).digest();
    return crypto.timingSafeEqual(a, b);
  }
  return verifyPassword(password, ADMIN_PASSWORD_HASH);
}

module.exports = {
  isPbkdf2Hash,
  isLegacyBcryptHash,
  isHashedPassword,
  hashPassword,
  verifyPassword,
  verifyAdminPassword,
};
