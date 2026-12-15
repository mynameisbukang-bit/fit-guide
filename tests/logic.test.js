import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDateKey,
  parseDateKey,
  getWeekStart,
  calcBmi,
  classifyBmi,
  getLatestWeight,
  calcGoalProgress,
  calcStreak,
  calcLongestStreak,
  getTodayDayIndex,
  buildYoutubeUrl,
  generateProgram,
  exportBackupPayload,
  validateBackupPayload,
} from '../js/logic.js';

test('date helpers format and parse local calendar dates without timezone drift', () => {
  const d = new Date(2026, 11, 15, 23, 55, 0);
  assert.equal(formatDateKey(d), '2026-12-15');
  const parsed = parseDateKey('2026-12-15');
  assert.equal(parsed.getFullYear(), 2026);
  assert.equal(parsed.getMonth(), 11);
  assert.equal(parsed.getDate(), 15);
  const ws = getWeekStart(new Date(2026, 11, 16)); // Wednesday
  assert.equal(formatDateKey(ws), '2026-12-14'); // Monday
});

test('BMI calculation and Korean classification cutoffs', () => {
  const b = calcBmi(175, 80);
  assert.ok(Math.abs(b - 26.122) < 0.01);
  assert.equal(classifyBmi(17.9), '저체중');
  assert.equal(classifyBmi(21.5), '정상');
  assert.equal(classifyBmi(24.2), '비만 전단계');
  assert.equal(classifyBmi(26.1), '1단계 비만');
  assert.equal(classifyBmi(31.0), '2단계 비만');
});

test('calcGoalProgress handles loss, gain, maintenance, and clamped extremes', () => {
  assert.equal(calcGoalProgress({ startWeight: 82, currentWeight: 77, targetWeight: 72, goal: 'lose' }), 0.5);
  assert.equal(calcGoalProgress({ startWeight: 82, currentWeight: 70, targetWeight: 72, goal: 'lose' }), 1);
  assert.equal(calcGoalProgress({ startWeight: 82, currentWeight: 85, targetWeight: 72, goal: 'lose' }), 0);

  assert.equal(calcGoalProgress({ startWeight: 56, currentWeight: 59, targetWeight: 62, goal: 'muscle' }), 0.5);
  assert.equal(calcGoalProgress({ startWeight: 56, currentWeight: 64, targetWeight: 62, goal: 'muscle' }), 1);
  assert.equal(calcGoalProgress({ startWeight: 56, currentWeight: 54, targetWeight: 62, goal: 'muscle' }), 0);

  assert.equal(calcGoalProgress({ startWeight: 70, currentWeight: 70, targetWeight: 70, goal: 'keep' }), 1);
  const keepDrift = calcGoalProgress({ startWeight: 70, currentWeight: 70.5, targetWeight: 70, goal: 'keep' });
  assert.ok(keepDrift > 0.7 && keepDrift < 1);
});

test('streak and latest weight calculations work with empty, active, and gapped logs', () => {
  assert.equal(calcStreak({}, '2026-12-15'), 0);
  assert.equal(calcLongestStreak({}), 0);
  assert.equal(getLatestWeight({}, 74.5), 74.5);

  const logs = {
    '2026-12-10': { att: true, w: 80.1 },
    '2026-12-11': { att: true },
    '2026-12-13': { att: true, w: 79.4 },
    '2026-12-14': { att: true },
  };
  // Today not yet checked in, yesterday checked in -> streak still 2
  assert.equal(calcStreak(logs, '2026-12-15'), 2);
  assert.equal(calcLongestStreak(logs), 2);
  assert.equal(getLatestWeight(logs, 80), 79.4);

  logs['2026-12-15'] = { att: true, w: 79.1 };
  assert.equal(calcStreak(logs, '2026-12-15'), 3);
  assert.equal(calcLongestStreak(logs), 3);
});

test('generateProgram stays strictly within 60-75 min across all BMI/goal/split combinations', () => {
  for (const h of [150, 165, 175, 185, 198]) {
    for (const w of [45, 62, 75, 95, 125]) {
      for (const goal of ['lose', 'muscle', 'keep']) {
        for (const days of [3, 4, 5]) {
          const prog = generateProgram({ h, w, target: w, goal, days }, {}, {});
          assert.equal(prog.days.length, days);
          for (const d of prog.days) {
            assert.ok(
              d.total >= 60 && d.total <= 75,
              `Expected 60..75 min for h=${h}, w=${w}, goal=${goal}, days=${days}, day=${d.tk}, got ${d.total}`,
            );
            assert.ok(d.cardio >= 10, `Cardio must be >=10 min, got ${d.cardio}`);
          }
        }
      }
    }
  }
});

test('generateProgram adapts for high BMI, honors swaps and custom slots, and validates YouTube URLs', () => {
  const highBmi = generateProgram({ h: 170, w: 86, target: 74, goal: 'lose', days: 4 }, {}, {});
  const fullDay = highBmi.days.find((d) => d.tk === 'full');
  assert.equal(fullDay.items[0].id, 'leg_press');
  assert.equal(fullDay.items[1].id, 'chest_press');

  const withSwap = generateProgram(
    { h: 175, w: 78, target: 73, goal: 'lose', days: 4 },
    { 'push-0': 'db_bench', 'cardio-push': 'bike' },
    { 'push-0': { s: 4, r: '10회', rest: 75 } },
  );
  const pushDay = withSwap.days[0];
  assert.equal(pushDay.items[0].id, 'db_bench');
  assert.equal(pushDay.items[0].s, 4);
  assert.equal(pushDay.items[0].r, '10회');
  assert.equal(pushDay.items[0].rest, 75);
  assert.equal(pushDay.cid, 'bike');

  assert.equal(
    buildYoutubeUrl({ n: '랫풀다운', ytUrl: 'https://youtu.be/abc123' }),
    'https://youtu.be/abc123',
  );
  const searchUrl = buildYoutubeUrl({ n: '랫풀다운' });
  assert.ok(searchUrl.startsWith('https://www.youtube.com/results?search_query='));
  assert.ok(searchUrl.includes(encodeURIComponent('랫풀다운')));
  assert.equal(getTodayDayIndex({ '2026-12-14': { att: true } }, 4, '2026-12-15'), 1);
});

test('backup export and validation round-trips valid payloads and rejects invalid ones', () => {
  const state = {
    profile: { h: 175, w: 78.2, startWeight: 80, target: 74, goal: 'lose', days: 4, onboarded: true },
    logs: { '2026-12-15': { att: true, w: 78.2, memo: '좋음' } },
    swaps: { 'push-0': 'db_bench' },
    customSlots: { 'push-0': { s: 4, r: '10회', rest: 75 } },
  };
  const payload = exportBackupPayload(state);
  const res = validateBackupPayload(payload);
  assert.equal(res.ok, true);
  assert.equal(res.data.profile.h, 175);
  assert.equal(res.data.logs['2026-12-15'].w, 78.2);
  assert.equal(res.data.swaps['push-0'], 'db_bench');
  assert.equal(res.data.customSlots['push-0'].s, 4);

  assert.equal(validateBackupPayload(null).ok, false);
  assert.equal(validateBackupPayload({ profile: { h: 50, w: 70, goal: 'lose', days: 4 } }).ok, false);
  assert.equal(validateBackupPayload({ profile: { h: 175, w: 70, goal: 'bad', days: 4 }, logs: {} }).ok, false);
  assert.equal(validateBackupPayload({ profile: { h: 175, w: 70, goal: 'lose', days: 4 }, logs: 'bad' }).ok, false);
  assert.equal(validateBackupPayload({ profile: { h: 175, w: 70, target: '', startWeight: 70, goal: 'lose', days: 4 }, logs: {} }).ok, false);
  assert.equal(validateBackupPayload({ profile: { h: 175, w: 70, target: 68, startWeight: -50, goal: 'lose', days: 4 }, logs: {} }).ok, false);
  assert.equal(validateBackupPayload({ profile: { h: 175, w: 70, target: 68, startWeight: 'abc', goal: 'lose', days: 4 }, logs: {} }).ok, false);
});

import { parseWeightInput, validateProfileInput, isAutoAdaptedSlot } from '../js/logic.js';

test('calcGoalProgress returns 0 for non-finite startWeight and never NaN', () => {
  assert.equal(calcGoalProgress({ startWeight: NaN, currentWeight: 75, targetWeight: 70, goal: 'lose' }), 0);
  assert.equal(calcGoalProgress({ startWeight: undefined, currentWeight: 75, targetWeight: 70, goal: 'keep' }), 0);
});

test('validateProfileInput and parseWeightInput reject empty, NaN, and out-of-range inputs', () => {
  assert.equal(validateProfileInput({ h: '175', w: '80', target: '' }).ok, false);
  assert.equal(validateProfileInput({ h: '175', w: '80', target: '-50' }).ok, false);
  assert.equal(validateProfileInput({ h: '175', w: '80', target: '999' }).ok, false);
  assert.equal(validateProfileInput({ h: '175', w: '80', target: '75' }).ok, true);

  assert.equal(parseWeightInput('').ok, false);
  assert.equal(parseWeightInput('  ').ok, false);
  assert.equal(parseWeightInput('10').ok, false);
  assert.equal(parseWeightInput('300').ok, false);
  assert.equal(parseWeightInput('78.44').value, 78.4);
});

test('BMI >= 25 users can explicitly pick base template exercise to override auto-adaptation', () => {
  assert.equal(isAutoAdaptedSlot('goblet', 26.5), true);
  assert.equal(isAutoAdaptedSlot('goblet', 22.0), false);
  const prog = generateProgram({ h: 170, w: 86, target: 74, goal: 'lose', days: 4 }, { 'full-0': 'goblet' }, {});
  const fullDay = prog.days.find((d) => d.tk === 'full');
  assert.equal(fullDay.items[0].id, 'goblet');
  assert.equal(fullDay.items[0].autoAdapted, false);
});
