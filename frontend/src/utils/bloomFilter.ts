export interface SerializedBloomFilter {
  bitCount: number;
  hashCount: number;
  bitsBase64: string;
}

export function normalizeTeamName(value: string): string {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function fnv1aHash(str: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function djb2Hash(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i += 1) {
    hash = ((hash << 5) + hash) ^ str.charCodeAt(i);
  }
  return (hash | 1) >>> 0;
}

function decodeBase64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export class BloomFilter {
  readonly bitCount: number;
  readonly hashCount: number;
  private readonly bits: Uint8Array;

  constructor(bitCount = 16384, hashCount = 7, bits?: Uint8Array) {
    this.bitCount = Math.max(8, bitCount);
    this.hashCount = Math.max(1, hashCount);
    const byteLength = Math.ceil(this.bitCount / 8);
    if (bits && bits.length === byteLength) {
      this.bits = new Uint8Array(bits);
    } else {
      this.bits = new Uint8Array(byteLength);
    }
  }

  private indexes(normalized: string): number[] {
    const h1 = fnv1aHash(normalized);
    const h2 = djb2Hash(normalized);
    const positions = new Array<number>(this.hashCount);
    for (let i = 0; i < this.hashCount; i += 1) {
      const combined = (h1 + Math.imul(i, h2)) >>> 0;
      positions[i] = combined % this.bitCount;
    }
    return positions;
  }

  add(value: string): void {
    const normalized = normalizeTeamName(value);
    if (!normalized) return;
    for (const bitPos of this.indexes(normalized)) {
      const byteIdx = bitPos >>> 3;
      const mask = 1 << (bitPos & 7);
      this.bits[byteIdx] |= mask;
    }
  }

  mightContain(value: string): boolean {
    const normalized = normalizeTeamName(value);
    if (!normalized) return false;
    for (const bitPos of this.indexes(normalized)) {
      const byteIdx = bitPos >>> 3;
      const mask = 1 << (bitPos & 7);
      if ((this.bits[byteIdx] & mask) === 0) {
        return false;
      }
    }
    return true;
  }

  static fromSerialized(snapshot: SerializedBloomFilter): BloomFilter {
    const bytes = decodeBase64ToBytes(snapshot.bitsBase64 || '');
    return new BloomFilter(snapshot.bitCount, snapshot.hashCount, bytes);
  }
}
