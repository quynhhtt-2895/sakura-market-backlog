// What the GitHub Project has to show, computed from the data. Nothing here touches the network.
//   node project-definition.mjs      check the definition, print the totals and a few samples
import { epics, groups, issues, leaves, numberOf } from '../../../data/backlog/index.mjs';
import { AS_OF, LOG, SPRINT } from '../../../data/simulated-sprint-1.mjs';
import { HOURS_PER_SWP, MILESTONES, PEOPLE, SPRINTS } from '../../../data/team-and-calendar.mjs';
import { readData } from './github-graphql.mjs';
import { plan } from './plan-sprints.mjs';
import { forecast, milestoneDates, statusAt } from './sprint-progress.mjs';

/** Starts every text about the simulated sprint, so that nobody takes it for real progress. */
export const SIMULATED = '**[Giả lập LAB-5]**';

const F = {
  status: 'Status', sprint: 'Sprint', person: 'Phụ trách (giả định)', swp: 'SWP', hours: 'Giờ ước lượng', epic: 'Epic',
  priority: 'Ưu tiên', start: 'Bắt đầu (kế hoạch)', end: 'Xong (kế hoạch)', childSwp: 'Tổng SWP con', childHours: 'Tổng giờ con',
};

const option = (name, color = 'GRAY', description = '') => ({ name, color, description });
const epicOption = ({ epic, title }) => `${epic} ${title.split(/[:(]/)[0].trim()}`;

export const FIELDS = [
  { name: F.status, type: 'SINGLE_SELECT', options: [
    option('Todo', 'GRAY', 'Chưa bắt đầu'),
    option('In Progress', 'BLUE', 'Đang làm'),
    option('In Review', 'YELLOW', 'Đang review hoặc đang sửa theo review'),
    option('Blocked', 'RED', 'Chờ khách hoặc chờ bên ngoài đội'),
    option('Done', 'GREEN', 'Đạt hết tiêu chí nghiệm thu'),
  ] },
  { name: F.sprint, type: 'ITERATION', duration: 14, iterations: SPRINTS.map(({ name, start }) => ({ title: name, startDate: start, duration: 14 })) },
  { name: F.person, type: 'SINGLE_SELECT', options: PEOPLE.map((p) => option(p.code, 'GRAY', p.note)) },
  { name: F.swp, type: 'NUMBER' },
  { name: F.hours, type: 'NUMBER' },
  { name: F.epic, type: 'SINGLE_SELECT', options: epics.map((e) => option(epicOption(e), e.constraint ? 'ORANGE' : 'GRAY', e.constraint ? 'Ràng buộc đặc thù của Product A' : '')) },
  { name: F.priority, type: 'SINGLE_SELECT', options: [option('P0', 'ORANGE', 'Cần cho luồng chính'), option('P1', 'GRAY', 'Làm sau P0')] },
  { name: F.start, type: 'DATE' },
  { name: F.end, type: 'DATE' },
  { name: F.childSwp, type: 'NUMBER' },
  { name: F.childHours, type: 'NUMBER' },
];

const LIST = ['Title', F.status, F.sprint, F.person, F.swp, F.hours, F.priority];
export const VIEWS = [
  { name: `Board ${SPRINT}`, layout: 'board', filter: `sprint:"${SPRINT}"`, columnsBy: F.status, show: ['Title', F.swp, F.hours, F.person, F.epic] },
  { name: 'Theo epic', layout: 'table', filter: 'has:swp', groupBy: F.epic, sortBy: F.start, show: LIST },
  { name: 'Theo sprint', layout: 'table', filter: 'has:swp', groupBy: F.sprint, sortBy: F.start, show: ['Title', F.status, F.person, F.swp, F.hours, F.epic] },
  { name: 'Theo người', layout: 'table', filter: 'has:swp', groupBy: F.person, sortBy: F.start, show: ['Title', F.status, F.sprint, F.swp, F.hours, F.epic] },
  { name: 'Chờ khách', layout: 'table', filter: 'label:"wait:khách"', sortBy: F.start, show: ['Title', F.status, F.sprint, F.start, F.end, F.person] },
  { name: 'Tổng theo epic', layout: 'table', filter: 'label:epic', show: ['Title', F.status, 'Sub-issues progress', F.childSwp, F.childHours, F.start, F.end] },
  // Without `has:swp` the epic is listed too, and GitHub folds the issues away below it.
  { name: '完納奨励金', layout: 'table', filter: `has:swp epic:"${epicOption(epics.find((e) => e.constraint))}"`, sortBy: F.start, show: [...LIST, 'Parent issue'] },
];
// No roadmap view: the API cannot choose its date fields, and without them it stays empty.

const { issues: scores } = readData('swp-scores.json');
const planned = plan(scores);
const statusNow = statusAt(AS_OF);
const swpOf = (list) => list.reduce((sum, { id }) => sum + scores[id].swp, 0);
const dayMonth = (date) => `${date.slice(8)}/${date.slice(5, 7)}`;

function valuesOfLeaf({ id, pri }) {
  const { sprint, assignee, start, done } = planned[id];
  const { swp } = scores[id];
  return {
    [F.status]: statusNow.get(id), [F.sprint]: sprint, [F.person]: assignee, [F.swp]: swp, [F.hours]: swp * HOURS_PER_SWP,
    [F.priority]: pri, [F.start]: start, [F.end]: done,
  };
}

/** Epics and group issues have no score of their own: everything comes from the issues below them. */
function valuesOfParent({ pri }, children) {
  const statuses = children.map(({ id }) => statusNow.get(id));
  const status = ['Todo', 'Done'].find((s) => statuses.every((value) => value === s)) ?? 'In Progress';
  const dates = (key) => children.map(({ id }) => planned[id][key]).sort();
  return {
    [F.status]: status, [F.priority]: pri, [F.start]: dates('start')[0], [F.end]: dates('done').at(-1),
    [F.childSwp]: swpOf(children), [F.childHours]: swpOf(children) * HOURS_PER_SWP,
  };
}

/** One row per issue on the Project: its key in data/backlog and the value of every field that must be filled. */
export const ROWS = [...epics, ...issues].map((item) => {
  const epic = { [F.epic]: epicOption(epics.find((e) => e.epic === item.epic)) };
  if (item.id && !item.group) return { key: item.id, values: { ...valuesOfLeaf(item), ...epic } };
  const children = leaves.filter((l) => (item.id ? l.parent === item.id : l.epic === item.epic));
  return { key: item.id ?? item.epic, values: { ...valuesOfParent(item, children), ...epic } };
});

/** Issues and groups that are Done in the simulated sprint are closed on GitHub, so the progress bar of their epic is right. */
export const isDone = (key) => ROWS.find((row) => row.key === key).values[F.status] === 'Done';

/** The comment that tells what happened to an issue in the simulated sprint; null when nothing did. */
export function historyOf(key) {
  const steps = LOG.filter(([, id]) => id === key).map(([day, , status, note]) => `- ${dayMonth(day)}: ${status}.${note ? ` ${note}` : ''}`);
  return steps.length ? `${SIMULATED} Diễn biến trong ${SPRINT}. Chưa ai làm thật và khách chưa trả lời thật.\n\n${steps.join('\n')}` : null;
}

export function projectInfo(repo) {
  const url = `https://github.com/${repo}`;
  return {
    title: 'Sakura Market — Backlog LAB-5 (Product A)',
    shortDescription: 'Backlog hệ thống hỗ trợ vận hành chợ bán buôn thủy sản. Tiến độ Sprint 1 là giả lập.',
    readme: `Backlog của LAB-5, Product A: hệ thống hỗ trợ vận hành chợ bán buôn thủy sản. Tài liệu đi kèm: ${url}

**Tiến độ ở đây là giả lập.** Chưa ai làm các issue này. Người phụ trách là mã giả định.

| Trường | Cách đọc |
| --- | --- |
| ${F.status} | Trạng thái cuối ${SPRINT}, ngày ${dayMonth(AS_OF)}/${AS_OF.slice(0, 4)} |
| ${F.swp} | Khối lượng công việc, đã qua bước review của PL |
| ${F.hours} | SWP × ${HOURS_PER_SWP}, xem [estimate.md](${url}/blob/main/estimate.md) |
| ${F.childSwp}, ${F.childHours} | Chỉ có ở epic và issue nhóm, cộng từ các issue con |
| ${F.start}, ${F.end} | Kế hoạch ban đầu. Issue hỏi khách tính là xong khi khách trả lời |
`,
  };
}

/** The status update shown at the top of the Project. */
export function statusUpdate(repo) {
  const sprintIssues = leaves.filter(({ id }) => planned[id].sprint === SPRINT);
  const done = sprintIssues.filter(({ id }) => isDone(id));
  const [before, now] = [milestoneDates(planned), milestoneDates(forecast(scores, planned))];
  const late = MILESTONES.filter(({ code }) => now[code] > before[code]);
  const waiting = sprintIssues.filter(({ id }) => statusNow.get(id) === 'Blocked').map(({ id }) => `${repo}#${numberOf.get(id)}`);
  return {
    status: late.length ? 'AT_RISK' : 'ON_TRACK',
    startDate: SPRINTS[0].start,
    targetDate: before.M5,
    body: `${SIMULATED} Cuối ${SPRINT}, ${dayMonth(AS_OF)}/${AS_OF.slice(0, 4)}

- Xong ${swpOf(done)}/${swpOf(sprintIssues)} SWP. Còn ${sprintIssues.length - done.length} issue chưa xong, chuyển sang sprint sau.
${late.map(({ code, name }) => `- ${code} lùi từ ${dayMonth(before[code])} sang ${dayMonth(now[code])}: ${name}.`).join('\n') || '- Chưa mốc nào lùi.'}
- Đang chờ bên ngoài: ${waiting.join(', ') || 'không có'}.

Báo cáo đầy đủ: https://github.com/${repo}/blob/main/progress-report.md`,
  };
}

/** Returns a list of problems; empty means every value fits its field and the totals agree. */
export function checkDefinition() {
  const problems = [];
  const fields = new Map(FIELDS.map((f) => [f.name, f]));
  for (const { key, values } of ROWS) {
    for (const [name, value] of Object.entries(values)) {
      const { options, iterations } = fields.get(name);
      const allowed = options?.map((o) => o.name) ?? iterations?.map((i) => i.title);
      if (value === undefined || value === null || (allowed && !allowed.includes(value))) problems.push(`${key}: ${name} = ${value}`);
    }
  }
  const total = (keys, name) => ROWS.filter(({ key }) => keys.includes(key)).reduce((sum, { values }) => sum + values[name], 0);
  const [fromLeaves, fromEpics] = [total(leaves.map((l) => l.id), F.swp), total(epics.map((e) => e.epic), F.childSwp)];
  if (fromLeaves !== fromEpics) problems.push(`Tổng SWP của issue lá (${fromLeaves}) khác tổng của epic (${fromEpics})`);
  return problems;
}

if (process.argv[1]?.endsWith('project-definition.mjs')) {
  const problems = checkDefinition();
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  const { repo } = readData('github-ids.json');
  console.log(`${ROWS.length} dòng, ${FIELDS.length} trường, ${VIEWS.length} view, ${ROWS.filter(({ key }) => historyOf(key)).length} issue có diễn biến, ${ROWS.filter(({ key }) => isDone(key)).length} issue sẽ đóng.`);
  for (const key of ['E14', groups[0].id, 'E14-01']) console.log(`\n#${numberOf.get(key)} ${key}`, ROWS.find((r) => r.key === key).values);
  console.log(`\n${historyOf('E14-01')}\n`);
  console.log(statusUpdate(repo));
}
