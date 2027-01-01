import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import { BEFORE_DAY, GOAL_STEPS } from '@u7-dev/ui';
import type { ReadPort } from 'dmg-ui';
import { answered } from '../shared/answered';
import type { Days } from '../shared/calendar';
import { namedLine } from '../shared/named-line';
import type { ProjectsSource } from '../shared/projects-source.types';
import { stepOf } from './deeds';
import type { DaySummary } from './summary-blockers';

// Чей итог открыт и чьи итоги внутри него: одно для экрана дня и для списка.

type Said = NonNullable<DaySummary['deeds']>;
type State = NonNullable<Said['state']>;
/** Чей итог — как в адресе: проекта, полиса или, без обоих, самой компании. */
export type Whose = { readonly projectId?: string; readonly polisId?: string };

/** Итоги названного за эти дни; о полисе — без итогов его целей. */
export const summariesOf = async (
  source: ProjectsSource,
  { projectId, polisId = source.polisId }: Whose,
  days: Days,
  read: ReadPort<{ readonly reads: readonly [typeof ListDaySummariesUcDef] }>,
) => {
  const found = answered(
    source,
    'итоги дней',
    await read(ListDaySummariesUcDef, {
      ...(projectId === undefined ? { polisId } : { goalId: projectId }),
      ...days,
    }),
  );
  return (
    found && {
      upTo: found.upTo,
      all: found.summaries.filter(
        ({ goal }) => projectId !== undefined || goal === undefined,
      ),
    }
  );
};

const wordsOf = (state: State | undefined): string | undefined => {
  if (state?.earlier) return `закрыта ${BEFORE_DAY}`;
  const step = state && stepOf(state.step).step;
  return step && GOAL_STEPS[step].one;
};

/** Строки итога: к кому ведёт и что на кнопке; внутри пусто — `undefined`. */
export const insideOf = ({
  projects = [],
  moreProjects,
  goals = [],
  moreGoals,
}: Said) => {
  if (projects.length > 0) {
    return {
      kind: 'projects',
      more: moreProjects,
      parts: projects.map(({ polis, goal, state }) => ({
        id: goal?.projectId ?? polis.polisId,
        line: namedLine(goal?.name ?? polis.name, wordsOf(state)),
        ...(goal === undefined ? { own: true as const } : {}),
      })),
    } as const;
  }
  if (goals.length === 0) return undefined;
  return {
    kind: 'goals',
    more: moreGoals,
    parts: goals.map(({ goal: { projectId, name }, state }) => ({
      id: projectId,
      line: namedLine(name, wordsOf(state)),
    })),
  } as const;
};
