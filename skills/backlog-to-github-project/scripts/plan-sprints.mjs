// Assigns every issue to a person and a sprint, then writes data/sprint-plan.json.
// An issue starts only after everything that blocks it is done, and it starts and ends inside one sprint.
// When several issues can start, this order decides: the strongest skill of the person; work the main flow of a market
// day waits for; questions to the customer, because the team cannot speed up the answer; P0 before P1; the longest chain
// of work behind it.
//   node plan-sprints.mjs
import { leaves, byId } from '../../../data/backlog/index.mjs';
import {
  answerDate, CUSTOMER_ANSWER_DAYS, FOCUS_HOURS_PER_DAY, HOURS_PER_SWP, MAIN_FLOW_EPICS, PEOPLE, PROJECT_DAYS, SPRINTS,
  START_FIRST,
} from '../../../data/team-and-calendar.mjs';
import { readData, writeData } from './github-graphql.mjs';

export const HORIZON = PROJECT_DAYS.length * FOCUS_HOURS_PER_DAY; // the plan runs on an axis of working hours
export const dayAt = (hour) => PROJECT_DAYS[Math.min(Math.floor(hour / FOCUS_HOURS_PER_DAY), PROJECT_DAYS.length - 1)];
/** The day on which work that ends at `endHour` is finished. */
export const lastDayOf = (endHour) => dayAt(endHour - 0.01);
export const hoursOf = (scores, id) => scores[id].swp * HOURS_PER_SWP;
/** The customer has to answer or approve before anything behind this issue can start. */
const waitsForCustomer = (id) => byId.get(id).clarify || byId.get(id).signOff;

const followers = new Map(leaves.map((l) => [l.id, []]));
for (const l of leaves) for (const d of l.dep) followers.get(d).push(l.id);

const sprintEndHour = (hour) => {
  const { sprint } = dayAt(hour);
  return (PROJECT_DAYS.findLastIndex((d) => d.sprint === sprint) + 1) * FOCUS_HOURS_PER_DAY;
};

/** Compares two rank lists: the first position that differs decides. */
function comesBefore(a, b) {
  const i = a.findIndex((value, k) => value !== b[k]);
  return i >= 0 && a[i] < b[i];
}

/** The first working hour after the customer has answered something sent at `endHour`. */
export function hourAnswered(endHour) {
  const due = answerDate(lastDayOf(endHour).date);
  const next = PROJECT_DAYS.findIndex((d) => d.date > due);
  return next < 0 ? HORIZON : next * FOCUS_HOURS_PER_DAY;
}
export const doneHourOf = (id, endHour) => (waitsForCustomer(id) ? hourAnswered(endHour) : endHour);
export const doneDateOf = (id, endHour) => (waitsForCustomer(id) ? answerDate(lastDayOf(endHour).date) : lastDayOf(endHour).date);

/** Memoised walk over everything behind an issue. */
function walkFollowers(combine) {
  const known = new Map();
  return function visit(id) {
    if (!known.has(id)) known.set(id, combine(id, followers.get(id).map(visit)));
    return known.get(id);
  };
}

export function plan(scores) {
  const chainLength = walkFollowers((id, behind) => {
    const wait = waitsForCustomer(id) ? CUSTOMER_ANSWER_DAYS * FOCUS_HOURS_PER_DAY : 0;
    return hoursOf(scores, id) + wait + Math.max(0, ...behind);
  });
  const isP0 = (id) => byId.get(id).pri === 'P0';
  const servesP0 = walkFollowers((id, behind) => isP0(id) || behind.includes(true));
  const servesMainFlow = walkFollowers((id, behind) => isP0(id) && (MAIN_FLOW_EPICS.includes(byId.get(id).epic) || behind.includes(true)));

  const joinHour = (p) => (p.from ? PROJECT_DAYS.findIndex((d) => d.sprint === p.from) * FOCUS_HOURS_PER_DAY : 0);
  const freeAt = new Map(PEOPLE.map((p) => [p.code, joinHour(p)]));
  const result = {};
  const waiting = new Set(leaves.map((l) => l.id));
  while (waiting.size) {
    let best = null;
    for (const id of waiting) {
      const issue = byId.get(id);
      if (issue.dep.some((d) => !result[d])) continue;
      const hours = hoursOf(scores, id);
      const ready = Math.max(0, ...issue.dep.map((d) => result[d].doneHour));
      for (const person of PEOPLE.filter((p) => p.skills.includes(issue.team))) {
        let start = Math.max(ready, freeAt.get(person.code));
        // Work that does not fit in the rest of the sprint moves to the next one. A question must also be answered in it.
        for (let guard = 0; guard < SPRINTS.length; guard++) {
          const limit = sprintEndHour(start);
          const done = issue.clarify ? hourAnswered(start + hours) : start + hours;
          if (done <= limit || hours > limit) break;
          start = limit;
        }
        const first = START_FIRST.includes(id) ? 0 : 1;
        const outsideMainSkill = person.skills[0] === issue.team ? 0 : 1;
        const rank = [
          start, first, outsideMainSkill,
          servesMainFlow(id) ? 0 : 1, issue.clarify ? 0 : 1, servesP0(id) ? 0 : 1, -chainLength(id),
        ];
        if (!best || comesBefore(rank, best.rank)) best = { id, person: person.code, start, end: start + hours, rank };
      }
    }
    const { id, person, start, end } = best;
    waiting.delete(id);
    freeAt.set(person, end);
    result[id] = {
      sprint: dayAt(start).sprint, assignee: person, hours: hoursOf(scores, id),
      start: dayAt(start).date, end: lastDayOf(end).date, done: doneDateOf(id, end),
      startHour: start, endHour: end, doneHour: doneHourOf(id, end),
      ...(end > HORIZON && { beyondPlan: true }),
    };
  }
  return result;
}

if (process.argv[1]?.endsWith('plan-sprints.mjs')) {
  const scores = readData('swp-scores.json').issues;
  const result = plan(scores);
  const issues = Object.fromEntries(leaves.map(({ id }) => {
    const { startHour, endHour, doneHour, ...row } = result[id];
    return [id, row];
  }));
  writeData('sprint-plan.json', { sprints: SPRINTS, issues });

  for (const sprint of SPRINTS) {
    const rows = Object.entries(issues).filter(([, i]) => i.sprint === sprint.name);
    const days = PROJECT_DAYS.filter((d) => d.sprint === sprint.name).length;
    const load = PEOPLE.map((p) => {
      const hours = rows.filter(([, i]) => i.assignee === p.code).reduce((s, [, i]) => s + i.hours, 0);
      return `${p.code} ${Math.round((hours / (days * FOCUS_HOURS_PER_DAY)) * 100)}%`;
    });
    console.log(`${sprint.name} (${days} ngày): ${rows.length} issue, ${rows.reduce((s, [id]) => s + scores[id].swp, 0)} SWP · ${load.join(' · ')}`);
  }
  const late = Object.entries(issues).filter(([, i]) => i.beyondPlan).map(([id]) => id);
  const last = Object.entries(issues).reduce((a, b) => (b[1].done > a[1].done ? b : a));
  console.log(`Xong issue cuối: ${last[0]} ngày ${last[1].done}.${late.length ? ` Ngoài kế hoạch: ${late.join(', ')}` : ''}`);
}
