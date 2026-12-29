// Creates labels, epics, issues, sub-issues and blocked-by links from data/backlog,
// then updates every issue whose title or body no longer matches the data.
// Safe to rerun: finished steps are recorded in data/github-ids.json and skipped.
//   node sync-issues.mjs --dry-run            print sample bodies, touch nothing
//   node sync-issues.mjs <owner>/<repo>       create what is missing, update what changed
import { epics, issues, leaves, numberOf, checkBacklog, TEAMS } from '../../../data/backlog/index.mjs';
import { AS_OF } from '../../../data/simulated-sprint-1.mjs';
import { gh, graphql, fetchIssues, readData, writeData, sleep } from './github-graphql.mjs';
import { statusAt } from './sprint-progress.mjs';

const STATE = 'github-ids.json';
const PACE_MS = 1_100; // GitHub allows about 80 content-creating requests a minute

const LABELS = [
  ['epic', '5319e7', 'Nhóm công việc theo một lát cắt của LAB-4'],
  ['type:feature', '1d76db', 'Viết code và unit test'],
  ['type:spec', 'c5def5', 'Viết spec còn thiếu trước khi code'],
  ['type:clarify', 'fbca04', 'Hỏi khách, cần câu trả lời bằng văn bản'],
  ['type:test', 'bfd4f2', 'Bộ test hoặc phép đo riêng'],
  ['type:infra', '0e8a16', 'Hạ tầng, CI/CD, giám sát'],
  ['wait:khách', 'f7c6c7', 'Chỉ đóng được khi khách trả lời hoặc duyệt'],
  ...Object.entries(TEAMS).map(([code, name]) => [`team:${code}`, 'ededed', `Nhóm làm: ${name}`]),
  ['domain:完納奨励金', 'b60205', 'Tiền thưởng trả đủ trong hạn, ràng buộc đặc thù của Product A'],
  ['domain:許可-承認', 'd93f0b', 'Hai thủ tục khác nhau: 許可 của 仲卸, 承認 của 売買参加者'],
  ['domain:業務規程', 'd4c5f9', 'Quy chế chợ có phiên bản'],
  ['domain:相対-せり', 'f9d0c4', 'Hai hình thức giao dịch, đối soát chung'],
  ['domain:目利き', 'fef2c0', 'Con người đánh giá, hệ thống chỉ ghi lại'],
];

function typeLabel(issue) {
  if (issue.clarify) return 'type:clarify';
  if (issue.act === 'document') return 'type:spec';
  if (issue.act === 'unit-test' || issue.act === 'performance-test') return 'type:test';
  return issue.team === 'INF' ? 'type:infra' : 'type:feature';
}

function labelsOf(item) {
  if (!item.id) return ['epic', ...(item.constraint ? ['domain:完納奨励金'] : [])];
  const domains = (item.domain ?? []).map((d) => `domain:${d}`);
  if (item.group) return domains;
  const waits = item.clarify || item.signOff ? ['wait:khách'] : [];
  return [typeLabel(item), `team:${item.team}`, ...waits, ...domains];
}

const statusNow = statusAt(AS_OF);
const bullets = (lines, mark = '-') => lines.map((line) => `${mark} ${line}`).join('\n');

function bodyOf(item) {
  if (!item.id) {
    const constraint = item.constraint
      ? '\n\n> **Ràng buộc đặc thù của Product A.** Công thức có sáu biến: tiền đủ điều kiện, bậc tỷ lệ, hệ số 110/100, trả đúng hạn, phiên bản quy chế, chênh lệch kỳ trước. Mỗi biến nằm trong một issue nêu đích danh và có ca kiểm riêng; không issue nào ôm cả công thức.'
      : '';
    return `**Mục tiêu:** ${item.goal}\n\n**Spec:** ${item.spec}\n**Lát cắt trong traceability LAB-4:** ${item.slice}${constraint}`;
  }
  const head = `**Spec:** ${item.spec}\n**Chức năng LAB-1:** ${item.ft}`;
  if (item.group) {
    return `${head}\n\n**Vì sao tách nhóm:** ${item.why}\n\nĐiểm và giờ của issue này là tổng của các sub-issue, không ước lượng riêng.`;
  }
  return `${head}\n\n### Cần làm\n${bullets(item.do)}\n\n### Nghiệm thu\n${bullets(item.ac, statusNow.get(item.id) === 'Done' ? '- [x]' : '- [ ]')}`;
}

const titleOf = (item) => `[${item.id ?? item.epic}] ${item.title}`;

async function createLabels(repo, state) {
  for (const [name, color, description] of LABELS) {
    if (state.labels.includes(name)) continue;
    const run = gh(['label', 'create', name, '-R', repo, '--color', color, '--description', description, '--force']);
    if (run.status !== 0) throw new Error(`Nhãn ${name}: ${run.stderr}`);
    state.labels.push(name);
  }
  writeData(STATE, state);
  // Default labels of a new repository are unused here and only add noise to the filter list.
  for (const name of ['bug', 'documentation', 'duplicate', 'enhancement', 'good first issue', 'help wanted', 'invalid', 'question', 'wontfix']) {
    gh(['label', 'delete', name, '-R', repo, '--yes']);
  }
}

/** Returns the repository id and a function that turns label names into ids. */
async function readRepository(repo) {
  const [owner, name] = repo.split('/');
  const { repository } = await graphql(
    'query($owner:String!,$name:String!){repository(owner:$owner,name:$name){id labels(first:100){nodes{id name}}}}',
    { owner, name },
  );
  const labelId = new Map(repository.labels.nodes.map((l) => [l.name, l.id]));
  return { repositoryId: repository.id, labelIdsOf: (item) => labelsOf(item).map((l) => labelId.get(l)) };
}

async function createIssues({ repositoryId, labelIdsOf }, state) {
  for (const item of [...epics, ...issues]) {
    const key = item.id ?? item.epic;
    if (state.issues[key]) continue;
    const parentKey = item.id ? (item.parent ?? item.epic) : null;
    const { createIssue } = await graphql(
      'mutation($input:CreateIssueInput!){createIssue(input:$input){issue{id number}}}',
      {
        input: {
          repositoryId,
          title: titleOf(item),
          body: bodyOf(item),
          labelIds: labelIdsOf(item),
          parentIssueId: parentKey ? state.issues[parentKey].id : null,
        },
      },
    );
    state.issues[key] = createIssue.issue;
    writeData(STATE, state);
    if (createIssue.issue.number !== numberOf.get(key)) {
      throw new Error(`${key} nhận số #${createIssue.issue.number}, dự kiến #${numberOf.get(key)}. Dừng để kiểm tra.`);
    }
    if (createIssue.issue.number % 20 === 0) console.log(`  đã tạo tới #${createIssue.issue.number}`);
    await sleep(PACE_MS);
  }
}

async function syncDependencies(state) {
  const wanted = leaves.flatMap((issue) => issue.dep.map((dep) => `${issue.id}<${dep}`));
  const steps = [
    ...state.dependencies.filter((pair) => !wanted.includes(pair)).map((pair) => ['removeBlockedBy', pair]),
    ...wanted.filter((pair) => !state.dependencies.includes(pair)).map((pair) => ['addBlockedBy', pair]),
  ];
  while (steps.length) {
    const batch = steps.splice(0, 20);
    const calls = batch.map(([call, pair], i) => {
      const [issue, dep] = pair.split('<').map((key) => state.issues[key].id);
      return `d${i}:${call}(input:{issueId:"${issue}",blockingIssueId:"${dep}"}){clientMutationId}`;
    });
    await graphql(`mutation{${calls.join(' ')}}`);
    for (const [call, pair] of batch) {
      if (call === 'addBlockedBy') state.dependencies.push(pair);
      else state.dependencies.splice(state.dependencies.indexOf(pair), 1);
    }
    writeData(STATE, state);
    await sleep(PACE_MS);
  }
  console.log(`  ${state.dependencies.length} quan hệ "bị chặn bởi"`);
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

async function updateChanged(repo, { labelIdsOf }, state) {
  const remote = new Map((await fetchIssues(repo)).map((i) => [i.number, i]));
  for (const item of [...epics, ...issues]) {
    const { id, number } = state.issues[item.id ?? item.epic];
    const current = remote.get(number);
    const [title, body] = [titleOf(item), bodyOf(item)];
    const sameLabels = sameSet(current.labels.nodes.map((l) => l.name), labelsOf(item));
    if (current.title === title && current.body.replaceAll('\r\n', '\n') === body && sameLabels) continue;
    await graphql(
      'mutation($input:UpdateIssueInput!){updateIssue(input:$input){clientMutationId}}',
      { input: { id, title, body, labelIds: labelIdsOf(item) } },
    );
    console.log(`  cập nhật #${number}`);
    await sleep(PACE_MS);
  }
}

const problems = checkBacklog();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }

const target = process.argv[2];
if (!target) { console.error('Cần <owner>/<repo> hoặc --dry-run'); process.exit(2); }
if (target === '--dry-run') {
  for (const item of [epics.find((e) => e.constraint), issues.find((i) => i.id === 'E14-08'), issues.find((i) => i.id === 'E14-11')]) {
    console.log(`#${numberOf.get(item.id ?? item.epic)} ${titleOf(item)}\n[${labelsOf(item).join(', ')}]\n${bodyOf(item)}\n${'-'.repeat(60)}`);
  }
  const unknown = [...epics, ...issues].flatMap(labelsOf).filter((l) => !LABELS.some(([name]) => name === l));
  console.log(unknown.length ? `Nhãn chưa khai báo: ${[...new Set(unknown)].join(', ')}` : 'Mọi nhãn đã khai báo.');
} else {
  const state = readData(STATE, { repo: target, issues: {}, dependencies: [], labels: [] });
  if (state.repo !== target) throw new Error(`data/${STATE} đang ghi repo ${state.repo}`);
  await createLabels(target, state);
  const repository = await readRepository(target);
  await createIssues(repository, state);
  await syncDependencies(state);
  await updateChanged(target, repository, state);
  console.log(`Xong: ${Object.keys(state.issues).length} issue trên ${target}.`);
}
