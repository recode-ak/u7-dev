import type { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import type { Command, Result, UserCaller } from 'dmg-core';
import type { Trace } from 'dmg-core/app';

/** Цель, какой её заводят: на чём стоит и что внутри. */
export type DevGoal = {
  readonly projectId: string;
  readonly name: string;
  readonly result: string;
  readonly check?: string;
  readonly due?: string;
  /** Кто ведёт; нет — тот же, кто внешнюю. */
  readonly managerId?: string;
  readonly step: 'next' | 'started' | 'submitted' | 'accepted';
  readonly goals?: readonly DevGoal[];
};

type ProjectsCommand = Command<(typeof ProjectsModuleDef.useCases)[number]>;

/** Куда уходят команды: приложению или прямо сервису open-polis. */
export type GoalSender = (
  command: ProjectsCommand,
  caller: UserCaller<AppUser>,
  trace: Trace,
) => Promise<Result<unknown, { readonly code: string }>>;
