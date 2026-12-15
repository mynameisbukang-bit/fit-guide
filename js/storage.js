import { GOAL, SPLITS } from '../data/exercises.js';
import { formatDateKey } from './logic.js';

export const STORAGE_KEY = 'fitguide-app-v1';

const VALID_TABS = new Set(['home', 'cal', 'dash', 'prog']);
const VALID_RANGES = new Set([7, 30, 90, 'all']);

const isPlainObject = (v) => Boolean(v && typeof v === 'object' && !Array.isArray(v));

function numInRange(val, min, max, fallback) {
  const n = typeof val === 'number' ? val : typeof val === 'string' && val.trim() ? Number(val) : NaN;
  return Number.isFinite(n) && n >= min && n <= max ? Math.round(n * 10) / 10 : fallback;
}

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
    if (!isPlainObject(parsed)) return base;

    const rawProfile = isPlainObject(parsed.profile) ? parsed.profile : {};
    const h = numInRange(rawProfile.h, 120, 230, base.profile.h);
    const w = numInRange(rawProfile.w, 30, 250, base.profile.w);
    const target = numInRange(rawProfile.target, 30, 250, base.profile.target);
    const startWeight = numInRange(rawProfile.startWeight, 30, 250, w);
    const goal = GOAL[rawProfile.goal] ? rawProfile.goal : base.profile.goal;
    const days = SPLITS[rawProfile.days] ? Number(rawProfile.days) : base.profile.days;

    const cleanLogs = {};
    if (isPlainObject(parsed.logs)) {
      for (const [k, rec] of Object.entries(parsed.logs)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && isPlainObject(rec)) {
          cleanLogs[k] = rec;
        }
      }
    }

    const cleanSwaps = {};
    if (isPlainObject(parsed.swaps)) {
      for (const [k, v] of Object.entries(parsed.swaps)) {
        if (typeof v === 'string') cleanSwaps[k] = v;
      }
    }

    const cleanCustomSlots = {};
    if (isPlainObject(parsed.customSlots)) {
      for (const [k, v] of Object.entries(parsed.customSlots)) {
        if (isPlainObject(v)) cleanCustomSlots[k] = v;
      }
    }

    const tab = VALID_TABS.has(parsed.tab) ? parsed.tab : base.tab;
    const range = VALID_RANGES.has(parsed.range) ? parsed.range : base.range;
    const day =
      Number.isInteger(parsed.day) && parsed.day >= 0 && parsed.day < days ? parsed.day : null;
    const month =
      typeof parsed.month === 'string' && /^\d{4}-\d{2}$/.test(parsed.month) ? parsed.month : null;

    return {
      profile: {
        h,
        w,
        startWeight,
        target,
        goal,
        days,
        onboarded: Boolean(rawProfile.onboarded),
      },
      logs: cleanLogs,
      swaps: cleanSwaps,
      customSlots: cleanCustomSlots,
      tab,
      range,
      day,
      month,
      iosHintDismissed: Boolean(parsed.iosHintDismissed),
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
