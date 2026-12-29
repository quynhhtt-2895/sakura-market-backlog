// Creates the GitHub Project, writes fields, values, views, comments and the status update, then reads everything back.
// Safe to rerun: only differences are written. Views and values changed by hand on GitHub are overwritten.
// The Project is created private. Making it public is a decision of a person and is not done here.
//   node sync-project.mjs <owner>/<repo>              write, then compare
//   node sync-project.mjs <owner>/<repo> --check      compare only
import { numberOf } from '../../../data/backlog/index.mjs';
import { gh, graphql, readData, sleep, writeData } from './github-graphql.mjs';
import { checkDefinition, FIELDS, historyOf, isDone, projectInfo, ROWS, SIMULATED, statusUpdate, VIEWS } from './project-definition.mjs';

const STATE = 'github-ids.json';
const PACE_MS = 1_100;
const CALLS_PER_REQUEST = 20;
const ADD_ROUNDS = 12;
const VIEWS_API_VERSION = '2026-03-10';
const FIELD_NAME = '{... on ProjectV2FieldCommon{name}}';

const KEYS = ROWS.map(({ key }) => key);
const same =(a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Runs the same mutation once per input, several inputs in one request. */
async function mutateAll(name, inputType, inputs) {
  for (let i = 0; i < inputs.length; i += CALLS_PER_REQUEST) {
    const batch = inputs.slice(i, i + CALLS_PER_REQUEST);
    const declared = batch.map((_, k) => `$i${k}:${inputType}!`).join(',');
    const calls = batch.map((_, k) => `c${k}:${name}(input:$i${k}){clientMutationId}`).join(' ');
    await graphql(`mutation(${declared}){${calls}}`, Object.fromEntries(batch.map((input, k) => [`i${k}`, input])));
    await sleep(PACE_MS);
  }
}
const mutate = (name, inputType, input) => mutateAll(name, inputType, [input]);

async function createProject(repo, state) {
  const [owner, name] = repo.split('/');
  const { repository } = await graphql('query($owner:String!,$name:String!){repository(owner:$owner,name:$name){id owner{id}}}', { owner, name });
  const { createProjectV2 } = await graphql(
    'mutation($input:CreateProjectV2Input!){createProjectV2(input:$input){projectV2{id number url}}}',
    { input: { ownerId: repository.owner.id, repositoryId: repository.id, title: projectInfo(repo).title } },
  );
  state.project = createProjectV2.projectV2;
  writeData(STATE, state);
  console.log(`Đã tạo Project ${state.project.url} (riêng tư).`);
}

/** Everything about the Project except its items. */
async function readProject({ id }) {
  const { node, viewer } = await graphql(`query($id:ID!){viewer{login} node(id:$id){... on ProjectV2{
    title shortDescription readme public
    fields(first:50){nodes{
      ... on ProjectV2FieldCommon{id databaseId name dataType}
      ... on ProjectV2SingleSelectField{options{id name color description}}
      ... on ProjectV2IterationField{configuration{iterations{id title startDate duration} completedIterations{id title startDate duration}}}}}
    views(first:30){nodes{id name layout filter fields(first:30){nodes${FIELD_NAME}}
      groupByFields(first:3){nodes${FIELD_NAME}} verticalGroupByFields(first:3){nodes${FIELD_NAME}}
      sortByFields(first:3){nodes{direction field${FIELD_NAME}}}}}
    statusUpdates(first:20){nodes{id status body startDate targetDate}}}}}`, { id });
  return { ...node, owner: viewer.login, fields: new Map(node.fields.nodes.map((f) => [f.name, f])) };
}

/** Items by issue number: { itemId, issueId, state, values }. */
async function readItems({ id }) {
  const items = new Map();
  for (let after = null; ;) {
    const { node } = await graphql(`query($id:ID!,$after:String){node(id:$id){... on ProjectV2{items(first:100,after:$after){
      pageInfo{hasNextPage endCursor}
      nodes{id content{... on Issue{id number state}} fieldValues(first:30){nodes{
        ... on ProjectV2ItemFieldNumberValue{number field${FIELD_NAME}}
        ... on ProjectV2ItemFieldDateValue{date field${FIELD_NAME}}
        ... on ProjectV2ItemFieldSingleSelectValue{name field${FIELD_NAME}}
        ... on ProjectV2ItemFieldIterationValue{title field${FIELD_NAME}}}}}}}}}`, { id, after });
    for (const { id: itemId, content, fieldValues } of node.items.nodes) {
      if (!content?.number) continue;
      const filled = fieldValues.nodes.filter((v) => v.field).map((v) => [v.field.name, v.number ?? v.date ?? v.name ?? v.title]);
      items.set(content.number, { itemId, issueId: content.id, state: content.state, values: Object.fromEntries(filled) });
    }
    if (!node.items.pageInfo.hasNextPage) return items;
    after = node.items.pageInfo.endCursor;
  }
}

async function syncFields({ id: projectId }, project) {
  for (const { name, type, options, iterations, duration } of FIELDS) {
    const current = project.fields.get(name);
    const wanted = {
      ...(options && { singleSelectOptions: options.map((o) => ({ ...o, id: current?.options?.find((c) => c.name === o.name)?.id })) }),
      ...(iterations && { iterationConfiguration: { startDate: iterations[0].startDate, duration, iterations } }),
    };
    if (!current) await mutate('createProjectV2Field', 'CreateProjectV2FieldInput', { projectId, name, dataType: type, ...wanted });
    else if (options && !same(current.options.map((o) => o.name), options.map((o) => o.name))) {
      await mutate('updateProjectV2Field', 'UpdateProjectV2FieldInput', { fieldId: current.id, ...wanted });
    }
  }
}

/**
 * Adds every issue that is not on the Project yet. GitHub adds the sub-issues of a new item by itself a moment later,
 * so an add can fail with "already exists": the list is read again and the rest is added.
 */
async function addItems(state) {
  for (let round = 1; round <= ADD_ROUNDS; round++) {
    const present = await readItems(state.project);
    const missing = ROWS.filter(({ key }) => !present.has(numberOf.get(key)));
    console.log(`  còn ${missing.length} issue chưa có trên Project`);
    if (!missing.length) return;
    try {
      await mutateAll('addProjectV2ItemById', 'AddProjectV2ItemByIdInput', missing.map(({ key }) => ({ projectId: state.project.id, contentId: state.issues[key].id })));
    } catch (error) {
      if (!/already exists/i.test(error.message)) throw error;
    }
  }
}

function inputValue(field, value) {
  if (field.options) return { singleSelectOptionId: field.options.find((o) => o.name === value).id };
  if (field.configuration) {
    const { iterations, completedIterations } = field.configuration;
    return { iterationId: [...iterations, ...completedIterations].find((i) => i.title === value).id };
  }
  return field.dataType === 'DATE' ? { date: value } : { number: value };
}

/** Every value on GitHub that differs from the data: [key, field name, wanted, current]. */
function differences(items) {
  return ROWS.flatMap(({ key, values }) => {
    const current = items.get(numberOf.get(key))?.values ?? {};
    return FIELDS.filter(({ name }) => current[name] !== values[name]).map(({ name }) => [key, name, values[name], current[name]]);
  });
}

async function syncValues({ id: projectId }, project, items) {
  const targetOf = (key, name) => ({ projectId, itemId: items.get(numberOf.get(key)).itemId, fieldId: project.fields.get(name).id });
  const changes = differences(items);
  const [toClear, toWrite] = [changes.filter(([, , value]) => value === undefined), changes.filter(([, , value]) => value !== undefined)];
  await mutateAll('updateProjectV2ItemFieldValue', 'UpdateProjectV2ItemFieldValueInput',
    toWrite.map(([key, name, value]) => ({ ...targetOf(key, name), value: inputValue(project.fields.get(name), value) })));
  await mutateAll('clearProjectV2ItemFieldValue', 'ClearProjectV2ItemFieldValueInput', toClear.map(([key, name]) => targetOf(key, name)));
  console.log(`  ghi ${toWrite.length} giá trị, xoá ${toClear.length}`);
}

const viewAsDefined = ({ name, layout, filter, show, columnsBy, groupBy, sortBy }) => ({
  name, layout, filter, columnsBy: columnsBy ?? null, groupBy: groupBy ?? null, sortBy: sortBy ?? null,
  show: layout === 'roadmap' ? null : [...show].sort(), // GitHub decides what a roadmap shows
});
const viewOnGitHub = ({ name, layout, filter, fields, verticalGroupByFields, groupByFields, sortByFields }) => viewAsDefined({
  name, layout: layout.replace('_LAYOUT', '').toLowerCase(), filter, show: fields.nodes.map((f) => f.name),
  columnsBy: verticalGroupByFields?.nodes[0]?.name, groupBy: groupByFields?.nodes[0]?.name, sortBy: sortByFields?.nodes[0]?.field.name,
});
const sameView = (defined, onGitHub) => same(viewAsDefined(defined), viewOnGitHub(onGitHub));

async function syncViews(state, project) {
  const fieldId = (name) => project.fields.get(name).databaseId;
  const outdated = project.views.nodes.filter((view) => !VIEWS.some((v) => sameView(v, view)));
  const missing = VIEWS.filter((v) => !project.views.nodes.some((view) => sameView(v, view)));
  for (const { name, layout, filter, show, columnsBy, groupBy, sortBy } of missing) {
    const body = {
      name, layout, filter,
      ...(show && { visible_fields: show.map(fieldId) }),
      ...(columnsBy && { vertical_group_by: [fieldId(columnsBy)] }),
      ...(groupBy && { group_by: [fieldId(groupBy)] }),
      ...(sortBy && { sort_by: [[fieldId(sortBy), 'asc']] }),
    };
    const path = `users/${project.owner}/projectsV2/${state.project.number}/views`;
    const run = gh(['api', '-X', 'POST', path, '-H', `X-GitHub-Api-Version: ${VIEWS_API_VERSION}`, '--input', '-'], JSON.stringify(body));
    if (run.status !== 0) throw new Error(`View "${name}": ${run.stderr || run.stdout}`);
    await sleep(PACE_MS);
  }
  // Deleted last: a Project must always keep one view, and a new one starts with "View 1".
  await mutateAll('deleteProjectV2View', 'DeleteProjectV2ViewInput', outdated.map((view) => ({ viewId: view.id })));
  console.log(`  tạo ${missing.length} view, xoá ${outdated.length}`);
}

async function syncDescription(repo, { id: projectId }, project) {
  const info = projectInfo(repo);
  if (Object.keys(info).some((key) => project[key] !== info[key])) await mutate('updateProjectV2', 'UpdateProjectV2Input', { projectId, ...info });

  const wanted = statusUpdate(repo);
  const current = project.statusUpdates.nodes.find((u) => u.body?.startsWith(SIMULATED));
  if (!current) await mutate('createProjectV2StatusUpdate', 'CreateProjectV2StatusUpdateInput', { projectId, ...wanted });
  else if (Object.keys(wanted).some((key) => current[key] !== wanted[key])) {
    await mutate('updateProjectV2StatusUpdate', 'UpdateProjectV2StatusUpdateInput', { statusUpdateId: current.id, ...wanted });
  }
}

/** One comment per issue tells what happened in the simulated sprint. Issues that are Done get closed, others stay open. */
async function syncHistory(repo, items) {
  const [owner, name] = repo.split('/');
  const keys = KEYS.filter((key) => historyOf(key));
  const { repository } = await graphql(`query($owner:String!,$name:String!){repository(owner:$owner,name:$name){${
    keys.map((key, k) => `i${k}:issue(number:${numberOf.get(key)}){id comments(first:50){nodes{id body viewerDidAuthor}}}`).join(' ')}}}`, { owner, name });
  const [added, edited] = [[], []];
  keys.forEach((key, k) => {
    const { id, comments } = repository[`i${k}`];
    const current = comments.nodes.find((c) => c.viewerDidAuthor && c.body.startsWith(SIMULATED));
    if (!current) added.push({ subjectId: id, body: historyOf(key) });
    else if (current.body.replaceAll('\r\n', '\n') !== historyOf(key)) edited.push({ id: current.id, body: historyOf(key) });
  });
  await mutateAll('addComment', 'AddCommentInput', added);
  await mutateAll('updateIssueComment', 'UpdateIssueCommentInput', edited);

  const present = KEYS.map((key) => ({ ...items.get(numberOf.get(key)), done: isDone(key) }));
  const toClose = present.filter(({ state, done }) => state === 'OPEN' && done).map(({ issueId }) => issueId);
  const toReopen = present.filter(({ state, done }) => state === 'CLOSED' && !done).map(({ issueId }) => issueId);
  await mutateAll('closeIssue', 'CloseIssueInput', toClose.map((issueId) => ({ issueId, stateReason: 'COMPLETED' })));
  await mutateAll('reopenIssue', 'ReopenIssueInput', toReopen.map((issueId) => ({ issueId })));
  console.log(`  ghi ${added.length + edited.length} comment, đóng ${toClose.length} issue, mở lại ${toReopen.length}`);
}

/** Reads the Project again and returns everything that does not match the data. */
async function compare(state) {
  const [project, items] = [await readProject(state.project), await readItems(state.project)];
  return [
    ...ROWS.filter(({ key }) => !items.has(numberOf.get(key))).map(({ key }) => `${key}: chưa có trên Project`),
    ...differences(items).map(([key, name, wanted, current]) => `${key}: ${name} là ${current}, cần ${wanted}`),
    ...ROWS.filter(({ key }) => (items.get(numberOf.get(key))?.state === 'CLOSED') !== isDone(key)).map(({ key }) => `${key}: trạng thái đóng, mở không khớp`),
    ...VIEWS.filter((v) => !project.views.nodes.some((view) => sameView(v, view))).map((v) => `View "${v.name}" khác định nghĩa`),
  ];
}

const [repo, flag] = process.argv.slice(2);
if (!/^[\w.-]+\/[\w.-]+$/.test(repo ?? '') || (flag && flag !== '--check')) { console.error('Cần <owner>/<repo> [--check]'); process.exit(2); }
const definitionProblems = checkDefinition();
if (definitionProblems.length) { console.error(definitionProblems.join('\n')); process.exit(1); }
if (readData('swp-scores.json').calibrationStatus === 'pending') {
  console.error('SWP chưa được PL chốt. Chạy score-with-swp-skill.mjs finish trước.');
  process.exit(1);
}

const state = readData(STATE);
if (state.repo !== repo) { console.error(`data/${STATE} đang ghi repo ${state.repo}`); process.exit(1); }
if (flag && !state.project) { console.error('Chưa có Project để so'); process.exit(1); }
if (flag !== '--check') {
  if (!state.project) await createProject(repo, state);
  await syncFields(state.project, await readProject(state.project));
  await addItems(state);
  const [project, items] = [await readProject(state.project), await readItems(state.project)];
  await syncValues(state.project, project, items);
  await syncViews(state, project);
  await syncDescription(repo, state.project, project);
  await syncHistory(repo, items);
}
const mismatches = await compare(state);
console.log(mismatches.length ? `Còn ${mismatches.length} chỗ lệch:\n${mismatches.slice(0, 40).join('\n')}` : `Project khớp dữ liệu: ${state.project.url}`);
if (mismatches.length) process.exit(1);
