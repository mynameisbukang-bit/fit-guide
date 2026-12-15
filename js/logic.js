import { EX, CARDIO, CARDIO_ALTS, TPL, SPLITS, GOAL } from '../data/exercises.js';

const pad2 = (n) => String(n).padStart(2, '0');

export function formatDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getWeekStart(date) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const mondayOffset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - mondayOffset);
  return d;
}

export function calcBmi(heightCm, weightKg) {
  const hM = heightCm / 100;
  if (!(hM > 0) || !(weightKg > 0)) return 0;
  return weightKg / (hM * hM);
}

export function classifyBmi(bmiValue) {
  if (bmiValue < 18.5) return '저체중';
  if (bmiValue < 23) return '정상';
  if (bmiValue < 25) return '비만 전단계';
  if (bmiValue < 30) return '1단계 비만';
  return '2단계 비만';
}

export function getLatestWeight(logs = {}, fallbackWeight = 75) {
  const keys = Object.keys(logs)
    .filter((k) => logs[k] && Number.isFinite(logs[k].w))
    .sort();
  return keys.length ? logs[keys[keys.length - 1]].w : fallbackWeight;
}

export function calcGoalProgress({ startWeight, currentWeight, targetWeight, goal }) {
  if (
    !Number.isFinite(startWeight) ||
    !Number.isFinite(currentWeight) ||
    !Number.isFinite(targetWeight)
  ) {
    return 0;
  }
  if (goal === 'keep' || Math.abs(startWeight - targetWeight) < 0.1) {
    const diff = Math.abs(currentWeight - targetWeight);
    return Math.max(0, Math.min(1, 1 - diff / 3));
  }
  const span = targetWeight - startWeight;
  const moved = currentWeight - startWeight;
  const ratio = moved / span;
  return Math.max(0, Math.min(1, ratio));
}

function parseStrictNumber(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : NaN;
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return NaN;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : NaN;
  }
  return NaN;
}

export function parseWeightInput(raw) {
  const n = parseStrictNumber(raw);
  if (!Number.isFinite(n) || n < 30 || n > 250) {
    return { ok: false, error: '체중은 30~250kg 사이로 입력해 주세요' };
  }
  return { ok: true, value: Math.round(n * 10) / 10 };
}

export function validateProfileInput({ h, w, target }) {
  const hn = parseStrictNumber(h);
  const wn = parseStrictNumber(w);
  const tn = parseStrictNumber(target);
  if (
    !Number.isFinite(hn) || hn < 120 || hn > 230 ||
    !Number.isFinite(wn) || wn < 30 || wn > 250 ||
    !Number.isFinite(tn) || tn < 30 || tn > 250
  ) {
    return {
      ok: false,
      error: '키(120~230cm)와 현재·목표 체중(30~250kg)을 확인해 주세요',
    };
  }
  return {
    ok: true,
    h: Math.round(hn * 10) / 10,
    w: Math.round(wn * 10) / 10,
    target: Math.round(tn * 10) / 10,
  };
}

export function calcStreak(logs = {}, todayKey) {
  let count = 0;
  const cursor = parseDateKey(todayKey);
  if (!logs[formatDateKey(cursor)]?.att) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (logs[formatDateKey(cursor)]?.att) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function calcLongestStreak(logs = {}) {
  let best = 0;
  let cur = 0;
  let prev = null;
  const keys = Object.keys(logs).sort();
  for (const k of keys) {
    if (!logs[k]?.att) continue;
    const d = parseDateKey(k);
    if (prev && Math.round((d - prev) / 86400000) === 1) {
      cur += 1;
    } else {
      cur = 1;
    }
    if (cur > best) best = cur;
    prev = d;
  }
  return best;
}

export function getTodayDayIndex(logs = {}, daysPerWeek = 4, todayKey) {
  const totalAtt = Object.values(logs).filter((r) => r && r.att).length;
  const doneToday = logs[todayKey]?.att ? 1 : 0;
  const count = Math.max(0, totalAtt - doneToday);
  return count % Math.max(1, daysPerWeek);
}

export function buildYoutubeUrl(item) {
  if (!item) return 'https://www.youtube.com';
  if (typeof item.ytUrl === 'string' && /^https?:\/\//i.test(item.ytUrl.trim())) {
    return item.ytUrl.trim();
  }
  const query = item.ytQuery || `${item.n} 자세`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

const JOINT_FRIENDLY_MAP = {
  goblet: 'leg_press',
  pushup: 'chest_press',
  lunge: 'split_squat',
};

export function isAutoAdaptedSlot(origId, bmiValue) {
  return Boolean(
    bmiValue >= 25 && JOINT_FRIENDLY_MAP[origId] && EX[JOINT_FRIENDLY_MAP[origId]],
  );
}

export function generateProgram(profile, swaps = {}, customSlots = {}) {
  const h = Number(profile?.h) || 175;
  const w = Number(profile?.w) || 75;
  const goal = GOAL[profile?.goal] ? profile.goal : 'lose';
  const daysPerWeek = SPLITS[profile?.days] ? profile.days : 4;

  const g = GOAL[goal];
  const bmi = calcBmi(h, w);
  const bmiCategory = classifyBmi(bmi);

  const days = SPLITS[daysPerWeek].map((tk) => {
    const tpl = TPL[tk];
    let strengthSec = 0;
    let hasCustomSlot = false;

    const items = tpl.slots.map(([origId, kind], idx) => {
      const slot = `${tk}-${idx}`;
      const preset = g[kind];
      const userSwap = swaps[slot] && EX[swaps[slot]] ? swaps[slot] : null;
      const autoId =
        !userSwap && isAutoAdaptedSlot(origId, bmi) ? JOINT_FRIENDLY_MAP[origId] : null;
      const id = userSwap || autoId || origId;

      const custom = customSlots[slot];
      if (custom) hasCustomSlot = true;
      const s = Number.isFinite(custom?.s) ? Math.max(1, Math.min(8, Math.round(custom.s))) : preset.s;
      const rest = Number.isFinite(custom?.rest) ? Math.max(15, Math.min(240, Math.round(custom.rest))) : preset.rest;
      const r = typeof custom?.r === 'string' && custom.r.trim() ? custom.r.trim() : EX[id].r || preset.r;

      strengthSec += s * (40 + rest) + 60;
      return {
        slot,
        orig: origId,
        id,
        s,
        r,
        rest,
        swapped: Boolean(userSwap && userSwap !== origId),
        autoAdapted: Boolean(autoId),
        customized: Boolean(custom),
      };
    });

    const strength = Math.round(strengthSec / 60);
    let targetCardio =
      g.cardio +
      (tpl.cardioBonus || 0) +
      (goal === 'lose' && bmi >= 25 ? 5 : 0) -
      (bmi < 18.5 ? 6 : 0);

    let cardio = hasCustomSlot
      ? Math.max(10, Math.min(35, targetCardio))
      : Math.max(10, Math.min(targetCardio, 75 - 10 - strength));

    if (!hasCustomSlot && 10 + strength + cardio < 60) {
      cardio = Math.min(35, 60 - 10 - strength);
    }

    const cid = swaps[`cardio-${tk}`] && CARDIO[swaps[`cardio-${tk}`]] ? swaps[`cardio-${tk}`] : 'tread';
    return {
      tk,
      title: tpl.title,
      sub: tpl.sub,
      items,
      strength,
      cardio,
      cid,
      total: 10 + strength + cardio,
    };
  });

  const guidance =
    bmi >= 25
      ? `BMI ${bmi.toFixed(1)}(${bmiCategory}) 기준 관절 부담을 줄인 머신 중심 근력과 ${days[0].cardio}분 안팎의 유산소로 짰어요.`
      : bmi < 18.5
        ? `BMI ${bmi.toFixed(1)}(${bmiCategory}) 기준 근력 자극을 우선하고 유산소는 심폐 건강 위주로 짧게 잡았어요.`
        : `BMI ${bmi.toFixed(1)}(${bmiCategory})와 '${g.label}' 목표에 맞춰 근력과 유산소를 균형 있게 배분했어요.`;

  return { days, bmi, bmiCategory, guidance };
}

export function exportBackupPayload(state) {
  return {
    app: 'Fit Guide',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: { ...state.profile },
    logs: { ...state.logs },
    swaps: { ...(state.swaps || {}) },
    customSlots: { ...(state.customSlots || {}) },
  };
}

export function validateBackupPayload(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: '올바른 Fit Guide 백업 파일 형식이 아니에요.' };
  }
  const p = raw.profile;
  if (!p || typeof p !== 'object' || Array.isArray(p)) {
    return { ok: false, error: '백업 파일에 내 정보(profile)가 없어요.' };
  }
  const h = parseStrictNumber(p.h);
  const w = parseStrictNumber(p.w);
  const target = p.target === undefined ? w : parseStrictNumber(p.target);
  const startWeight = p.startWeight === undefined ? w : parseStrictNumber(p.startWeight);
  const days = Number(p.days);
  if (
    !(h >= 120 && h <= 230) ||
    !(w >= 30 && w <= 250) ||
    !(target >= 30 && target <= 250) ||
    !(startWeight >= 30 && startWeight <= 250)
  ) {
    return { ok: false, error: '키 또는 체중 값이 정상 범위(120~230cm / 30~250kg)를 벗어났어요.' };
  }
  if (!GOAL[p.goal] || ![3, 4, 5].includes(days)) {
    return { ok: false, error: '운동 목표 또는 주간 횟수 정보가 올바르지 않아요.' };
  }
  if (!raw.logs || typeof raw.logs !== 'object' || Array.isArray(raw.logs)) {
    return { ok: false, error: '기록(logs) 데이터 형식이 손상되었어요.' };
  }

  const cleanLogs = {};
  for (const [k, rec] of Object.entries(raw.logs)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !rec || typeof rec !== 'object') continue;
    const next = {};
    if (rec.att) next.att = true;
    if (rec.w !== undefined && rec.w !== null && Number.isFinite(Number(rec.w))) {
      const nw = Math.round(Number(rec.w) * 10) / 10;
      if (nw >= 30 && nw <= 250) next.w = nw;
    }
    if (typeof rec.memo === 'string' && rec.memo.trim()) next.memo = rec.memo.trim().slice(0, 120);
    if (typeof rec.routine === 'string' && rec.routine.trim()) next.routine = rec.routine.trim().slice(0, 40);
    if (Object.keys(next).length) cleanLogs[k] = next;
  }

  const cleanSwaps = {};
  if (raw.swaps && typeof raw.swaps === 'object' && !Array.isArray(raw.swaps)) {
    for (const [k, v] of Object.entries(raw.swaps)) {
      if (typeof v === 'string' && (EX[v] || CARDIO[v])) cleanSwaps[k] = v;
    }
  }

  const cleanCustomSlots = {};
  if (raw.customSlots && typeof raw.customSlots === 'object' && !Array.isArray(raw.customSlots)) {
    for (const [k, v] of Object.entries(raw.customSlots)) {
      if (!v || typeof v !== 'object') continue;
      const entry = {};
      if (Number.isFinite(Number(v.s))) entry.s = Math.max(1, Math.min(8, Math.round(Number(v.s))));
      if (Number.isFinite(Number(v.rest))) entry.rest = Math.max(15, Math.min(240, Math.round(Number(v.rest))));
      if (typeof v.r === 'string' && v.r.trim()) entry.r = v.r.trim().slice(0, 24);
      if (Object.keys(entry).length) cleanCustomSlots[k] = entry;
    }
  }

  return {
    ok: true,
    data: {
      profile: {
        h: Math.round(h * 10) / 10,
        w: Math.round(w * 10) / 10,
        startWeight: Math.round(startWeight * 10) / 10,
        target: Math.round(target * 10) / 10,
        goal: p.goal,
        days,
        onboarded: true,
      },
      logs: cleanLogs,
      swaps: cleanSwaps,
      customSlots: cleanCustomSlots,
    },
  };
}
