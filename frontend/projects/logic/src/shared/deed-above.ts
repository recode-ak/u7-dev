import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import type { GoalCardScreenDef } from '@u7-dev/ui';
import type { DataOf, ReadPort } from 'dmg-ui';
import { answered } from './answered';
import type { NestedGoal } from './goal.types';
import type { ProjectsSource } from './projects-source.types';

type Screen = typeof GoalCardScreenDef;
type Read = ReadPort<{ readonly reads: readonly [typeof GetProjectUcDef] }>;
type Above = Pick<DataOf<Screen>, 'above'>;

/** Верхняя ступень: проект или цель из «Текущих». */
export type TopKind = 'project' | 'goal';

/**
 * Чем стоит верхняя ступень, говорит только она сама. Не ответила — считаем
 * проектом: так почти всегда, и откроет её та же карточка.
 */
export const readTop = async (
  source: ProjectsSource,
  read: Read,
  within: NestedGoal['within'],
): Promise<TopKind> => {
  const [top] = within;
  if (top === undefined) return 'project';
  const found = answered(
    source,
    'верхняя ступень пути',
    await read(GetProjectUcDef, { projectId: top.projectId }),
  );
  return found?.current ? 'goal' : 'project';
};

/** Прямая внешняя сама стоит внутри чего-то — её открывает карточка цели. */
export const aboveOf = (within: NestedGoal['within'], top: TopKind): Above => {
  const direct = within.at(-1);
  if (direct === undefined) return {};
  const { projectId } = direct;
  const outer = within.at(-2);
  if (outer !== undefined) {
    return { above: { goalId: outer.projectId, projectId } };
  }
  return {
    above: { projectId, ...(top === 'goal' ? { current: true } : {}) },
  };
};

/** Выше — цель: внутренняя или из «Текущих». */
export const aboveIsGoal = ({ above }: Above): boolean =>
  above?.goalId !== undefined || above?.current === true;

/** Выше — проект. */
export const aboveIsProject = (data: Above): boolean =>
  data.above !== undefined && !aboveIsGoal(data);
