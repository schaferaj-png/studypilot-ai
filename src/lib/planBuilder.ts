// planBuilder.ts — makes a countdown study plan for a test. No AI: simple rules.
//   • Topics are spread evenly over the days from today until the day before the test.
//   • The last one or two days are saved for review and a practice quiz.
import type { PlanTask } from '../types';
import { addDays, daysBetween, today } from './dates';
import { newId } from './ids';

export function buildTestPlan(opts: { subjectId: string; testName: string; testDate: string; topics: string[]; minutes: number }): PlanTask[] {
  const start = today();
  const days = Math.max(1, Math.min(60, daysBetween(start, opts.testDate)));
  const reviewDays = days >= 4 ? 2 : days >= 2 ? 1 : 0;
  const learnDays = days - reviewDays;
  const task = (dayOffset: number, title: string): PlanTask => ({
    id: newId(), subjectId: opts.subjectId, date: addDays(start, dayOffset), title, minutes: opts.minutes, done: false,
  });

  const tasks = opts.topics.map((topic, i) => task(Math.floor((i * learnDays) / opts.topics.length), `Learn: ${topic}`));
  if (reviewDays === 2) tasks.push(task(days - 2, `Review all topics for ${opts.testName}`));
  if (reviewDays >= 1) tasks.push(task(days - 1, `Practice quiz and weak spots for ${opts.testName}`));
  return tasks;
}
