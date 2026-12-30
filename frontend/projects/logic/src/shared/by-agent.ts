import type { NestedGoal } from './goal.types';

type Submission = NonNullable<NestedGoal['submission']>;

/** Сдал агент — по чьему поручению; сдал человек — полей нет. */
export const byAgent = ({ agent, by }: Submission) => {
  if (!agent) return {};
  return by?.name === undefined
    ? { agentForUnknown: true as const }
    : { agentFor: by.name };
};
