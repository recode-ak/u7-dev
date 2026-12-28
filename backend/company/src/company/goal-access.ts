import type { CompanyGoalCtx } from '@u7-dev/domain/company';
import {
  type GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { type DomainError, type OutputOf, ok, type Result } from 'dmg-core';
import { beforeWrite } from './write-outcome';

/** Кто вправе решать о цели, по ответу open-polis; чужая и верхняя — отказ. */
export const goalAccess = <E extends DomainError>(
  companyId: string,
  projectId: string,
  found: Result<OutputOf<typeof GetProjectUcDef>, E>,
) => {
  if (!found.ok) return beforeWrite(found);
  const { polis, nested } = found.value;
  // Цель другой компании: наш принимающий ей никто.
  if (polis.polisId !== companyId) {
    return ProjectErrors.NOT_FOUND.err({ projectId });
  }
  if (nested === undefined) return ProjectErrors.NOT_NESTED.err();
  const access: CompanyGoalCtx = {
    acceptorIds: nested.acceptors.map(({ personId }) => personId),
  };
  return ok(access);
};
