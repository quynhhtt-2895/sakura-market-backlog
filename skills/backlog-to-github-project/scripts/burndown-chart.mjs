// Draws the burndown as a self-contained SVG: one emphasised line (actual) over a neutral one (plan).
// The card has its own white surface, so it reads the same on the light and the dark GitHub theme.
const COLOR = {
  surface: '#ffffff', border: '#e1e1e1', ink: '#191919', muted: '#666666', grid: '#e7e7e7', axis: '#c2c2c2',
  actual: '#257de0', planned: '#8a8a8a',
};
const SIZE = { width: 760, height: 382 };
const PLOT = { left: 56, right: 628, top: 92, bottom: 340 };
const TICK_STEP = 20;

const TEXT = {
  vi: {
    title: 'Khối lượng còn lại cuối mỗi ngày (SWP)',
    subtitle: (from, to) => `Sprint 1, ${dayMonth(from)} – ${dayMonth(to)}/2027 · số liệu giả lập`,
    start: 'Bắt đầu', planned: 'Kế hoạch', actual: 'Thực tế',
    day: dayMonth,
    alt: (last) => `Burndown Sprint 1: kế hoạch về ${last.planned}, thực tế còn ${last.actual} SWP`,
  },
  ja: {
    title: '各営業日終了時点の残作業量（SWP）',
    subtitle: (from, to) => `スプリント1　2027/${monthDay(from)}～${monthDay(to)}　※研修用の模擬データ`,
    start: '開始', planned: '計画', actual: '実績',
    day: monthDay,
    alt: (last) => `スプリント1のバーンダウン：計画${last.planned}、実績は残り${last.actual} SWP`,
  },
};

function dayMonth(date) { return `${date.slice(8)}/${date.slice(5, 7)}`; }
function monthDay(date) { return `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`; }

/** `rows` are { date, planned, actual }; `total` is the scope at the start; `note` marks one day on the actual line. */
export function burndownSvg({ rows, total, note, language }) {
  const text = TEXT[language];
  const points = [{ label: text.start, planned: total, actual: total }, ...rows.map((r) => ({ label: text.day(r.date), ...r }))];
  const top = Math.ceil(total / TICK_STEP) * TICK_STEP;
  const x = (i) => PLOT.left + (i * (PLOT.right - PLOT.left)) / (points.length - 1);
  const y = (value) => PLOT.bottom - (value * (PLOT.bottom - PLOT.top)) / top;
  const path = (key) => points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ');
  const last = points.at(-1);
  const lastX = x(points.length - 1);

  const ticks = Array.from({ length: top / TICK_STEP + 1 }, (_, i) => i * TICK_STEP);
  const grid = ticks.map((t) => `<line x1="${PLOT.left}" x2="${PLOT.right}" y1="${y(t)}" y2="${y(t)}" stroke="${t ? COLOR.grid : COLOR.axis}"/>`
    + `<text x="${PLOT.left - 10}" y="${y(t) + 4}" text-anchor="end" class="muted">${t}</text>`).join('');
  const days = points.map((p, i) => `<text x="${x(i)}" y="${PLOT.bottom + 22}" text-anchor="middle" class="muted">${p.label}</text>`).join('');
  const line = (key, color) => `<path d="${path(key)}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const endpoint = (key, color, name) => `<circle cx="${lastX}" cy="${y(last[key])}" r="5" fill="${color}" stroke="${COLOR.surface}" stroke-width="2"/>`
    + `<text x="${lastX + 14}" y="${y(last[key]) + 5}"><tspan class="strong">${last[key]}</tspan> ${name}</text>`;

  const at = points.findIndex((p) => p.date === note.date);
  const noteY = y(points[at].actual) - 24;
  const annotation = `<line x1="${x(at)}" x2="${x(at)}" y1="${noteY + 6}" y2="${y(points[at].actual) - 7}" stroke="${COLOR.muted}"/>`
    + `<circle cx="${x(at)}" cy="${y(points[at].actual)}" r="4" fill="${COLOR.actual}" stroke="${COLOR.surface}" stroke-width="2"/>`
    + `<text x="${x(at) + 6}" y="${noteY + 4}" class="muted">${note[language]}</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE.width} ${SIZE.height}" width="${SIZE.width}" height="${SIZE.height}" role="img" aria-label="${text.alt(last)}">
<style>text{font:13px system-ui,-apple-system,"Segoe UI","Hiragino Sans","Yu Gothic UI",sans-serif;fill:${COLOR.ink}}.muted{fill:${COLOR.muted};font-size:12px}.title{font-size:16px;font-weight:600}.strong{font-weight:600}</style>
<rect x=".5" y=".5" width="${SIZE.width - 1}" height="${SIZE.height - 1}" rx="8" fill="${COLOR.surface}" stroke="${COLOR.border}"/>
<text x="24" y="34" class="title">${text.title}</text>
<text x="24" y="55" class="muted">${text.subtitle(rows[0].date, rows.at(-1).date)}</text>
${grid}
${days}
${line('planned', COLOR.planned)}
${line('actual', COLOR.actual)}
${annotation}
${endpoint('planned', COLOR.planned, text.planned)}
${endpoint('actual', COLOR.actual, text.actual)}
</svg>
`;
}
