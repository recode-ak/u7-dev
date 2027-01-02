import type { ListProjectsUcDef } from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';

type Project = OutputOf<typeof ListProjectsUcDef>[number];

/** Без целей из «Текущих»: open-polis отдаёт их здесь же, но проекты они не заменяют. */
export const ownProjects = (found: readonly Project[]) =>
  found.filter(({ current }) => current !== true);
