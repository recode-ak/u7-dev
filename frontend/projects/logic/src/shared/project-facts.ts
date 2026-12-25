import type { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';
import type { Calendar } from './calendar';

type Summary = Pick<
  OutputOf<typeof ListProjectsUcDef>[number],
  'name' | 'customer' | 'state' | 'due' | 'progress'
>;

/** Что о проекте говорят и список, и его страница. */
export const projectFacts = (
  { name, customer, state, due, progress }: Summary,
  calendar: Calendar,
) => ({
  name,
  ...(customer === undefined ? {} : { customer }),
  state,
  ...(due === undefined ? {} : { due: calendar.day(due) }),
  accepted: progress.accepted,
  submitted: progress.submitted,
  total: progress.total,
});
