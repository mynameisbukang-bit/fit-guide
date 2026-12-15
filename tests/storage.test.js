import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STORAGE_KEY,
  createDefaultState,
  loadState,
  saveState,
  clearState,
  generateSampleLogs,
} from '../js/storage.js';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('loadState initializes clean default onboarding state when empty or corrupted', () => {
  const emptyStore = createMemoryStorage();
  const s1 = loadState(emptyStore);
  assert.equal(s1.profile.onboarded, false);
  assert.deepEqual(s1.logs, {});
  assert.equal(s1.tab, 'home');

  const corruptStore = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' });
  const s2 = loadState(corruptStore);
  assert.equal(s2.profile.onboarded, false);
  assert.deepEqual(s2.logs, {});
});

test('saveState and loadState round-trip logs, swaps, and customSlots; clearState resets', () => {
  const store = createMemoryStorage();
  const state = createDefaultState();
  state.profile.onboarded = true;
  state.profile.h = 178;
  state.logs['2026-12-15'] = { att: true, w: 76.4 };
  state.swaps['push-0'] = 'db_bench';
  state.customSlots['push-0'] = { s: 4, r: '10회', rest: 75 };
  saveState(store, state);

  const loaded = loadState(store);
  assert.equal(loaded.profile.h, 178);
  assert.equal(loaded.logs['2026-12-15'].w, 76.4);
  assert.equal(loaded.swaps['push-0'], 'db_bench');
  assert.equal(loaded.customSlots['push-0'].s, 4);

  clearState(store);
  assert.equal(store.getItem(STORAGE_KEY), null);
});

test('generateSampleLogs produces realistic historical logs prior to today', () => {
  const today = new Date(2026, 11, 15);
  const logs = generateSampleLogs(today);
  const keys = Object.keys(logs);
  assert.ok(keys.length >= 40);
  assert.ok(!keys.includes('2026-12-15'), 'Sample logs should leave today ready for check-in');
  for (const rec of Object.values(logs)) {
    if (rec.w !== undefined) assert.ok(rec.w > 50 && rec.w < 120);
  }
});

test('loadState sanitizes arrays, invalid tab/range/goal/days, and non-numeric profile fields', () => {
  const badStore = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify({
      profile: { h: 'bad', w: -5, target: null, startWeight: 'x', goal: 'unknown', days: 99, onboarded: 1 },
      logs: [],
      swaps: [],
      customSlots: 'nope',
      tab: 'hacked',
      range: 999,
      day: 99,
      month: 'bad',
    }),
  });
  const s = loadState(badStore);
  assert.equal(s.profile.h, 175);
  assert.equal(s.profile.w, 75);
  assert.equal(s.profile.target, 72);
  assert.equal(s.profile.startWeight, 75);
  assert.equal(s.profile.goal, 'lose');
  assert.equal(s.profile.days, 4);
  assert.equal(s.profile.onboarded, true);
  assert.equal(Array.isArray(s.logs), false);
  assert.deepEqual(s.logs, {});
  assert.equal(Array.isArray(s.swaps), false);
  assert.deepEqual(s.swaps, {});
  assert.deepEqual(s.customSlots, {});
  assert.equal(s.tab, 'home');
  assert.equal(s.range, 30);
  assert.equal(s.day, null);
  assert.equal(s.month, null);
});
