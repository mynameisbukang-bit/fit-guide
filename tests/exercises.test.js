import test from 'node:test';
import assert from 'node:assert/strict';
import { EX, CARDIO, CARDIO_ALTS, TPL, SPLITS, GOAL } from '../data/exercises.js';

test('every template exercise exists in EX and offers at least 2 valid substitutes', () => {
  for (const [dayKey, tpl] of Object.entries(TPL)) {
    assert.ok(tpl.title && tpl.sub, `${dayKey} must have title and sub`);
    assert.ok(Array.isArray(tpl.slots) && tpl.slots.length >= 4, `${dayKey} must have >=4 slots`);

    for (const [exId, kind] of tpl.slots) {
      assert.ok(['c', 'i', 't'].includes(kind), `${dayKey}:${exId} invalid slot kind ${kind}`);
      const ex = EX[exId];
      assert.ok(ex, `Missing exercise ${exId} in EX`);
      assert.ok(ex.n && ex.eq, `${exId} must have Korean name and equipment`);
      assert.ok(Array.isArray(ex.alts) && ex.alts.length >= 2, `${exId} must have >= 2 substitutes`);
      const uniqueAlts = new Set(ex.alts);
      assert.equal(uniqueAlts.size, ex.alts.length, `${exId} substitutes must be unique`);
      assert.ok(!uniqueAlts.has(exId), `${exId} must not list itself as a substitute`);
      for (const altId of ex.alts) {
        const alt = EX[altId];
        assert.ok(alt, `Substitute ${altId} for ${exId} missing from EX`);
        assert.ok(alt.n && alt.eq, `Substitute ${altId} must have name and equipment`);
      }
    }
  }
});

test('all split frequencies reference valid templates and cardio has >= 2 alternatives', () => {
  for (const count of [3, 4, 5]) {
    assert.ok(Array.isArray(SPLITS[count]), `SPLITS[${count}] missing`);
    assert.equal(SPLITS[count].length, count);
    for (const dayKey of SPLITS[count]) {
      assert.ok(TPL[dayKey], `Split day ${dayKey} missing from TPL`);
    }
  }
  assert.ok(CARDIO.tread, 'Default treadmill cardio must exist');
  assert.ok(Array.isArray(CARDIO_ALTS) && CARDIO_ALTS.length >= 2, 'CARDIO_ALTS must have >= 2 alternatives');
  for (const cid of CARDIO_ALTS) {
    assert.ok(CARDIO[cid] && CARDIO[cid].n && CARDIO[cid].d, `Cardio ${cid} missing metadata`);
  }
});

test('every goal preset defines compound, isolation, timed, and cardio defaults', () => {
  for (const goalKey of ['lose', 'muscle', 'keep']) {
    const g = GOAL[goalKey];
    assert.ok(g && g.label, `GOAL.${goalKey} missing`);
    for (const slotKind of ['c', 'i', 't']) {
      assert.ok(Number.isFinite(g[slotKind].s) && g[slotKind].s >= 2);
      assert.ok(typeof g[slotKind].r === 'string' && g[slotKind].r.length > 0);
      assert.ok(Number.isFinite(g[slotKind].rest) && g[slotKind].rest >= 20);
    }
    assert.ok(Number.isFinite(g.cardio) && g.cardio >= 10);
  }
});
