import { formatDateKey } from './logic.js';

export const STORAGE_KEY = 'fitguide-app-v1';

export function createDefaultState() {
  return {
    profile: {
      h: 175,
      w: 75,
      startWeight: 75,
      target: 72,
      goal: 'lose',
      days: 4,
      onboarded: false,
    },
    logs: {},
    swaps: {},
    customSlots: {},
    tab: 'home',
    range: 30,
    day: null,
    month: null,
    iosHintDismissed: false,
  };
}

export function loadState(storage) {
  const base = createDefaultState();
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return base;
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      logs: parsed.logs && typeof parsed.logs === 'object' ? parsed.logs : {},
      swaps: parsed.swaps && typeof parsed.swaps === 'object' ? parsed.swaps : {},
      customSlots:
        parsed.customSlots && typeof parsed.customSlots === 'object' ? parsed.customSlots : {},
    };
  } catch {
    return base;
  }
}

export function saveState(storage, state) {
  try {
    const snapshot = {
      profile: state.profile,
      logs: state.logs,
      swaps: state.swaps,
      customSlots: state.customSlots,
      tab: state.tab,
      range: state.range,
      day: state.day,
      month: state.month,
      iosHintDismissed: Boolean(state.iosHintDismissed),
    };
    storage?.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function clearState(storage) {
  try {
    storage?.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

function deterministicRand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function generateSampleLogs(todayDate = new Date()) {
  const base = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
  const logs = {};
  let w = 81.2;
  const memos = ['컨디션 좋음', '중량 조금 올림', '유산소 길게', '어깨 가벼움'];

  for (let i = 90; i >= 1; i -= 1) {
    const d = new Date(base);
    d.setDate(d.getDate() - i);
    w += -0.03 + (deterministicRand(i + 100) - 0.5) * 0.34;
    const rec = {};
    if (deterministicRand(i) < 0.6) rec.att = true;
    if (deterministicRand(i + 200) < 0.8) rec.w = Math.round(w * 10) / 10;
    if (rec.att && deterministicRand(i + 300) < 0.16) rec.memo = memos[i % memos.length];
    if (Object.keys(rec).length) logs[formatDateKey(d)] = rec;
  }
  return logs;
}
