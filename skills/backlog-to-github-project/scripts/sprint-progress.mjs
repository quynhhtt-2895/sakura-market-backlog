// Turns the status log of a sprint into the numbers of the progress report: status table, burndown, forecast.
//   node sprint-progress.mjs      check the log and print the numbers
import { byId, leaves } from '../../../data/backlog/index.mjs';
import { ANSWER_EXPECTED, AS_OF, HOURS_LEFT, LOG, SPRINT, WATCHED } from '../../../data/simulated-sprint-1.mjs';
import { FOCUS_HOURS_PER_DAY, MILESTONES, PROJECT_DAYS } from '../../../data/team-and-calendar.mjs';
import { readData } from './github-graphql.mjs';
import { doneDateOf, doneHourOf, hoursOf, lastDayOf, plan } from './plan-sprints.mjs';

export const STATUSES = ['Todo', 'In Progress', 'In Review', 'Blocked', 'Done'];
const SPRINT_DAYS = PROJECT_DAYS.filter((d) => d.sprint === SPRINT).map((d) => d.date);
const dayIndex = (date) => PROJECT_DAYS.findIndex((d) => d.date === date);
const endOfDay = (date) => (dayIndex(date) + 1) * FOCUS_HOURS_PER_DAY;

/** Status of every issue at the end of `date`. Issues the log does not mention are still Todo. */
export function statusAt(date) {
  const status = new Map(leaves.map((l) => [l.id, 'Todo']));
  for (const [day, id, value] of LOG) if (day <= date) status.set(id, value);
  return status;
}

const doneDate = (id) => LOG.find(([, issue, status]) => issue === id && status === 'Done')?.[0];

/** Returns a list of contradictions in the log; empty means it is plausible. */
export function checkLog(planned) {
  const problems = [];
  const started = new Map();
  let previousDay = '';
  for (const [day, id, status] of LOG) {
    if (day < previousDay) problems.push(`${day} ${id}: nhật ký không theo thứ tự ngày`);
    previousDay = day;
    if (!SPRINT_DAYS.includes(day)) problems.push(`${day} ${id}: không phải ngày làm việc của ${SPRINT}`);
    if (planned[id]?.sprint !== SPRINT) problems.push(`${id}: không nằm trong ${SPRINT}`);
    if (!STATUSES.includes(status)) problems.push(`${id}: trạng thái lạ ${status}`);
    if (started.has(id)) continue;
    started.set(id, day);
    if (status !== 'In Progress') problems.push(`${id}: phải bắt đầu bằng In Progress`);
    for (const dep of byId.get(id).dep) {
      if (!(doneDate(dep) <= day)) problems.push(`${id}: bắt đầu ngày ${day} khi ${dep} chưa xong`);
    }
  }
  const now = statusAt(AS_OF);
  for (const [id, status] of now) {
    if (planned[id].sprint !== SPRINT) continue;
    if (!started.has(id)) problems.push(`${id}: có trong ${SPRINT} nhưng nhật ký không nhắc tới`);
    if (status === 'Blocked' && !ANSWER_EXPECTED[id]) problems.push(`${id}: Blocked mà không có ngày hẹn`);
    if (['In Progress', 'In Review'].includes(status) && !HOURS_LEFT[id]) problems.push(`${id}: ${status} mà không ghi số giờ còn lại`);
  }
  return problems;
}

/** Points not yet done at the end of each day of the sprint, planned and actual. */
export function burndown(scores, planned) {
  const ids = leaves.map((l) => l.id).filter((id) => planned[id].sprint === SPRINT);
  const left = (isDone) => ids.filter((id) => !isDone(id)).reduce((sum, id) => sum + scores[id].swp, 0);
  return SPRINT_DAYS.map((date) => ({
    date,
    planned: left((id) => planned[id].done <= date),
    actual: left((id) => doneDate(id) <= date),
  }));
}

/**
 * New end dates after the sprint. The person and the order of work stay as planned; an issue only moves back when the
 * person is still busy or something it waits for is not ready. `answers` replaces the expected answer dates.
 */
export function forecast(scores, planned, answers = {}) {
  const expected = { ...ANSWER_EXPECTED, ...answers };
  const now = statusAt(AS_OF);
  const restart = endOfDay(AS_OF);
  const result = {};
  const freeAt = {};
  for (const id of Object.keys(planned).sort((a, b) => planned[a].startHour - planned[b].startHour)) {
    const { assignee, startHour } = planned[id];
    const status = now.get(id);
    if (status === 'Done') { result[id] = { doneHour: endOfDay(doneDate(id)), done: doneDate(id) }; continue; }
    if (expected[id]) { result[id] = { doneHour: endOfDay(expected[id]), done: expected[id] }; continue; }
    const start = Math.max(restart, status === 'Todo' ? startHour : 0, freeAt[assignee] ?? 0, ...byId.get(id).dep.map((d) => result[d].doneHour));
    const end = start + (HOURS_LEFT[id] ?? hoursOf(scores, id));
    freeAt[assignee] = end;
    result[id] = { doneHour: doneHourOf(id, end), done: doneDateOf(id, end), end: lastDayOf(end).date };
  }
  return result;
}

/** The day each milestone is reached, from any table that has a `done` date per issue. */
export function milestoneDates(table) {
  return Object.fromEntries(MILESTONES.map(({ code, issues }) => {
    const ids = issues === 'all' ? leaves.map((l) => l.id) : issues;
    return [code, ids.map((id) => table[id].done).sort().at(-1)];
  }));
}

/** Milestones when every issue in `ids` is finished (or answered) on `date`. */
export const milestonesIf = (scores, planned, ids, date) =>
  milestoneDates(forecast(scores, planned, Object.fromEntries(ids.map((id) => [id, date]))));

/** The last day `ids` can be finished or answered without moving any milestone further back than the forecast does. */
export function latestDayFor(scores, planned, ids) {
  const target = milestoneDates(forecast(scores, planned));
  const holds = (date) => Object.entries(milestonesIf(scores, planned, ids, date)).every(([code, day]) => day <= target[code]);
  return PROJECT_DAYS.map((d) => d.date).filter((date) => date > AS_OF && holds(date)).at(-1);
}

if (process.argv[1]?.endsWith('sprint-progress.mjs')) {
  const scores = readData('swp-scores.json').issues;
  const planned = plan(scores);
  const problems = checkLog(planned);
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

  const now = statusAt(AS_OF);
  for (const status of STATUSES) {
    const ids = [...now].filter(([id, s]) => s === status && planned[id].sprint === SPRINT).map(([id]) => id);
    console.log(`${status}: ${ids.length} issue, ${ids.reduce((s, id) => s + scores[id].swp, 0)} SWP ${ids.join(' ')}`);
  }
  for (const { date, planned: p, actual } of burndown(scores, planned)) console.log(`${date}  kế hoạch ${p}  thực tế ${actual}`);
  const [before, after] = [milestoneDates(planned), milestoneDates(forecast(scores, planned))];
  for (const { code, name } of MILESTONES) console.log(`${code} ${before[code]} → ${after[code]}  ${name}`);
  for (const ids of Object.values(WATCHED)) console.log(`${ids.join(', ')}: xong muộn nhất ${latestDayFor(scores, planned, ids)} thì không mốc nào lùi thêm.`);
}
