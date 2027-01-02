import {
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import type { ReadPort } from 'dmg-ui';
import { answered } from './answered';
import type { ProjectsSource } from './projects-source.types';

type Reads = ReadPort<{
  readonly reads: readonly [typeof ListNestedGoalsUcDef, typeof ListTasksUcDef];
}>;

/**
 * Все цели и задачи компании: дерево раскладывают из них сами, поэтому чтений
 * два на любой глубине. Не ответило одно — другое на месте.
 */
export const readInside = async (source: ProjectsSource, read: Reads) => {
  const { polisId } = source;
  const [nested, listed] = await Promise.all([
    read(ListNestedGoalsUcDef, { polisId }),
    read(ListTasksUcDef, { polisId }),
  ]);
  return {
    goals: answered(source, 'цели компании', nested),
    tasks: answered(source, 'задачи компании', listed),
  };
};
