import { GOAL_STEPS, SPANS, type SpanName } from '@u7-dev/ui';
import { namedLine } from '../shared/named-line';
import { stepOf } from './deed-goals';
import type { DaySummary } from './summary-blockers';

// Чьи итоги внутри открытого: одно для экранов дня и недели и для списка.

type Said = Pick<
  NonNullable<DaySummary['deeds']>,
  'projects' | 'moreProjects' | 'goals' | 'moreGoals'
>;
type State = NonNullable<NonNullable<Said['goals']>[number]['state']>;
export type Kind = 'projects' | 'goals';

/** Что внутри; открывать нечего — `undefined`. */
export const kindOf = ({
  projects = [],
  goals = [],
}: Said): Kind | 'both' | undefined => {
  if (projects.length === 0) return goals.length === 0 ? undefined : 'goals';
  return goals.length === 0 ? 'projects' : 'both';
};

const wordsOf = (
  state: State | undefined,
  span: SpanName,
): string | undefined => {
  if (state?.earlier) return `закрыта ${SPANS[span].before}`;
  const step = state && stepOf(state.step).step;
  return step && GOAL_STEPS[step].one;
};

/**
 * Строки итога: к кому ведёт и что на кнопке; внутри пусто — `undefined`.
 * Есть и проекты, и цели, а `kind` не назван — проекты.
 */
export const insideOf = (said: Said, span: SpanName, kind?: Kind) => {
  const { projects = [], moreProjects, goals = [], moreGoals } = said;
  const there = kindOf(said);
  if (there === undefined) return undefined;
  const shown = there === 'both' ? (kind ?? 'projects') : there;
  if (shown === 'projects') {
    return {
      kind: shown,
      more: moreProjects,
      parts: projects.map(({ polis, goal, state }) => ({
        id: goal?.projectId ?? polis.polisId,
        line: namedLine(goal?.name ?? polis.name, wordsOf(state, span)),
        ...(goal === undefined ? { own: true as const } : {}),
      })),
    };
  }
  return {
    kind: shown,
    more: moreGoals,
    parts: goals.map(({ goal: { projectId, name }, state }) => ({
      id: projectId,
      line: namedLine(name, wordsOf(state, span)),
    })),
  };
};
