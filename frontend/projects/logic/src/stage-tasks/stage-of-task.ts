import {
  type GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import type { DomainError, OutputOf, Result } from 'dmg-core';

type Project = OutputOf<typeof GetProjectUcDef>;

/**
 * Стадия, о которой задача; проекта или стадии нет, проект закрыт — решать
 * нечего. Прочий отказ — бросок: тогда задачу покажут одним текстом.
 */
export const stageOfTask = (
  found: Result<Project, DomainError>,
  number: number,
) => {
  if (!found.ok) {
    const { code } = found.error;
    if (code === ProjectErrors.NOT_FOUND.code) return undefined;
    throw new Error(`задача о стадии: отказ чтения проекта ${code}`);
  }
  const project = found.value;
  const stage = project.stages.find((one) => one.stage === number);
  if (project.state !== 'open' || stage === undefined) return undefined;
  return { project, stage };
};

/** Карточка задачи делит сообщение с другими строками; целиком — в проекте. */
const MAX = 600;

export const clipped = (text: string): string =>
  text.length <= MAX ? text : `${text.slice(0, MAX - 1).trimEnd()}…`;
