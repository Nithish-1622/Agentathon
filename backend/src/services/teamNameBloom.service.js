import { eventRepository } from '../repositories/event.repository.js';
import { teamRepository } from '../repositories/team.repository.js';
import {
  BloomFilter,
  DEFAULT_BLOOM_BITS,
  DEFAULT_BLOOM_HASHES,
  normalizeTeamName,
} from '../utils/bloomFilter.js';

export function createTeamNameBloomService({
  eventRepo = eventRepository,
  teamRepo = teamRepository,
  ttlMs = 60_000,
  bitCount = DEFAULT_BLOOM_BITS,
  hashCount = DEFAULT_BLOOM_HASHES,
} = {}) {
  let cache = null;
  let pendingHydration = null;

  async function ensureHydrated(eventId) {
    const now = Date.now();
    if (cache && cache.eventId === eventId && now - cache.loadedAt < ttlMs) {
      return cache;
    }

    if (pendingHydration) {
      return pendingHydration;
    }

    pendingHydration = (async () => {
      const names = await teamRepo.listTeamNames(eventId);
      const filter = new BloomFilter({ bitCount, hashCount });
      for (const name of names) {
        filter.add(name);
      }
      cache = {
        eventId,
        filter,
        itemCount: names.length,
        loadedAt: Date.now(),
        refreshedAt: new Date().toISOString(),
      };
      return cache;
    })();

    try {
      return await pendingHydration;
    } finally {
      pendingHydration = null;
    }
  }

  return {
    async getFilterSnapshot() {
      const event = await eventRepo.getActiveEvent();
      const state = await ensureHydrated(event.id);
      return {
        ...state.filter.toJSON(),
        itemCount: state.itemCount,
        refreshedAt: state.refreshedAt,
      };
    },

    async checkAvailability(teamName, eventIdOverride = null) {
      const normalizedName = normalizeTeamName(teamName);
      if (normalizedName.length < 2) {
        return {
          available: false,
          normalizedName,
          checkedVia: 'validation',
        };
      }

      const eventId = eventIdOverride || (await eventRepo.getActiveEvent()).id;
      const state = await ensureHydrated(eventId);

      // Zero-DB fast path: guaranteed not in DB
      if (!state.filter.mightContain(normalizedName)) {
        return {
          available: true,
          normalizedName,
          checkedVia: 'bloom_filter',
        };
      }

      // Bloom filter indicated possible match -> verify against database to eliminate false positives
      const existing = await teamRepo.findByTeamName(eventId, normalizedName);
      if (existing) {
        return {
          available: false,
          normalizedName,
          checkedVia: 'database_confirmed',
        };
      }

      return {
        available: true,
        normalizedName,
        checkedVia: 'bloom_false_positive_cleared',
      };
    },

    recordTeamName(eventId, teamName) {
      if (cache && cache.eventId === eventId) {
        cache.filter.add(teamName);
        cache.itemCount += 1;
      }
    },

    invalidate() {
      cache = null;
    },
  };
}

export const teamNameBloomService = createTeamNameBloomService();
