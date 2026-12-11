import { describe, expect, it } from 'vitest';
import { BloomFilter, normalizeTeamName } from '../src/utils/bloomFilter.js';
import { createTeamNameBloomService } from '../src/services/teamNameBloom.service.js';

describe('BloomFilter & teamNameBloomService', () => {
  it('has zero false negatives across 200 added team names and preserves behavior across serialization', () => {
    const filter = new BloomFilter();
    const names = Array.from({ length: 200 }, (_, idx) => `Agentic Builders ${idx + 1}`);

    for (const name of names) {
      filter.add(name);
    }

    const rehydrated = BloomFilter.fromJSON(filter.toJSON());

    for (const name of names) {
      expect(filter.mightContain(name)).toBe(true);
      expect(rehydrated.mightContain(`  ${name.toUpperCase()}  `)).toBe(true);
    }

    expect(normalizeTeamName('  Neural   Builders  ')).toBe('neural builders');
  });

  it('uses Bloom fast path with zero DB queries on misses and confirms hits/false positives against DB', async () => {
    const dbNames = ['Neural Builders', 'Quantum Squad'];
    let dbLookupCount = 0;

    const eventRepo = {
      async getActiveEvent() {
        return { id: 'event-1' };
      },
    };
    const teamRepo = {
      async listTeamNames() {
        return dbNames;
      },
      async findByTeamName(_eventId, candidate) {
        dbLookupCount += 1;
        const norm = normalizeTeamName(candidate);
        const match = dbNames.find((n) => normalizeTeamName(n) === norm);
        return match ? { id: 'team-id', team_id: 'AG101', team_name: match } : null;
      },
    };

    const service = createTeamNameBloomService({ eventRepo, teamRepo });

    // Unseen team name -> resolved by Bloom filter with 0 DB lookups
    const availableRes = await service.checkAvailability('Fresh Innovators');
    expect(availableRes.available).toBe(true);
    expect(availableRes.checkedVia).toBe('bloom_filter');
    expect(dbLookupCount).toBe(0);

    // Existing team name (case + whitespace variant) -> Bloom hit + DB confirm -> unavailable
    const takenRes = await service.checkAvailability('  NEURAL   builders ');
    expect(takenRes.available).toBe(false);
    expect(takenRes.checkedVia).toBe('database_confirmed');
    expect(dbLookupCount).toBe(1);

    // Newly recorded team name updates cached filter immediately
    dbNames.push('Apex Agents');
    service.recordTeamName('event-1', 'Apex Agents');
    const newlyTaken = await service.checkAvailability('apex agents');
    expect(newlyTaken.available).toBe(false);
    expect(dbLookupCount).toBe(2);

    // Tiny 8-bit filter forces false positives -> service checks DB and clears non-existent name
    const tinyService = createTeamNameBloomService({
      eventRepo,
      teamRepo,
      bitCount: 8,
      hashCount: 7,
    });
    const fpCleared = await tinyService.checkAvailability('Definitely Unique Name 9999');
    expect(fpCleared.available).toBe(true);
    expect(fpCleared.checkedVia).toBe('bloom_false_positive_cleared');
  });
});
