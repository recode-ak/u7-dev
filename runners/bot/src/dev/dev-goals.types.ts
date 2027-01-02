import type { ProjectsModuleDef } from '@u7-dev/domain/projects/contract';
import type { AppUser } from '@u7-dev/kernel';
import type { Command, Result, UserCaller } from 'dmg-core';
import type { Trace } from 'dmg-core/app';

/** Задача, какой её ставят; людей не назвать — её ведёт агент. */
export type DevTask = {
  readonly polisId: string;
  readonly text: string;
  readonly due?: string;
  /** Кто ставит: член компании. */
  readonly authorId: string;
  /** Исполнитель; он же и закрывает. */
  readonly assigneeId?: string;
  /** Кому предложена: пока не взяли, она ничья. */
  readonly personIds?: readonly string[];
  /** Что сказал исполнитель, закрыв её; нет — открыта. */
  readonly done?: string;
  /** Почему отменил тот, кто поставил. */
  readonly cancelled?: string;
};

/** Цель, какой её заводят: на чём стоит и что внутри. */
export type DevGoal = {
  readonly projectId: string;
  readonly name: string;
  readonly result: string;
  readonly check?: string;
  readonly due?: string;
  /** Кто ведёт; нет — тот же, кто внешнюю. */
  readonly managerId?: string;
  readonly step: 'next' | 'started' | 'submitted' | 'accepted' | 'stopped';
  readonly goals?: readonly DevGoal[];
  readonly tasks?: readonly DevTask[];
};

/** Цель в «Текущих»: заводит её организатор, внутри — только задачи. */
export type DevCurrent = Pick<DevGoal, 'projectId' | 'name' | 'result'> & {
  readonly polisId: string;
  readonly managerId: string;
  readonly authorId: string;
  readonly tasks: readonly DevTask[];
};

type ProjectsCommand = Command<(typeof ProjectsModuleDef.useCases)[number]>;

/** Куда уходят команды: приложению или прямо сервису open-polis. */
export type GoalSender = (
  command: ProjectsCommand,
  caller: UserCaller<AppUser>,
  trace: Trace,
) => Promise<Result<unknown, { readonly code: string }>>;
