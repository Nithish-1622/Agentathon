export const DEFAULT_BLOOM_BITS = 16384; // 2 KB bit array
export const DEFAULT_BLOOM_HASHES = 7;

export function normalizeTeamName(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function fnv1aHash(str) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function djb2Hash(str) {
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return (hash | 1) >>> 0; // Ensure odd & non-zero step for double hashing
}

export class BloomFilter {
  constructor({
    bitCount = DEFAULT_BLOOM_BITS,
    hashCount = DEFAULT_BLOOM_HASHES,
    bits,
  } = {}) {
    this.bitCount = Math.max(8, Number(bitCount) || DEFAULT_BLOOM_BITS);
    this.hashCount = Math.max(1, Number(hashCount) || DEFAULT_BLOOM_HASHES);
    const byteLength = Math.ceil(this.bitCount / 8);
    if (bits instanceof Uint8Array && bits.length === byteLength) {
      this.bits = new Uint8Array(bits);
    } else {
      this.bits = new Uint8Array(byteLength);
    }
  }

  _indexes(normalized) {
    const h1 = fnv1aHash(normalized);
    const h2 = djb2Hash(normalized);
    const positions = new Array(this.hashCount);
    for (let i = 0; i < this.hashCount; i += 1) {
      positions[i] = (h1 + Math.imul(i, h2)) >>> 0;
      positions[i] %= this.bitCount;
    }
    return positions;
  }

  add(value) {
    const normalized = normalizeTeamName(value);
    if (!normalized) return;
    for (const bitPos of this._indexes(normalized)) {
      const byteIdx = bitPos >>> 3;
      const mask = 1 << (bitPos & 7);
      this.bits[byteIdx] |= mask;
    }
  }

  mightContain(value) {
    const normalized = normalizeTeamName(value);
    if (!normalized) return false;
    for (const bitPos of this._indexes(normalized)) {
      const byteIdx = bitPos >>> 3;
      const mask = 1 << (bitPos & 7);
      if ((this.bits[byteIdx] & mask) === 0) {
        return false;
      }
    }
    return true;
  }

  toJSON() {
    return {
      bitCount: this.bitCount,
      hashCount: this.hashCount,
      bitsBase64: Buffer.from(this.bits).toString('base64'),
    };
  }

  static fromJSON({ bitCount, hashCount, bitsBase64 }) {
    const raw = Buffer.from(String(bitsBase64 || ''), 'base64');
    return new BloomFilter({
      bitCount,
      hashCount,
      bits: new Uint8Array(raw),
    });
  }
}
