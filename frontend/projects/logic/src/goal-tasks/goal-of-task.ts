import {
  type GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import type { DomainError, OutputOf, Result } from 'dmg-core';

type Project = OutputOf<typeof GetProjectUcDef>;

/**
 * Цель, о которой задача, и проект над ней; цели нет или она закрыта — решать
 * нечего. Прочий отказ — бросок: тогда задачу покажут одним текстом.
 */
export const goalOfTask = (found: Result<Project, DomainError>) => {
  if (!found.ok) {
    const { code } = found.error;
    if (code === ProjectErrors.NOT_FOUND.code) return undefined;
    throw new Error(`задача о цели: отказ чтения цели ${code}`);
  }
  const goal = found.value.nested;
  const top = goal?.within[0];
  if (goal?.state !== 'open' || top === undefined) return undefined;
  const { projectId: topId, name: project } = top;
  return { goal, standing: { topId, project, name: goal.name } };
};

/** Карточка задачи делит сообщение с другими строками; целиком — в проекте. */
const MAX = 600;

export const clipped = (text: string): string =>
  text.length <= MAX ? text : `${text.slice(0, MAX - 1).trimEnd()}…`;
