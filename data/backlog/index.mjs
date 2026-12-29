// Single source for every issue: GitHub issues, the Project board and the reports are generated from here.
import { existsSync, readFileSync } from 'node:fs';
import foundation from './01-foundation.mjs';
import marketFloor from './02-market-floor.mjs';
import afterSale from './03-after-sale.mjs';
import incentiveAndOperations from './04-incentive-and-operations.mjs';

export const epics = [...foundation, ...marketFloor, ...afterSale, ...incentiveAndOperations];
export const issues = epics.flatMap((e) => e.issues.map((i) => ({ ...i, epic: e.epic })));
export const leaves = issues.filter((i) => !i.group);
export const groups = issues.filter((i) => i.group);
export const byId = new Map(issues.map((i) => [i.id, i]));

// GitHub numbers. An issue that already exists keeps the number recorded in data/github-ids.json;
// new ones are expected to continue from the last number, epics first, then file order.
const idsFile = new URL('../github-ids.json', import.meta.url);
const existing = existsSync(idsFile) ? JSON.parse(readFileSync(idsFile, 'utf8')).issues : {};
let lastNumber = Math.max(0, ...Object.values(existing).map((i) => i.number));
export const numberOf = new Map([...epics.map((e) => e.epic), ...issues.map((i) => i.id)]
  .map((key) => [key, existing[key]?.number ?? ++lastNumber]));

export const TEAMS = {
  TL: 'Tech Lead', BE: 'Backend', FE: 'Frontend', INF: 'Hạ tầng', QA: 'QA', BrSE: 'BrSE',
};

/** Returns a list of problems; empty means the backlog is consistent. */
export function checkBacklog() {
  const problems = [];
  const seen = new Set();
  for (const i of issues) {
    if (seen.has(i.id)) problems.push(`${i.id}: trùng mã`);
    seen.add(i.id);
    if (!i.id.startsWith(i.epic)) problems.push(`${i.id}: mã không thuộc epic ${i.epic}`);
    if (i.parent && !byId.get(i.parent)?.group) problems.push(`${i.id}: cha ${i.parent} không phải issue nhóm`);
    if (i.group) {
      if (!leaves.some((l) => l.parent === i.id)) problems.push(`${i.id}: issue nhóm không có sub-issue`);
      continue;
    }
    if (!i.do?.length || !i.ac?.length) problems.push(`${i.id}: thiếu việc cần làm hoặc nghiệm thu`);
    if (!TEAMS[i.team]) problems.push(`${i.id}: nhóm ${i.team} không có`);
    for (const d of i.dep) if (!byId.get(d) || byId.get(d).group) problems.push(`${i.id}: phụ thuộc ${d} không phải issue lá`);
  }
  const state = new Map();
  const visit = (id, path) => {
    if (state.get(id) === 'done') return;
    if (state.get(id) === 'open') { problems.push(`vòng phụ thuộc: ${[...path, id].join(' → ')}`); return; }
    state.set(id, 'open');
    for (const d of byId.get(id)?.dep ?? []) visit(d, [...path, id]);
    state.set(id, 'done');
  };
  for (const i of leaves) visit(i.id, []);
  return problems;
}

if (process.argv[1]?.endsWith('index.mjs')) {
  const problems = checkBacklog();
  console.log(`${epics.length} epic, ${groups.length} issue nhóm, ${leaves.length} issue lá, tổng ${epics.length + issues.length}`);
  if (problems.length) { console.log(problems.join('\n')); process.exit(1); }
  console.log('Backlog nhất quán.');
}
