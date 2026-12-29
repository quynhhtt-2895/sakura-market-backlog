// Thin client over the signed-in `gh` CLI. No token is read, printed or stored by these scripts.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const DATA_DIR = fileURLToPath(new URL('../../../data/', import.meta.url));
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function gh(args, input) {
  const run = spawnSync('gh', args, { input, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (run.error) throw run.error;
  return run;
}

/**
 * Runs one GraphQL document. Waits and retries when GitHub throttles.
 * Server errors are retried only for reads: a create that answered 502 may still have been applied.
 */
export async function graphql(query, variables = {}) {
  const isRead = !query.trimStart().startsWith('mutation');
  for (let attempt = 1; ; attempt++) {
    const run = gh(['api', 'graphql', '--input', '-'], JSON.stringify({ query, variables }));
    let body = null;
    try { body = JSON.parse(run.stdout); } catch { /* gh printed a transport error, handled below */ }
    if (body?.data && !body.errors) return body.data;

    const message = (body?.errors?.map((e) => e.message).join('; ') || run.stderr || run.stdout).trim();
    const throttled = /rate limit|submitted too quickly/i.test(message);
    const serverError = /HTTP 50\d|timeout|something went wrong/i.test(message);
    if (attempt > 5 || !(throttled || (isRead && serverError))) throw new Error(message);
    const wait = throttled ? 60_000 : 3_000 * attempt;
    console.log(`  chờ ${wait / 1000}s rồi thử lại: ${message.slice(0, 120)}`);
    await sleep(wait);
  }
}

export const ISSUES_QUERY = `query($owner:String!,$name:String!,$after:String){
  repository(owner:$owner,name:$name){issues(first:100,after:$after,orderBy:{field:CREATED_AT,direction:ASC}){
    pageInfo{hasNextPage endCursor}
    nodes{id number title body url state labels(first:20){nodes{name}} parent{number}}
  }}}`;

export async function fetchIssues(repo) {
  const [owner, name] = repo.split('/');
  const issues = [];
  for (let after = null; ;) {
    const { repository } = await graphql(ISSUES_QUERY, { owner, name, after });
    issues.push(...repository.issues.nodes);
    if (!repository.issues.pageInfo.hasNextPage) return issues;
    after = repository.issues.pageInfo.endCursor;
  }
}

export function readData(name, fallback) {
  const path = DATA_DIR + name;
  if (!existsSync(path)) {
    if (fallback !== undefined) return fallback;
    throw new Error(`Chưa có data/${name}. Chạy bước trước đó trong SKILL.md.`);
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function writeData(name, value) {
  writeFileSync(DATA_DIR + name, `${JSON.stringify(value, null, 2)}\n`);
}
