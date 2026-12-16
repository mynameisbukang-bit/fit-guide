import { EX, CARDIO, CARDIO_ALTS, TPL, SPLITS, GOAL } from '../data/exercises.js';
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
  parseWeightInput,
  validateProfileInput,
  isAutoAdaptedSlot,
} from './logic.js';
import {
  loadState,
  saveState,
  clearState,
  createDefaultState,
  generateSampleLogs,
} from './storage.js';
import { buildWeightLineChart, buildWeeklyBarChart } from './charts.js';

const WD = ['일', '월', '화', '수', '목', '금', '토'];

const ICONS = {
  spark:
    '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 C54 34 66 46 96 50 C66 54 54 66 50 96 C46 66 34 54 4 50 C34 46 46 34 50 4 Z" fill="#e2ff32"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  play:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
  swap:
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
  left:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
  right:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  flame:
    '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2s5 4.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 10.5 11C10.5 7 12 2 12 2zm0 20a7 7 0 0 0 7-7c0-1.4-.3-2.6-.8-3.7.5 3-1.6 6.7-6.2 6.7-2.4 0-4-1.5-4.6-3.3A7 7 0 0 0 12 22z"/></svg>',
};

const pad2 = (n) => String(n).padStart(2, '0');
const esc = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const $ = (id) => document.getElementById(id);

function getToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function isIosBrowser() {
  const ua = navigator.userAgent || '';
  return /iP(hone|ad|od)/i.test(ua);
}

function isStandaloneMode() {
  return Boolean(window.navigator.standalone) || window.matchMedia?.('(display-mode: standalone)').matches;
}

const S = loadState(window.localStorage);
let draft = null;
let wDraft = null;
let confirmReset = false;
let toastTimer = null;

function persist() {
  saveState(window.localStorage, S);
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

function haptic() {
  if (navigator.vibrate) navigator.vibrate(8);
}

function sortedLogKeys() {
  return Object.keys(S.logs).sort();
}

function timebarHtml(day, onDark) {
  return `<div class="timebar ${onDark ? 'on-dark' : ''}">
    <i class="tb-w" style="flex:5"></i>
    <i class="tb-s" style="flex:${day.strength}"></i>
    <i class="tb-c" style="flex:${day.cardio}"></i>
    <i class="tb-d" style="flex:5"></i>
  </div>`;
}

function viewOnboarding() {
  const p = S.profile;
  if (!draft || draft._mode !== 'onboard') {
    draft = {
      _mode: 'onboard',
      h: p.h || 175,
      w: p.w || 75,
      target: p.target || 72,
      goal: p.goal || 'lose',
      days: p.days || 4,
    };
  }
  return `
  <section class="onboard">
    <div class="onboard-logo">
      <img class="onboard-icon" src="icons/icon-180.png" alt="Fit Guide 아이콘">
      <div>
        <h1>Fit Guide</h1>
        <p class="muted">나만을 위한 60–75분 헬스 루틴</p>
      </div>
    </div>
    <p class="onboard-sub">키와 체중, 운동 목표를 알려주시면 바로 따라 할 수 있는 쉬운 동작과 유튜브 가이드로 루틴을 짜드릴게요.</p>

    <div class="field"><label for="ob-h">키</label><span><input type="number" id="ob-h" value="${draft.h}" inputmode="decimal"><span class="u">cm</span></span></div>
    <div class="field"><label for="ob-w">현재 체중</label><span><input type="number" step="0.1" id="ob-w" value="${draft.w}" inputmode="decimal"><span class="u">kg</span></span></div>
    <div class="field"><label for="ob-t">목표 체중</label><span><input type="number" step="0.1" id="ob-t" value="${draft.target}" inputmode="decimal"><span class="u">kg</span></span></div>

    <p class="sub-l">운동 목표</p>
    <div class="seg full">
      ${Object.entries(GOAL)
        .map(
          ([k, g]) =>
            `<button type="button" class="${draft.goal === k ? 'on' : ''}" data-act="seg" data-k="goal" data-v="${k}">${g.label}</button>`,
        )
        .join('')}
    </div>

    <p class="sub-l">주간 운동 횟수</p>
    <div class="seg full">
      ${[3, 4, 5]
        .map(
          (n) =>
            `<button type="button" class="${draft.days === n ? 'on' : ''}" data-act="seg" data-k="days" data-v="${n}">주 ${n}회</button>`,
        )
        .join('')}
    </div>

    <div style="margin-top:20px;display:flex;flex-direction:column;gap:10px">
      <button type="button" class="btn yellow full" data-act="onboardSave" id="btn-onboard-save">내 맞춤 프로그램 만들기</button>
      <button type="button" class="btn ghost full" data-act="loadSample" id="btn-onboard-sample">예시 데이터로 먼저 둘러보기</button>
    </div>
  </section>`;
}

function viewHome() {
  const today = getToday();
  const tk = formatDateKey(today);
  const prog = generateProgram(S.profile, S.swaps, S.customSlots);
  const di = getTodayDayIndex(S.logs, S.profile.days, tk);
  const day = prog.days[di];
  const rec = S.logs[tk] || {};
  const latestW = getLatestWeight(S.logs, S.profile.w);
  if (wDraft === null || !Number.isFinite(wDraft)) wDraft = rec.w ?? latestW;

  const ws = getWeekStart(today);
  let weekN = 0;
  const dots = [...Array(7)]
    .map((_, idx) => {
      const d = new Date(ws);
      d.setDate(d.getDate() + idx);
      const dk = formatDateKey(d);
      const r = S.logs[dk] || {};
      if (r.att) weekN += 1;
      const cls = [r.att ? 'att' : '', dk === tk ? 'today' : '', d > today ? 'future' : '']
        .filter(Boolean)
        .join(' ');
      return `<div>${'월화수목금토일'[idx]}<i class="${cls}">${d.getDate()}</i></div>`;
    })
    .join('');

  const showIosBanner = isIosBrowser() && !isStandaloneMode() && !S.iosHintDismissed;
  const weightSaved = rec.w !== undefined && Math.abs(rec.w - wDraft) < 0.05;

  return `
  <header class="top">
    <div class="brand">FIT GUIDE ${ICONS.spark}</div>
    <div class="top-right">
      <span class="date-pill">${today.getMonth() + 1}월 ${today.getDate()}일 ${WD[today.getDay()]}</span>
      <button type="button" class="avatar" data-act="profile" id="btn-avatar" aria-label="내 정보 및 데이터 관리">ME</button>
    </div>
  </header>

  ${
    showIosBanner
      ? `<div class="ios-tip" id="ios-tip">
          <span>사파리 하단 <b>공유 → 홈 화면에 추가</b>를 누르면 <b>Fit Guide</b> 앱 아이콘으로 설치돼요.</span>
          <button type="button" data-act="dismissIosTip" aria-label="안내 닫기">닫기</button>
        </div>`
      : ''
  }

  <h1 class="display">오늘은<br><span class="hl">${day.title}</span> 하는 날</h1>

  <section class="hero" data-act="gotoDay" data-i="${di}" id="hero-today">
    <div class="hero-top">
      <span class="chip dark">DAY ${di + 1} / ${prog.days.length}</span>
      <span class="hero-min"><b>${day.total}</b>분</span>
    </div>
    <h2>${day.sub}</h2>
    <p>${day.items.length}개 동작 · 유산소 ${day.cardio}분</p>
    ${timebarHtml(day, false)}
    <button type="button" class="btn yellow" data-act="gotoDay" data-i="${di}">운동 보기 →</button>
  </section>

  <div class="grid2">
    <section class="card checkin ${rec.att ? 'on' : ''}">
      <p class="label">출석 체크</p>
      <button type="button" class="check-btn" data-act="toggleAtt" id="btn-checkin" aria-label="오늘 출석 체크">${ICONS.check}</button>
      <p class="sub">${rec.att ? '오늘 출석 완료' : '눌러서 체크'}</p>
    </section>

    <section class="card weight">
      <p class="label">오늘 체중</p>
      <div class="wnum">
        <input class="w-input" type="number" step="0.1" inputmode="decimal" id="home-weight-input" value="${wDraft.toFixed(1)}" aria-label="오늘 체중 kg">
        <span>kg</span>
      </div>
      <div class="stepper">
        <button type="button" data-act="wstep" data-v="-0.5" id="btn-wminus5" aria-label="0.5kg 감소">−.5</button>
        <button type="button" data-act="wstep" data-v="-0.1" id="btn-wminus" aria-label="0.1kg 감소">−</button>
        <button type="button" data-act="wstep" data-v="0.1" id="btn-wplus" aria-label="0.1kg 증가">+</button>
        <button type="button" data-act="wstep" data-v="0.5" id="btn-wplus5" aria-label="0.5kg 증가">+.5</button>
      </div>
      <button type="button" class="btn small ${weightSaved ? 'ghost' : 'blue'}" data-act="wsave" id="btn-wsave">${weightSaved ? '저장됨 ✓' : '체중 저장'}</button>
    </section>
  </div>

  <section class="card">
    <div class="row-between">
      <p class="label">이번 주 출석</p>
      <p class="muted"><b style="color:var(--text)">${weekN}</b> / ${S.profile.days}회 목표</p>
    </div>
    <div class="weekdots">${dots}</div>
  </section>

  <section class="card ycard streak">
    <div>
      <p class="label">연속 출석</p>
      <b>${calcStreak(S.logs, tk)}</b><span class="unit">일</span>
      <p class="label" style="margin-top:6px">최장 기록 ${calcLongestStreak(S.logs)}일</p>
    </div>
    <div class="flame">${ICONS.flame}</div>
  </section>`;
}

function viewCal() {
  const today = getToday();
  const tk = formatDateKey(today);
  const currentMonthKey = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}`;
  const monthDate = S.month
    ? parseDateKey(`${S.month}-01`)
    : new Date(today.getFullYear(), today.getMonth(), 1);
  const y = monthDate.getFullYear();
  const mo = monthDate.getMonth();
  const monthPrefix = `${y}-${pad2(mo + 1)}`;
  const firstDow = new Date(y, mo, 1).getDay();
  const lastDay = new Date(y, mo + 1, 0).getDate();

  let cells = '';
  let attCount = 0;
  let wSum = 0;
  let wCount = 0;
  let wFirst = null;
  let wLast = null;

  for (let i = 0; i < firstDow; i += 1) cells += '<div></div>';
  for (let d = 1; d <= lastDay; d += 1) {
    const dt = new Date(y, mo, d);
    const dk = formatDateKey(dt);
    const r = S.logs[dk] || {};
    if (r.att) attCount += 1;
    if (Number.isFinite(r.w)) {
      wSum += r.w;
      wCount += 1;
      if (wFirst === null) wFirst = r.w;
      wLast = r.w;
    }
    const cls = ['cell', r.att ? 'att' : '', dk === tk ? 'today' : '', dt > today ? 'future' : '']
      .filter(Boolean)
      .join(' ');
    cells += `<button type="button" class="${cls}" data-act="day" data-k="${dk}" id="cell-${dk}">
      <span class="num">${d}</span>
      ${Number.isFinite(r.w) ? `<span class="wdot">${r.w.toFixed(1)}</span>` : ''}
    </button>`;
  }

  const recent = sortedLogKeys()
    .filter((k) => k.startsWith(monthPrefix))
    .reverse()
    .map((k) => {
      const r = S.logs[k];
      const dt = parseDateKey(k);
      const badge = r.att ? (r.routine ? esc(r.routine) : '출석') : '휴식';
      return `<li data-act="day" data-k="${k}">
        <div class="d">${dt.getDate()}일<small>${WD[dt.getDay()]}요일</small></div>
        <span class="chip ${r.att ? 'y' : 'g'}" style="height:24px;font-size:11px">${badge}</span>
        <span class="m">${esc(r.memo || '')}</span>
        <span class="w">${Number.isFinite(r.w) ? `${r.w.toFixed(1)}kg` : '–'}</span>
      </li>`;
    })
    .join('');

  const diff = wFirst !== null && wLast !== null ? wLast - wFirst : 0;

  return `
  <div class="large-title">
    <h1>${mo + 1}월</h1>
    <div class="monthnav">
      ${monthPrefix !== currentMonthKey ? `<button type="button" class="btn small ghost" data-act="monthToday">오늘</button>` : ''}
      <span class="muted" style="margin:0 4px">${y}</span>
      <button type="button" class="icon-btn" data-act="month" data-v="-1" id="btn-prev-month" aria-label="이전 달">${ICONS.left}</button>
      <button type="button" class="icon-btn" data-act="month" data-v="1" id="btn-next-month" aria-label="다음 달">${ICONS.right}</button>
    </div>
  </div>

  <section class="card">
    <div class="cal-head">${WD.map((w) => `<span>${w}</span>`).join('')}</div>
    <div class="cal-grid">${cells}</div>
    <div class="cal-legend">
      <span><i style="background:var(--yellow)"></i>출석</span>
      <span><i style="box-shadow:0 0 0 2px var(--blue-hi)"></i>오늘</span>
      <span>아래 숫자 = 체중(kg)</span>
    </div>
  </section>

  <section class="card">
    <div class="stat3">
      <div><small>이번 달 출석</small><b>${attCount}<span style="font-size:13px;color:var(--muted)">일</span></b></div>
      <div><small>평균 체중</small><b>${wCount ? (wSum / wCount).toFixed(1) : '–'}</b></div>
      <div><small>월간 변화</small><b style="color:${diff <= 0 ? 'var(--yellow)' : '#ff8a8e'}">${wCount >= 2 ? `${diff > 0 ? '+' : ''}${diff.toFixed(1)}` : '–'}</b></div>
    </div>
  </section>

  <section class="card">
    <div class="row-between">
      <p class="label">${mo + 1}월 기록</p>
      <p class="muted">날짜를 눌러 수정</p>
    </div>
    <ul class="recent">${recent || '<li class="muted" style="cursor:default">날짜를 눌러 출석이나 체중을 기록해 보세요</li>'}</ul>
  </section>`;
}

function viewDash() {
  const today = getToday();
  const tk = formatDateKey(today);
  const allWeightKeys = sortedLogKeys().filter((k) => Number.isFinite(S.logs[k].w));

  let filteredKeys = allWeightKeys;
  if (S.range !== 'all') {
    const from = new Date(today);
    from.setDate(from.getDate() - Number(S.range) + 1);
    filteredKeys = allWeightKeys.filter((k) => parseDateKey(k) >= from);
  }

  const pts = filteredKeys.map((k) => ({ t: parseDateKey(k).getTime(), w: S.logs[k].w }));
  const cur = getLatestWeight(S.logs, S.profile.w);
  const delta = pts.length > 1 ? pts[pts.length - 1].w - pts[0].w : 0;
  const b = calcBmi(S.profile.h, cur);
  const tgt = S.profile.target;
  const startWeight = Number.isFinite(S.profile.startWeight)
    ? S.profile.startWeight
    : allWeightKeys.length
      ? S.logs[allWeightKeys[0]].w
      : cur;

  const prog = calcGoalProgress({
    startWeight,
    currentWeight: cur,
    targetWeight: tgt,
    goal: S.profile.goal,
  });

  const mStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const mAtt = sortedLogKeys().filter((k) => S.logs[k].att && parseDateKey(k) >= mStart).length;
  const goalSoFar = Math.max(1, Math.round((today.getDate() / 7) * S.profile.days));
  const rate = Math.min(100, Math.round((mAtt / goalSoFar) * 100));

  const targetDiff = cur - tgt;
  const targetNote =
    Math.abs(targetDiff) < 0.2
      ? '목표 달성!'
      : S.profile.goal === 'muscle' && tgt > startWeight
        ? `${Math.max(0, tgt - cur).toFixed(1)}kg 증량 남음`
        : targetDiff > 0
          ? `${targetDiff.toFixed(1)}kg 남음`
          : `목표보다 ${Math.abs(targetDiff).toFixed(1)}kg 아래`;

  return `
  <div class="large-title">
    <h1>대시보드</h1>
    <button type="button" class="btn small ghost" data-act="profile">관리</button>
  </div>

  <section class="card">
    <div class="row-between">
      <p class="label">체중 변화</p>
      <div class="seg" id="seg-range">
        ${[
          [7, '1주'],
          [30, '1개월'],
          [90, '3개월'],
          ['all', '전체'],
        ]
          .map(
            ([v, label]) =>
              `<button type="button" class="${S.range === v ? 'on' : ''}" data-act="range" data-v="${v}">${label}</button>`,
          )
          .join('')}
      </div>
    </div>
    <div class="big-w">
      <b>${cur.toFixed(1)}</b><span>kg</span>
      ${pts.length > 1 ? `<span class="delta ${delta > 0 ? 'up' : ''}">${delta > 0 ? '▲' : '▼'} ${Math.abs(delta).toFixed(1)}kg</span>` : ''}
    </div>
    ${buildWeightLineChart(pts, tgt)}
  </section>

  <div class="grid2">
    <section class="card mini blue">
      <p class="label">현재 BMI</p>
      <b>${b.toFixed(1)}</b>
      <small>${classifyBmi(b)}</small>
    </section>
    <section class="card mini">
      <p class="label">이번 달 출석</p>
      <b>${mAtt}<span style="font-size:15px;color:var(--muted)">회</span></b>
      <small>목표 대비 ${rate}%</small>
    </section>
    <section class="card mini">
      <p class="label">연속 출석</p>
      <b>${calcStreak(S.logs, tk)}<span style="font-size:15px;color:var(--muted)">일</span></b>
      <small>최장 ${calcLongestStreak(S.logs)}일</small>
    </section>
    <section class="card mini">
      <p class="label">목표 체중</p>
      <b>${tgt.toFixed(1)}</b>
      <small>${targetNote}</small>
    </section>
  </div>

  <section class="card">
    <div class="row-between">
      <p class="label">목표 진행률</p>
      <p class="muted"><b style="color:var(--text)">${Math.round(prog * 100)}%</b></p>
    </div>
    <div class="progress"><i style="width:${(prog * 100).toFixed(1)}%"></i></div>
    <div class="row-between" style="margin-top:8px">
      <span class="muted">시작 ${startWeight.toFixed(1)}kg</span>
      <span class="muted">목표 ${tgt.toFixed(1)}kg</span>
    </div>
  </section>

  <section class="card">
    <div class="row-between">
      <p class="label">주간 출석 (최근 8주)</p>
      <p class="muted">점선 = 주 ${S.profile.days}회</p>
    </div>
    ${buildWeeklyBarChart(S.logs, today, S.profile.days)}
  </section>`;
}

function viewProg() {
  const today = getToday();
  const tk = formatDateKey(today);
  const p = S.profile;
  const prog = generateProgram(p, S.swaps, S.customSlots);
  const todayDi = getTodayDayIndex(S.logs, p.days, tk);
  if (S.day === null || S.day >= prog.days.length) S.day = todayDi;
  const day = prog.days[S.day];
  const C = CARDIO[day.cid];
  const outOfRange = day.total < 60 || day.total > 75;

  return `
  <div class="large-title">
    <h1>프로그램</h1>
    <button type="button" class="btn small ghost" data-act="profile" id="btn-edit-profile">정보 수정</button>
  </div>

  <section class="card profile">
    <div class="stats">
      <span class="chip g">${p.h}cm</span>
      <span class="chip g">${p.w.toFixed(1)}kg</span>
      <span class="chip g">주 ${p.days}회</span>
      <span class="chip y">${GOAL[p.goal].label}</span>
    </div>
    <p class="reco">${prog.guidance} 처음 2주는 <b>12–15회를 바른 자세로 겨우 마칠 무게</b>로 시작하세요.</p>
  </section>

  <div class="daychips" id="daychips">
    ${prog.days
      .map(
        (d, idx) => `<button type="button" class="daychip ${idx === S.day ? 'on' : ''}" data-act="pickDay" data-i="${idx}" id="day-${idx}">
          <small>DAY ${idx + 1}${idx === todayDi ? ' · 오늘' : ''}</small>
          <span>${d.title}</span>
        </button>`,
      )
      .join('')}
  </div>

  <section class="card daysum">
    <div class="row-between">
      <div>
        <h2>${day.title}</h2>
        <p class="muted" style="margin-top:2px">${day.sub}</p>
      </div>
      <span class="tot ${outOfRange ? 'warn' : ''}"><b>${day.total}</b>분</span>
    </div>
    ${timebarHtml(day, true)}
    <div class="legend">
      <span style="--c:rgba(255,255,255,0.38)">워밍업 5</span>
      <span style="--c:var(--blue-hi)">근력 ${day.strength}</span>
      <span style="--c:var(--yellow)">유산소 ${day.cardio}</span>
      <span style="--c:rgba(255,255,255,0.2)">정리 5</span>
    </div>
  </section>

  <div class="phase">
    <div class="ic">5′</div>
    <div class="t"><b>워밍업</b><small>트레드밀 가벼운 걷기 3분 + 관절 풀기 2분</small></div>
    <a class="yt-mini" href="${buildYoutubeUrl({ n: '헬스 운동 전 동적 스트레칭' })}" target="_blank" rel="noopener noreferrer" aria-label="워밍업 유튜브 영상">${ICONS.play}</a>
  </div>

  <p class="sect">근력 운동 · ${day.items.length}개</p>
  ${day.items
    .map((it, idx) => {
      const ex = EX[it.id];
      const badge = it.swapped
        ? `<p class="swapped">⇄ ${EX[it.orig].n} 대신 선택함</p>`
        : it.autoAdapted
          ? `<p class="swapped">✦ BMI 맞춤 추천 (관절 부담 완화)</p>`
          : '';
      return `<article class="ex">
        <div class="ex-num">${pad2(idx + 1)}</div>
        <div class="ex-body">
          <div class="ex-head">
            <h3>${esc(ex.n)}</h3>
            <span class="tag">${esc(ex.eq)}</span>
          </div>
          ${ex.cue ? `<p class="cue">${esc(ex.cue)}</p>` : ''}
          ${badge}
          <div class="ex-meta-row">
            <p class="ex-meta"><b>${it.s}세트</b> × ${esc(it.r)} · 휴식 ${it.rest}초${it.customized ? ' (수정됨)' : ''}</p>
            <button type="button" class="edit-pill" data-act="editSlot" data-slot="${it.slot}" data-id="${it.id}" data-s="${it.s}" data-r="${esc(it.r)}" data-rest="${it.rest}">조정</button>
          </div>
          <div class="ex-actions">
            <a class="btn yt" href="${buildYoutubeUrl(ex)}" target="_blank" rel="noopener noreferrer" id="yt-${it.slot}">${ICONS.play}영상 보기</a>
            <button type="button" class="btn ghost" data-act="swap" data-slot="${it.slot}" data-orig="${it.orig}" data-cur="${it.id}" id="swap-${it.slot}">${ICONS.swap}대체 운동</button>
          </div>
        </div>
      </article>`;
    })
    .join('')}

  <p class="sect">유산소</p>
  <article class="ex cardio">
    <div class="ex-num">${day.cardio}′</div>
    <div class="ex-body">
      <div class="ex-head">
        <h3>${esc(C.n)}</h3>
        <span class="tag">${esc(C.eq)}</span>
      </div>
      ${day.cid !== 'tread' ? `<p class="swapped">⇄ 인클라인 트레드밀 대신 선택함</p>` : ''}
      <div class="ex-meta-row">
        <p class="ex-meta"><b>${day.cardio}분</b> · ${esc(C.d)}</p>
      </div>
      <div class="ex-actions">
        <a class="btn yt" href="${buildYoutubeUrl(C)}" target="_blank" rel="noopener noreferrer">${ICONS.play}영상 보기</a>
        <button type="button" class="btn ghost" data-act="swapCardio" data-tk="${day.tk}" id="swap-cardio">${ICONS.swap}대체 운동</button>
      </div>
    </div>
  </article>

  <div class="phase">
    <div class="ic">5′</div>
    <div class="t"><b>정리 운동</b><small>하체 · 등 · 가슴 호흡 정리 스트레칭</small></div>
    <a class="yt-mini" href="${buildYoutubeUrl({ n: '헬스 운동 후 정적 스트레칭' })}" target="_blank" rel="noopener noreferrer" aria-label="정리 운동 유튜브 영상">${ICONS.play}</a>
  </div>`;
}

function sheetDay(k) {
  const r = S.logs[k] || {};
  const d = parseDateKey(k);
  const routines = [...SPLITS[S.profile.days].map((tk) => TPL[tk].title), '유산소/기타'];
  draft = { _mode: 'day', k, att: Boolean(r.att), routine: r.routine || '' };

  openSheet(`
    <h2>${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일</h2>
    <p class="desc">출석 여부와 체중, 운동 메모를 자유롭게 수정하세요</p>
    <div class="field">
      <label>운동 출석</label>
      <button type="button" class="switch ${draft.att ? 'on' : ''}" data-act="draftAtt" id="sw-att" aria-label="출석 여부"></button>
    </div>
    <div class="field">
      <label for="in-w">체중</label>
      <span><input type="number" step="0.1" inputmode="decimal" id="in-w" value="${Number.isFinite(r.w) ? r.w : ''}" placeholder="${getLatestWeight(S.logs, S.profile.w).toFixed(1)}"><span class="u">kg</span></span>
    </div>
    <p class="sub-l">한 운동 (선택)</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">
      ${routines
        .map(
          (name) =>
            `<button type="button" class="btn small ${draft.routine === name ? 'yellow' : 'ghost'}" data-act="pickRoutine" data-v="${esc(name)}">${esc(name)}</button>`,
        )
        .join('')}
    </div>
    <div class="field col">
      <label for="in-memo" style="margin-bottom:6px">메모</label>
      <textarea id="in-memo" placeholder="오늘 컨디션, 사용 무게 등을 적어두세요">${esc(r.memo || '')}</textarea>
    </div>
    <div class="actions">
      <button type="button" class="btn danger" data-act="dayDel" id="btn-day-del">기록 삭제</button>
      <button type="button" class="btn yellow" data-act="daySave" id="btn-day-save">저장</button>
    </div>`);
}

function sheetSwap(slot, orig, curId) {
  const cur = S.swaps[slot] || curId || orig;
  const optionIds = Array.from(new Set([orig, ...(EX[orig]?.alts || [])])).filter((id) => EX[id]);
  openSheet(`
    <h2>대체 운동 고르기</h2>
    <p class="desc">헬스장에 <b style="color:var(--text)">${esc(EX[orig].n)}</b> 기구가 없거나 자리가 찼다면 아래에서 골라 주세요. 고른 운동은 다음에도 그대로 유지돼요.</p>
    ${optionIds
      .map(
        (id, idx) => `<div class="opt ${id === cur ? 'on' : ''}" data-act="pickSwap" data-slot="${slot}" data-id="${id}" data-orig="${orig}">
          <span class="radio"></span>
          <span class="n"><b>${esc(EX[id].n)}</b><small>${idx === 0 ? '기본 운동 · ' : '대체 · '}${esc(EX[id].eq)}</small></span>
          <a class="play" href="${buildYoutubeUrl(EX[id])}" target="_blank" rel="noopener noreferrer" data-stop="1" aria-label="${esc(EX[id].n)} 영상 보기">${ICONS.play}</a>
        </div>`,
      )
      .join('')}`);
}

function sheetCardio(tk) {
  const cur = S.swaps[`cardio-${tk}`] || 'tread';
  const list = ['tread', ...CARDIO_ALTS];
  openSheet(`
    <h2>유산소 바꾸기</h2>
    <p class="desc">운동 시간(분)은 목표에 맞게 유지되고 기구만 바뀌어요.</p>
    ${list
      .map(
        (id, idx) => `<div class="opt ${id === cur ? 'on' : ''}" data-act="pickCardio" data-tk="${tk}" data-id="${id}">
          <span class="radio"></span>
          <span class="n"><b>${esc(CARDIO[id].n)}</b><small>${idx === 0 ? '기본 · ' : ''}${esc(CARDIO[id].d)}</small></span>
          <a class="play" href="${buildYoutubeUrl(CARDIO[id])}" target="_blank" rel="noopener noreferrer" data-stop="1" aria-label="${esc(CARDIO[id].n)} 영상 보기">${ICONS.play}</a>
        </div>`,
      )
      .join('')}`);
}

function sheetSlotEdit(slot, id, s, r, rest) {
  openSheet(`
    <h2>${esc(EX[id]?.n || '동작')} 조정</h2>
    <p class="desc">내 체력에 맞게 세트·횟수·휴식 시간을 바꿀 수 있어요.</p>
    <div class="field"><label for="ed-s">세트 수</label><span><input type="number" id="ed-s" min="1" max="8" value="${s}" inputmode="numeric"><span class="u">세트</span></span></div>
    <div class="field"><label for="ed-r">목표 횟수/시간</label><input type="text" id="ed-r" value="${esc(r)}" maxlength="24"></div>
    <div class="field"><label for="ed-rest">휴식 시간</label><span><input type="number" id="ed-rest" min="15" max="240" step="5" value="${rest}" inputmode="numeric"><span class="u">초</span></span></div>
    <div class="actions">
      <button type="button" class="btn ghost" data-act="slotReset" data-slot="${slot}">추천값으로 복구</button>
      <button type="button" class="btn yellow" data-act="slotSave" data-slot="${slot}">저장</button>
    </div>`);
}

function sheetProfile() {
  const p = S.profile;
  confirmReset = false;
  draft = { _mode: 'profile', ...p };
  openSheet(`
    <h2>내 정보 및 관리</h2>
    <p class="desc">정보를 바꾸면 60–75분 맞춤 프로그램이 즉시 다시 짜여요.</p>
    <div class="field"><label for="pf-h">키</label><span><input type="number" id="pf-h" value="${p.h}" inputmode="decimal"><span class="u">cm</span></span></div>
    <div class="field"><label for="pf-w">현재 체중</label><span><input type="number" step="0.1" id="pf-w" value="${p.w}" inputmode="decimal"><span class="u">kg</span></span></div>
    <div class="field"><label for="pf-t">목표 체중</label><span><input type="number" step="0.1" id="pf-t" value="${p.target}" inputmode="decimal"><span class="u">kg</span></span></div>

    <p class="sub-l">목표</p>
    <div class="seg full">
      ${Object.entries(GOAL)
        .map(
          ([k, g]) =>
            `<button type="button" class="${p.goal === k ? 'on' : ''}" data-act="seg" data-k="goal" data-v="${k}">${g.label}</button>`,
        )
        .join('')}
    </div>

    <p class="sub-l">주 운동 횟수</p>
    <div class="seg full">
      ${[3, 4, 5]
        .map(
          (n) =>
            `<button type="button" class="${p.days === n ? 'on' : ''}" data-act="seg" data-k="days" data-v="${n}">주 ${n}회</button>`,
        )
        .join('')}
    </div>

    <div class="actions">
      <button type="button" class="btn yellow full" data-act="profileSave" id="btn-profile-save">이 정보로 프로그램 짜기</button>
    </div>

    <p class="sub-l">데이터 백업 · 복원</p>
    <div class="backup">
      <button type="button" class="btn ghost small" data-act="exportBackup" id="btn-export">백업 내보내기</button>
      <button type="button" class="btn ghost small" data-act="importBackup" id="btn-import">백업 불러오기</button>
    </div>
    <div class="backup">
      <button type="button" class="btn ghost small" data-act="loadSample" id="btn-sample">예시 데이터 넣기</button>
      <button type="button" class="btn danger small" data-act="resetConfirm" id="btn-reset">전체 초기화</button>
    </div>`);
}

function openSheet(html) {
  $('sheet').innerHTML = `<div class="grabber"></div>${html}`;
  $('sheet').classList.add('open');
  $('sheet').setAttribute('aria-hidden', 'false');
  $('backdrop').classList.add('open');
}

function closeSheet() {
  confirmReset = false;
  $('sheet').classList.remove('open');
  $('sheet').setAttribute('aria-hidden', 'true');
  $('backdrop').classList.remove('open');
}

const VIEWS = { home: viewHome, cal: viewCal, dash: viewDash, prog: viewProg };

function render(resetScroll = false) {
  const onboarding = !S.profile.onboarded;
  $('tabbar').classList.toggle('hidden', onboarding);
  $('view').innerHTML = onboarding ? viewOnboarding() : VIEWS[S.tab]();

  document.querySelectorAll('.tab').forEach((btn) => {
    btn.classList.toggle('on', btn.dataset.tab === S.tab);
  });

  if (resetScroll) {
    $('scroll').scrollTop = 0;
  }
  if (!onboarding && S.tab === 'prog') {
    const activeChip = $('daychips')?.querySelector('.daychip.on');
    activeChip?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }
  persist();
}

async function handleExportBackup() {
  const payload = exportBackupPayload(S);
  const json = JSON.stringify(payload, null, 2);
  const filename = `fit-guide-backup-${formatDateKey(getToday())}.json`;

  try {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('백업 파일을 저장했어요');
  } catch {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(json);
      toast('백업 JSON을 클립보드에 복사했어요');
    }
  }
}

$('tabbar').addEventListener('click', (e) => {
  const btn = e.target.closest('.tab');
  if (!btn) return;
  S.tab = btn.dataset.tab;
  render(true);
});

$('backdrop').addEventListener('click', closeSheet);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('sheet').classList.contains('open')) closeSheet();
});

$('app').addEventListener('input', (e) => {
  if (e.target.id === 'home-weight-input') {
    const parsed = parseWeightInput(e.target.value);
    const todayRec = S.logs[formatDateKey(getToday())] || {};
    if (parsed.ok) {
      wDraft = parsed.value;
    }
    const saveBtn = $('btn-wsave');
    if (saveBtn) {
      const saved =
        parsed.ok && todayRec.w !== undefined && Math.abs(todayRec.w - parsed.value) < 0.05;
      saveBtn.textContent = saved ? '저장됨 ✓' : '체중 저장';
      saveBtn.classList.toggle('ghost', saved);
      saveBtn.classList.toggle('blue', !saved);
    }
  }
});

$('import-file').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const res = validateBackupPayload(parsed);
    if (!res.ok) {
      toast(res.error);
      return;
    }
    S.profile = res.data.profile;
    S.logs = res.data.logs;
    S.swaps = res.data.swaps;
    S.customSlots = res.data.customSlots;
    S.day = null;
    wDraft = null;
    closeSheet();
    render(true);
    toast('백업 데이터를 복원했어요');
  } catch {
    toast('JSON 파일을 읽을 수 없어요');
  }
});

$('app').addEventListener('click', (e) => {
  if (e.target.closest('[data-stop]')) return;
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const d = el.dataset;
  const tk = formatDateKey(getToday());
  const ensureToday = () => (S.logs[tk] = S.logs[tk] || {});

  switch (act) {
    case 'dismissIosTip':
      S.iosHintDismissed = true;
      render();
      break;

    case 'toggleAtt': {
      const r = ensureToday();
      r.att = !r.att;
      if (r.att) {
        const prog = generateProgram(S.profile, S.swaps, S.customSlots);
        r.routine = prog.days[getTodayDayIndex(S.logs, S.profile.days, tk)].title;
      } else {
        delete r.att;
        delete r.routine;
      }
      if (!Object.keys(r).length) delete S.logs[tk];
      haptic();
      render();
      toast(r.att ? '오늘 출석을 체크했어요' : '오늘 출석을 취소했어요');
      break;
    }

    case 'wstep': {
      const parsed = parseWeightInput($('home-weight-input')?.value);
      const base = parsed.ok ? parsed.value : wDraft ?? S.profile.w;
      wDraft = Math.max(30, Math.min(250, Math.round((base + Number(d.v)) * 10) / 10));
      render();
      break;
    }

    case 'wsave': {
      const parsed = parseWeightInput($('home-weight-input')?.value);
      if (!parsed.ok) {
        toast(parsed.error);
        break;
      }
      wDraft = parsed.value;
      ensureToday().w = parsed.value;
      S.profile.w = parsed.value;
      haptic();
      render();
      toast(`${parsed.value.toFixed(1)}kg 저장했어요`);
      break;
    }

    case 'gotoDay':
      e.stopPropagation();
      S.day = Number(d.i);
      S.tab = 'prog';
      render(true);
      break;

    case 'pickDay':
      S.day = Number(d.i);
      render();
      break;

    case 'month': {
      const cur = S.month ? parseDateKey(`${S.month}-01`) : new Date(getToday().getFullYear(), getToday().getMonth(), 1);
      cur.setMonth(cur.getMonth() + Number(d.v));
      S.month = `${cur.getFullYear()}-${pad2(cur.getMonth() + 1)}`;
      render();
      break;
    }

    case 'monthToday':
      S.month = null;
      render();
      break;

    case 'day':
      sheetDay(d.k);
      break;

    case 'draftAtt':
      draft.att = !draft.att;
      el.classList.toggle('on', draft.att);
      haptic();
      break;

    case 'pickRoutine':
      draft.routine = draft.routine === d.v ? '' : d.v;
      el.parentElement.querySelectorAll('button').forEach((b) => {
        const active = b.dataset.v === draft.routine;
        b.classList.toggle('yellow', active);
        b.classList.toggle('ghost', !active);
      });
      break;

    case 'daySave': {
      const k = draft.k;
      const wRaw = parseFloat($('in-w').value);
      const memo = $('in-memo').value.trim();
      const rec = {};
      if (draft.att) {
        rec.att = true;
        if (draft.routine) rec.routine = draft.routine;
      }
      if (Number.isFinite(wRaw)) {
        if (!(wRaw >= 30 && wRaw <= 250)) {
          toast('체중은 30~250kg 사이여야 해요');
          break;
        }
        rec.w = Math.round(wRaw * 10) / 10;
      }
      if (memo) rec.memo = memo;
      if (Object.keys(rec).length) S.logs[k] = rec;
      else delete S.logs[k];
      S.profile.w = getLatestWeight(S.logs, S.profile.w);
      if (k === tk) wDraft = rec.w ?? getLatestWeight(S.logs, S.profile.w);
      closeSheet();
      render();
      toast('기록을 저장했어요');
      break;
    }

    case 'dayDel':
      delete S.logs[draft.k];
      if (draft.k === tk) wDraft = null;
      S.profile.w = getLatestWeight(S.logs, S.profile.w);
      closeSheet();
      render();
      toast('기록을 삭제했어요');
      break;

    case 'range':
      S.range = d.v === 'all' ? 'all' : Number(d.v);
      render();
      break;

    case 'profile':
      sheetProfile();
      break;

    case 'seg':
      draft[d.k] = d.k === 'days' ? Number(d.v) : d.v;
      el.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el));
      break;

    case 'onboardSave': {
      const check = validateProfileInput({
        h: $('ob-h').value,
        w: $('ob-w').value,
        target: $('ob-t').value,
      });
      if (!check.ok) {
        toast(check.error);
        break;
      }
      S.profile = {
        h: check.h,
        w: check.w,
        startWeight: check.w,
        target: check.target,
        goal: draft.goal,
        days: draft.days,
        onboarded: true,
      };
      wDraft = check.w;
      S.day = 0;
      S.tab = 'prog';
      render(true);
      toast('맞춤 프로그램을 만들었어요');
      break;
    }

    case 'profileSave': {
      const check = validateProfileInput({
        h: $('pf-h').value,
        w: $('pf-w').value,
        target: $('pf-t').value,
      });
      if (!check.ok) {
        toast(check.error);
        break;
      }
      S.profile = {
        ...S.profile,
        h: check.h,
        w: check.w,
        startWeight: S.profile.startWeight ?? check.w,
        target: check.target,
        goal: draft.goal,
        days: draft.days,
        onboarded: true,
      };
      wDraft = check.w;
      S.day = null;
      closeSheet();
      S.tab = 'prog';
      render(true);
      toast('새 프로그램을 반영했어요');
      break;
    }

    case 'swap':
      sheetSwap(d.slot, d.orig, d.cur);
      break;

    case 'pickSwap': {
      const curBmi = calcBmi(S.profile.h, S.profile.w);
      if (d.id === d.orig && !isAutoAdaptedSlot(d.orig, curBmi)) {
        delete S.swaps[d.slot];
      } else {
        S.swaps[d.slot] = d.id;
      }
      haptic();
      closeSheet();
      render();
      toast(`${EX[d.id].n}(으)로 바꿨어요`);
      break;
    }

    case 'swapCardio':
      sheetCardio(d.tk);
      break;

    case 'pickCardio':
      if (d.id === 'tread') delete S.swaps[`cardio-${d.tk}`];
      else S.swaps[`cardio-${d.tk}`] = d.id;
      closeSheet();
      render();
      toast(`${CARDIO[d.id].n}(으)로 바꿨어요`);
      break;

    case 'editSlot':
      sheetSlotEdit(d.slot, d.id, Number(d.s), d.r, Number(d.rest));
      break;

    case 'slotSave': {
      const s = parseInt($('ed-s').value, 10);
      const r = $('ed-r').value.trim();
      const rest = parseInt($('ed-rest').value, 10);
      if (!(s >= 1 && s <= 8) || !r || !(rest >= 15 && rest <= 240)) {
        toast('세트(1~8), 횟수, 휴식(15~240초)을 확인해 주세요');
        break;
      }
      S.customSlots[d.slot] = { s, r, rest };
      closeSheet();
      render();
      toast('동작 설정을 저장했어요');
      break;
    }

    case 'slotReset':
      delete S.customSlots[d.slot];
      closeSheet();
      render();
      toast('추천 설정으로 되돌렸어요');
      break;

    case 'exportBackup':
      handleExportBackup();
      break;

    case 'importBackup':
      $('import-file').click();
      break;

    case 'loadSample': {
      const sampleLogs = generateSampleLogs(getToday());
      const latest = getLatestWeight(sampleLogs, 78.6);
      S.profile = {
        h: 175,
        w: latest,
        startWeight: 81.2,
        target: 75,
        goal: 'lose',
        days: 4,
        onboarded: true,
      };
      S.logs = sampleLogs;
      S.swaps = {};
      S.customSlots = {};
      S.day = null;
      S.month = null;
      wDraft = null;
      closeSheet();
      S.tab = 'home';
      render(true);
      toast('예시 데이터를 불러왔어요');
      break;
    }

    case 'resetConfirm':
      if (!confirmReset) {
        confirmReset = true;
        el.textContent = '한 번 더 누르면 삭제';
        toast('모든 기록을 지우려면 한 번 더 누르세요');
        break;
      }
      clearState(window.localStorage);
      Object.assign(S, createDefaultState());
      draft = null;
      wDraft = null;
      confirmReset = false;
      closeSheet();
      render(true);
      toast('모든 기록을 초기화했어요');
      break;
  }
});

/* ===== 실행 애니메이션 설정 =====
 * enabled: false로 바꾸면 실행 애니메이션을 꺼요.
 * oncePerSession: true면 앱을 처음 켤 때만 재생해요 (false면 새로고침마다 재생).
 * 속도 조절은 index.html의 --splash-speed 숫자를 바꾸면 돼요 (기본 1.3).
 */
const SPLASH_CONFIG = {
  enabled: true,
  oncePerSession: true,
  sessionKey: 'fitguide-splash-seen',
  baseDurationMs: 1550,
  failsafeBufferMs: 900,
};

function initSplash() {
  const el = $('splash');
  if (!el) return;

  const appShell = $('app');
  const markSeen = () => {
    if (!SPLASH_CONFIG.oncePerSession) return;
    try {
      window.sessionStorage.setItem(SPLASH_CONFIG.sessionKey, '1');
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  if (!SPLASH_CONFIG.enabled || document.documentElement.classList.contains('splash-skip')) {
    el.remove();
    return;
  }

  markSeen();

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    el.remove();
    return;
  }

  if (appShell) appShell.classList.add('splash-home-in');

  let dismissed = false;
  let timer = null;
  const cleanup = () => {
    if (dismissed) return;
    dismissed = true;
    if (timer) clearTimeout(timer);
    el.remove();
    if (appShell) {
      setTimeout(() => appShell.classList.remove('splash-home-in'), 500);
    }
  };

  const skipNow = () => {
    if (dismissed) return;
    el.classList.add('is-exiting');
    if (appShell) appShell.classList.remove('splash-home-in');
    setTimeout(cleanup, 210);
  };

  el.addEventListener('pointerdown', skipNow, { once: true });
  el.addEventListener('animationend', (e) => {
    if (e.target === el && (e.animationName === 'splashOut' || e.animationName === 'splashQuickOut')) {
      cleanup();
    }
  });

  const cssSpeed = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--splash-speed'));
  const speed = Number.isFinite(cssSpeed) && cssSpeed > 0 ? cssSpeed : 1.3;
  timer = setTimeout(cleanup, Math.round(SPLASH_CONFIG.baseDurationMs * speed) + SPLASH_CONFIG.failsafeBufferMs);
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

initSplash();
render(true);
