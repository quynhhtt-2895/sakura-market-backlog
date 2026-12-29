// Fills the numbers of the Markdown files from the data, so the documents never disagree with the board.
//   <!-- table:name --> … <!-- /table -->   a whole table
//   <!--=name-->123<!--/=-->               one number or date inside a sentence
// Then it writes the link definitions behind every [#12] and checks issue numbers and relative links.
//   node update-docs.mjs [--check]         --check changes nothing and fails when a file is out of date
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { epics, groups, issues, leaves, byId, numberOf, TEAMS } from '../../../data/backlog/index.mjs';
import { LAB1_BY_EPIC } from '../../../data/lab1-estimate.mjs';
import { REVIEW_REASONS } from '../../../data/swp-review.mjs';
import { AS_OF, HOURS_LEFT, QUESTIONS_JA, SPRINT, WATCHED } from '../../../data/simulated-sprint-1.mjs';
import {
  FOCUS_HOURS_PER_DAY, HOURS_PER_SWP, MILESTONES, PEOPLE, PROJECT_DAYS, SPRINTS,
} from '../../../data/team-and-calendar.mjs';
import { burndownSvg } from './burndown-chart.mjs';
import { readData } from './github-graphql.mjs';
import { plan } from './plan-sprints.mjs';
import {
  burndown, checkLog, forecast, latestDayFor, milestoneDates, milestonesIf, statusAt, STATUSES,
} from './sprint-progress.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const DOCS = ['README.md', 'PREMISE.md', 'task-breakdown.md', 'estimate.md', 'progress-report.md', 'progress-report.ja.md', 'AI-report.md'];
const CHARTS = { vi: 'progress/burndown-sprint-1.vi.svg', ja: 'progress/burndown-sprint-1.ja.svg' };
const { repo } = readData('github-ids.json');
const { issues: scores, representatives } = readData('swp-scores.json');

const planned = plan(scores);
const logProblems = checkLog(planned);
if (logProblems.length) throw new Error(`Nhật ký sprint giả lập mâu thuẫn:\n${logProblems.join('\n')}`);
const outlook = forecast(scores, planned);

const swp = (list) => list.reduce((sum, { id }) => sum + scores[id].swp, 0);
const hours = (list) => swp(list) * HOURS_PER_SWP;
const days = (list) => hours(list) / FOCUS_HOURS_PER_DAY;
const ref = (key) => `[#${numberOf.get(key)}]`;
const refs = (list) => list.map(({ id }) => ref(id)).join(' ');
const vi = (n) => n.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + vi(Math.abs(n));
const dayMonth = (date) => `${date.slice(8)}/${date.slice(5, 7)}`;
const capitalise = (text) => text[0].toUpperCase() + text.slice(1);
const monthDay = (date) => `${Number(date.slice(5, 7))}/${Number(date.slice(8))}`;
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((cells) => `| ${cells.join(' | ')} |`).join('\n');
const inEpic = (epic) => leaves.filter((l) => l.epic === epic);
const isBridge = (issue) => issue.team === 'BrSE'; // specs and customer questions; LAB-1 counts them in P1–P3

const inSprint = (name) => leaves.filter((l) => planned[l.id].sprint === name);
const sprintIssues = inSprint(SPRINT);
const nextSprint = SPRINTS[SPRINTS.findIndex((s) => s.name === SPRINT) + 1];
const nextIssues = inSprint(nextSprint.name);
const statusNow = statusAt(AS_OF);
const withStatus = (status) => sprintIssues.filter((l) => statusNow.get(l.id) === status);
const burndownRows = burndown(scores, planned);
const [plannedMilestones, expectedMilestones] = [milestoneDates(planned), milestoneDates(outlook)];

const LEVELS = [[2, 'rất dễ'], [5, 'dễ'], [12, 'vừa'], [25, 'khó'], [65, 'rất khó']];
const levelOf = (points) => LEVELS.find(([max]) => points <= max)[1];

function epicNote(list) {
  const count = (test, text) => { const n = list.filter(test).length; return n ? [`${n} ${text}`] : []; };
  return [
    ...count((l) => l.clarify, 'câu hỏi khách'),
    ...count((l) => l.act === 'document' && !l.clarify, 'spec, kế hoạch'),
    ...count((l) => /test/.test(l.act), 'bộ test riêng'),
  ].join(', ') || 'chỉ có code';
}

function statusTable(names, notes) {
  return table(names, [
    ...STATUSES.map((s) => [s, withStatus(s).length, swp(withStatus(s)), notes[s](withStatus(s))]),
    [`**${notes.total}**`, `**${sprintIssues.length}**`, `**${swp(sprintIssues)}**`, ''],
  ]);
}

const TABLES = {
  'swp-review': () => table(
    ['Issue', 'Skill chấm (Scope × Complexity → SWP)', 'PL chốt', 'Lý do'],
    representatives.map((id) => {
      const s = scores[id];
      return [`${ref(id)} ${byId.get(id).title}`, `${s.initialScope} × ${s.initialComplexity} → ${s.initialSwp} (${levelOf(s.initialSwp)})`, `${s.swp} (${levelOf(s.swp)})`, REVIEW_REASONS[id] ?? 'Chờ PL chốt'];
    }),
  ),
  'spec-to-epic': () => table(['Spec LAB-4', 'Epic trên Project', 'Ghi chú'], epics.map((e) => [e.spec, `${ref(e.epic)} — ${e.title}`, e.note ?? ''])),
  'epic-totals': () => table(['Epic', 'Số issue', 'Tổng SWP', 'Tổng giờ', 'Ghi chú'], [
    ...epics.map((e) => [`${ref(e.epic)} ${e.title}`, inEpic(e.epic).length, swp(inEpic(e.epic)), vi(hours(inEpic(e.epic))), epicNote(inEpic(e.epic))]),
    ['**Tổng**', `**${leaves.length}**`, `**${swp(leaves)}**`, `**${vi(hours(leaves))}**`, ''],
  ]),
  'team-totals': () => table(['Vai trò', 'Số issue', 'SWP', 'Giờ', 'Số người trong kế hoạch'], Object.entries(TEAMS).map(([code, name]) => {
    const list = leaves.filter((l) => l.team === code);
    return [name, list.length, swp(list), vi(hours(list)), PEOPLE.filter((p) => p.skills.includes(code)).map((p) => p.code).join(', ')];
  })),
  'sprint-totals': () => table(['Sprint', 'Thời gian', 'Ngày làm việc', 'Số issue', 'SWP', 'Giờ', 'Mốc xong trong sprint'], SPRINTS.map(({ name, start, end }) => {
    const list = inSprint(name);
    const done = MILESTONES.filter(({ code }) => plannedMilestones[code] >= start && plannedMilestones[code] <= end);
    return [name, `${dayMonth(start)} – ${dayMonth(end)}`, PROJECT_DAYS.filter((d) => d.sprint === name).length, list.length, swp(list), vi(hours(list)),
      done.map(({ code, name: text }) => `${code} (${dayMonth(plannedMilestones[code])}): ${text}`).join('<br>')];
  })),
  'lab1-comparison': () => {
    const rows = LAB1_BY_EPIC.map(({ epic, md, from, why }) => {
      const now = days(inEpic(epic).filter((l) => !isBridge(l)));
      return { cells: [`${ref(epic)} ${epics.find((e) => e.epic === epic).title}`, `${md} (${from})`, vi(now), signed(now - md), why], md, now };
    });
    const total = (key) => rows.reduce((sum, r) => sum + r[key], 0);
    return table(['Phần', 'LAB-1 (MD)', 'LAB-5 (MD)', 'Chênh', 'Vì sao'], [
      ...rows.map((r) => r.cells),
      ['**Tổng phần làm và test**', `**${total('md')}**`, `**${vi(total('now'))}**`, `**${signed(total('now') - total('md'))}**`, 'Tổng gần nhau là tình cờ; từng dòng lệch hai chiều rồi bù cho nhau.'],
    ]);
  },
  'sprint-status': () => statusTable(['Trạng thái', 'Số issue', 'Tổng SWP', 'Ghi chú'], {
    total: 'Tổng Sprint 1',
    Todo: () => 'Mọi việc của sprint đều đã bắt đầu',
    'In Progress': (l) => `${refs(l)}, mỗi issue còn không quá một ngày làm`,
    'In Review': (l) => `${refs(l)}, review xong và trả lại để sửa`,
    Blocked: (l) => `${refs(l)}, chờ phía ngoài đội dự án`,
    Done: () => 'Đã nghiệm thu theo tiêu chí ghi trong từng issue',
  }),
  'sprint-status-ja': () => statusTable(['ステータス', '件数', 'SWP合計', '備考'], {
    total: 'スプリント1 合計',
    Todo: () => '本スプリントの作業はすべて着手済みです',
    'In Progress': (l) => `${refs(l)}　いずれも残り1日以内の作業です`,
    'In Review': (l) => `${refs(l)}　レビューの指摘を修正中です`,
    Blocked: (l) => `${refs(l)}　外部からの回答待ちです`,
    Done: () => '各課題に記載した受入条件を満たしています',
  }),
  burndown: () => table(['Cuối ngày', ...burndownRows.map((r) => dayMonth(r.date))], [
    ['Kế hoạch', ...burndownRows.map((r) => r.planned)], ['Thực tế', ...burndownRows.map((r) => r.actual)],
  ]),
  'burndown-ja': () => table(['営業日終了時点', ...burndownRows.map((r) => monthDay(r.date))], [
    ['計画', ...burndownRows.map((r) => r.planned)], ['実績', ...burndownRows.map((r) => r.actual)],
  ]),
  questions: () => questionTable(['Câu hỏi', 'Ngày gửi', 'Hạn trả lời', 'Việc đang chờ'], (q) => capitalise(q.title.replace(/^Chốt với .+?: /, '')), dayMonth),
  'questions-ja': () => questionTable(['確認事項', '送付日', 'ご回答希望日', '回答を待つ作業'], (q) => QUESTIONS_JA[q.id], monthDay),
  milestones: () => table(['Mốc', 'Kế hoạch', 'Dự kiến hiện nay', 'Lệch'], MILESTONES.map(({ code, name }) => [
    `${code}. ${name}`, dayMonth(plannedMilestones[code]), dayMonth(expectedMilestones[code]), slip(code) ? `chậm ${slip(code)} ngày làm việc` : 'không',
  ])),
  'milestones-ja': () => table(['マイルストーン', '計画', '現時点の見込み', '差異'], MILESTONES.map(({ code, nameJa }) => [
    `${code}. ${nameJa}`, monthDay(plannedMilestones[code]), monthDay(expectedMilestones[code]), slip(code) ? `${slip(code)}営業日の遅れ` : 'なし',
  ])),
};

/** Questions that go to the customer next sprint, in the order they are sent. */
function questionTable(head, ask, day) {
  const questions = nextIssues.filter((l) => l.clarify).sort((a, b) => planned[a.id].startHour - planned[b.id].startHour);
  return table(head, questions.map((q) => [
    `${ref(q.id)} ${ask(q)}`, day(outlook[q.id].end), day(outlook[q.id].done), refs(leaves.filter((l) => l.dep.includes(q.id))),
  ]));
}

/** Working days a milestone has moved back. */
function slip(code) {
  return PROJECT_DAYS.filter(({ date }) => date > plannedMilestones[code] && date <= expectedMilestones[code]).length;
}

/** The same dates in both languages: `name` for Vietnamese, `name-ja` for Japanese. */
const dates = (entries) => Object.fromEntries(entries.flatMap(([name, date]) => [[name, dayMonth(date)], [`${name}-ja`, monthDay(date)]]));
/** For each risk: the last day that is still harmless, and what one more working day of delay does to the milestones. */
const riskDates = Object.entries(WATCHED).flatMap(([name, ids]) => {
  const expected = ids.map((id) => outlook[id].done).sort().at(-1);
  const oneDayLater = PROJECT_DAYS.find((d) => d.date > expected).date;
  const moved = milestonesIf(scores, planned, ids, oneDayLater);
  return [
    [`${name}-latest`, latestDayFor(scores, planned, ids)], [`${name}-late`, oneDayLater],
    ...MILESTONES.map(({ code }) => [`${code}-if-${name}-late`, moved[code]]),
  ];
});
const lateNextSprint = nextIssues.filter((l) => outlook[l.id].done > nextSprint.end);
const bridge = leaves.filter(isBridge);
const incentive = inEpic('E14');
const VALUES = {
  epics: epics.length, groups: groups.length, leaves: leaves.length, issues: epics.length + issues.length,
  questions: leaves.filter((l) => l.clarify).length,
  specs: leaves.filter((l) => l.act === 'document' && !l.clarify).length,
  swp: swp(leaves), hours: vi(hours(leaves)),
  'max-swp': Math.max(...leaves.map((l) => scores[l.id].swp)),
  'max-hours': Math.max(...leaves.map((l) => scores[l.id].swp)) * HOURS_PER_SWP,
  'hours-per-swp': HOURS_PER_SWP,
  'bridge-issues': bridge.length, 'bridge-swp': swp(bridge), 'bridge-hours': vi(hours(bridge)), 'bridge-md': vi(days(bridge)),
  'build-swp': swp(leaves) - swp(bridge), 'build-hours': vi(hours(leaves) - hours(bridge)), 'build-md': vi(days(leaves) - days(bridge)),
  'incentive-issues': incentive.length, 'incentive-swp': swp(incentive), 'incentive-hours': vi(hours(incentive)),
  'low-confidence': leaves.filter((l) => scores[l.id].confidence === 'low').length,
  'done-swp': swp(withStatus('Done')), 'sprint-swp': swp(sprintIssues), 'left-swp': swp(sprintIssues) - swp(withStatus('Done')),
  'done-issues': withStatus('Done').length, 'sprint-issues': sprintIssues.length, 'left-issues': sprintIssues.length - withStatus('Done').length,
  'done-percent': Math.round((swp(withStatus('Done')) / swp(sprintIssues)) * 100),
  'left-ours': swp(withStatus('In Progress')) + swp(withStatus('In Review')), 'left-outside': swp(withStatus('Blocked')),
  'left-hours': Object.values(HOURS_LEFT).reduce((sum, h) => sum + h, 0),
  'next-issues': nextIssues.length, 'next-swp': swp(nextIssues), 'next-late': refs(lateNextSprint),
  ...dates([
    ...MILESTONES.flatMap(({ code }) => [[`${code}-plan`, plannedMilestones[code]], [`${code}-now`, expectedMilestones[code]]]),
    ...riskDates,
    ['sheet-sent', outlook['E14-16'].end],
    ['next-late-done', lateNextSprint.map((l) => outlook[l.id].done).sort().at(-1) ?? nextSprint.end],
  ]),
};

const lookUp = (source, name, file) => {
  if (!(name in source)) throw new Error(`${file}: không có "${name}"`);
  return source[name];
};

function fill(text, file) {
  const body = text.replaceAll('\r\n', '\n').replace(/\n*<!-- links -->[\s\S]*$/, '\n')
    .replace(/<!-- table:([\w-]+) -->[\s\S]*?<!-- \/table -->/g, (_, name) => `<!-- table:${name} -->\n${lookUp(TABLES, name, file)()}\n<!-- /table -->`)
    .replace(/<!--=([\w-]+)-->[\s\S]*?<!--\/=-->/g, (_, name) => `<!--=${name}-->${lookUp(VALUES, name, file)}<!--/=-->`);
  const numbers = [...new Set([...body.matchAll(/\[#(\d+)\]/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  if (!numbers.length) return body;
  return `${body.trimEnd()}\n\n<!-- links -->\n${numbers.map((n) => `[#${n}]: https://github.com/${repo}/issues/${n}`).join('\n')}\n`;
}

function problemsIn(text, file) {
  const known = new Map([...numberOf].map(([key, number]) => [number, key]));
  const problems = [];
  for (const [, n] of text.matchAll(/\[#(\d+)\]/g)) if (!known.has(Number(n))) problems.push(`${file}: không có issue #${n}`);
  for (const [, key, n] of text.matchAll(/(E\d\d(?:-\d\d)?) \(\[#(\d+)\]\)/g)) if (numberOf.get(key) !== Number(n)) problems.push(`${file}: ${key} là #${numberOf.get(key)}, không phải #${n}`);
  for (const [, key] of text.matchAll(/\b(E\d\d-\d\d)\b/g)) if (!numberOf.has(key)) problems.push(`${file}: không có mã ${key}`);
  for (const [, path] of text.matchAll(/\]\((\.{1,2}\/[^)#\s]+)[^)]*\)/g)) if (!existsSync(ROOT + path)) problems.push(`${file}: liên kết hỏng ${path}`);
  return problems;
}

const checkOnly = process.argv.includes('--check');
const outdated = [];
function save(path, content) {
  if (existsSync(ROOT + path) && readFileSync(ROOT + path, 'utf8') === content) return;
  outdated.push(path);
  if (!checkOnly) writeFileSync(ROOT + path, content);
}

mkdirSync(`${ROOT}progress`, { recursive: true });
const note = { date: '2027-01-06', vi: 'Phần cơ sở dữ liệu (#25) xong trễ 1 ngày', ja: 'DB構築（#25）の完了が1日遅延' };
for (const [language, path] of Object.entries(CHARTS)) save(path, burndownSvg({ rows: burndownRows, total: swp(sprintIssues), note, language }));

const problems = [];
for (const file of DOCS.filter((f) => existsSync(ROOT + f))) {
  const text = fill(readFileSync(ROOT + file, 'utf8'), file);
  save(file, text);
  problems.push(...problemsIn(text, file));
}
console.log(outdated.length ? `${checkOnly ? 'Chưa cập nhật' : 'Đã cập nhật'}: ${outdated.join(', ')}` : 'Mọi tài liệu đã khớp dữ liệu.');
if (problems.length) console.error(problems.join('\n'));
if (problems.length || (checkOnly && outdated.length)) process.exit(1);
