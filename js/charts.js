import { formatDateKey, getWeekStart } from './logic.js';

export function buildWeightLineChart(points, targetWeight) {
  if (!Array.isArray(points) || points.length < 2) {
    return '<p class="chart-empty">체중 기록이 2개 이상 모이면 변화 그래프가 그려져요</p>';
  }

  const W = 320;
  const H = 176;
  const pl = 4;
  const pr = 50;
  const pt = 14;
  const pb = 26;

  const weights = points.map((p) => p.w);
  let mn = Math.min(...weights);
  let mx = Math.max(...weights);
  const pad = Math.max(0.4, (mx - mn) * 0.18);
  mn -= pad;
  mx += pad;

  const t0 = points[0].t;
  const t1 = points[points.length - 1].t;
  const spanT = t1 - t0 || 1;
  const x = (t) => pl + ((t - t0) / spanT) * (W - pl - pr);
  const y = (w) => pt + (1 - (w - mn) / (mx - mn)) * (H - pt - pb);

  const linePath = points
    .map((p, idx) => `${idx ? 'L' : 'M'}${x(p.t).toFixed(1)},${y(p.w).toFixed(1)}`)
    .join('');
  const areaPath = `${linePath}L${x(t1).toFixed(1)},${H - pb}L${x(t0).toFixed(1)},${H - pb}Z`;

  const grid = [0.15, 0.5, 0.85]
    .map((ratio) => {
      const val = mn + (mx - mn) * ratio;
      const yy = y(val).toFixed(1);
      return `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3 4"/>
        <text x="${W - pr + 12}" y="${Number(yy) + 3.5}" class="chart-axis">${val.toFixed(1)}</text>`;
    })
    .join('');

  let targetLine = '';
  if (Number.isFinite(targetWeight) && targetWeight >= mn && targetWeight <= mx) {
    const ty = y(targetWeight).toFixed(1);
    targetLine = `<line x1="${pl}" x2="${W - pr}" y1="${ty}" y2="${ty}" stroke="rgba(226,255,50,0.45)" stroke-dasharray="4 3"/>`;
  }

  const fmtDate = (t) => {
    const d = new Date(t);
    return `${d.getMonth() + 1}/${d.getDate()}`;
  };

  const lp = points[points.length - 1];
  const dots =
    points.length <= 16
      ? points
          .map(
            (p) =>
              `<circle cx="${x(p.t).toFixed(1)}" cy="${y(p.w).toFixed(1)}" r="2.8" fill="var(--blue-hi)"/>`,
          )
          .join('')
      : '';

  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="체중 변화 그래프">
    <defs>
      <linearGradient id="weightAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4535F2" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#4535F2" stop-opacity="0"/>
      </linearGradient>
    </defs>
    ${grid}
    ${targetLine}
    <path d="${areaPath}" fill="url(#weightAreaGrad)"/>
    <path d="${linePath}" fill="none" stroke="var(--blue-hi)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    <circle cx="${x(lp.t).toFixed(1)}" cy="${y(lp.w).toFixed(1)}" r="9" fill="rgba(226,255,50,0.2)"/>
    <circle cx="${x(lp.t).toFixed(1)}" cy="${y(lp.w).toFixed(1)}" r="4.5" fill="var(--yellow)"/>
    <text x="${pl}" y="${H - 6}" class="chart-axis">${fmtDate(t0)}</text>
    <text x="${((W - pr) / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="chart-axis">${fmtDate((t0 + t1) / 2)}</text>
    <text x="${W - pr}" y="${H - 6}" text-anchor="end" class="chart-axis">${fmtDate(t1)}</text>
  </svg>`;
}

export function buildWeeklyBarChart(logs = {}, todayDate = new Date(), weeklyGoal = 4) {
  const W = 320;
  const H = 136;
  const pb = 24;
  const pt = 14;
  const ws = getWeekStart(todayDate);
  const weeks = [];

  for (let i = 7; i >= 0; i -= 1) {
    const start = new Date(ws);
    start.setDate(start.getDate() - i * 7);
    let count = 0;
    for (let j = 0; j < 7; j += 1) {
      const d = new Date(start);
      d.setDate(d.getDate() + j);
      if (logs[formatDateKey(d)]?.att) count += 1;
    }
    weeks.push({ start, count });
  }

  const max = 7;
  const bw = 24;
  const gap = (W - bw * 8) / 8;
  const y = (v) => pt + (1 - v / max) * (H - pt - pb);
  const goalY = y(Math.min(7, Math.max(1, weeklyGoal)));

  const bars = weeks
    .map((wk, idx) => {
      const xx = gap / 2 + idx * (bw + gap);
      const yy = y(wk.count);
      const isCur = idx === 7;
      const barH = Math.max(0, H - pb - yy);
      const label = isCur ? '이번주' : `${wk.start.getMonth() + 1}/${wk.start.getDate()}`;
      return `<rect x="${xx.toFixed(1)}" y="${y(7).toFixed(1)}" width="${bw}" height="${(H - pb - y(7)).toFixed(1)}" rx="8" fill="rgba(255,255,255,0.04)"/>
        <rect x="${xx.toFixed(1)}" y="${yy.toFixed(1)}" width="${bw}" height="${barH.toFixed(1)}" rx="8" fill="${isCur ? 'var(--yellow)' : 'var(--blue)'}"/>
        <text x="${(xx + bw / 2).toFixed(1)}" y="${(yy - 5).toFixed(1)}" text-anchor="middle" style="fill:${isCur ? 'var(--yellow)' : '#d2d2dc'};font-weight:800;font-size:10.5px">${wk.count || ''}</text>
        <text x="${(xx + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="chart-axis">${label}</text>`;
    })
    .join('');

  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="주간 출석 막대그래프">
    ${bars}
    <line x1="0" x2="${W}" y1="${goalY.toFixed(1)}" y2="${goalY.toFixed(1)}" stroke="rgba(226,255,50,0.55)" stroke-dasharray="4 4"/>
  </svg>`;
}
