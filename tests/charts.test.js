import test from 'node:test';
import assert from 'node:assert/strict';
import { buildWeightLineChart, buildWeeklyBarChart } from '../js/charts.js';

test('buildWeightLineChart handles 0, 1, flat, and multi-point inputs without NaN', () => {
  const empty = buildWeightLineChart([], 74);
  assert.ok(empty.includes('2개 이상'), '0 points should show clean guidance');

  const single = buildWeightLineChart([{ t: Date.UTC(2026, 11, 15), w: 78.2 }], 74);
  assert.ok(single.includes('2개 이상'), '1 point should show clean guidance');

  const flat = buildWeightLineChart(
    [
      { t: new Date(2026, 11, 10).getTime(), w: 75.0 },
      { t: new Date(2026, 11, 15).getTime(), w: 75.0 },
    ],
    75.0,
  );
  assert.ok(flat.includes('<svg') && !/NaN|undefined/.test(flat));

  const multi = buildWeightLineChart(
    [
      { t: new Date(2026, 11, 1).getTime(), w: 80.2 },
      { t: new Date(2026, 11, 8).getTime(), w: 79.1 },
      { t: new Date(2026, 11, 15).getTime(), w: 78.3 },
    ],
    75.0,
  );
  assert.ok(multi.includes('<svg') && multi.includes('12/1') && multi.includes('12/15'));
  assert.ok(!/NaN|undefined/.test(multi));
});

test('buildWeeklyBarChart renders 8 weeks including target dashed line without NaN', () => {
  const svg = buildWeeklyBarChart(
    {
      '2026-12-14': { att: true },
      '2026-12-15': { att: true },
    },
    new Date(2026, 11, 15),
    4,
  );
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('이번주'));
  assert.ok(svg.includes('stroke-dasharray'));
  assert.ok(!/NaN|undefined/.test(svg));
});
