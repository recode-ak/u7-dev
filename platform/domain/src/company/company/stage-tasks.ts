import type { InputOf, OutputOf } from 'dmg-core';
import type {
  GetProjectUcDef,
  SyncAppTasksUcDef,
} from '../../projects/contract';
import { acceptorsOf } from './coordinators';

type Project = OutputOf<typeof GetProjectUcDef>;
type Stage = Project['stages'][number];
/** Задача, какой её ждёт open-polis. */
export type StageTask = InputOf<typeof SyncAppTasksUcDef>['items'][number];

/** Виды задач о стадиях: имена в open-polis, карточка находится по ним. */
export const StageTaskKind = {
  accept: 'projects.acceptStage',
  rework: 'projects.reworkStage',
} as const;

export type StageTasks = Readonly<
  Record<keyof typeof StageTaskKind, readonly StageTask[]>
>;

/** Имя стадии бывает длиной во весь предел строки open-polis, 500 знаков. */
const NAME_ROOM = 400;
const short = (name: string) =>
  name.length > NAME_ROOM ? `${name.slice(0, NAME_ROOM).trimEnd()}…` : name;

/**
 * Кого ждут стадии проекта. Место — «Текущие» компании, а не проект: открытая
 * внутри проекта не дала бы его остановить, а закрыть её человек не может.
 */
export const stageTasks = (
  project: Project,
  { leaderId }: { readonly leaderId: string },
): StageTasks => {
  const { projectId, polis, manager, managerLeft, stages } = project;
  if (project.state !== 'open') return { accept: [], rework: [] };

  const task = (
    what: string,
    { stage, name }: Stage,
    personIds: readonly string[],
    since: number,
  ): StageTask => ({
    key: `${projectId}:${stage}`,
    text: `${what} «${short(name)}»`,
    refs: { projectId, stage: String(stage) },
    personIds: [...personIds],
    polisId: polis.polisId,
    since,
  });

  const deciders = acceptorsOf({
    leaderId,
    acceptorId: project.acceptor?.personId,
    ownPolisId: project.ownPolisId,
  });
  const accept = stages.flatMap((stage) =>
    stage.state === 'submitted' && stage.submission && deciders.length > 0
      ? [task('Прими стадию', stage, deciders, stage.submission.at)]
      : [],
  );
  const rework = stages.flatMap((stage) =>
    stage.state === 'started' &&
    stage.returned &&
    !managerLeft &&
    stage.returned.by.personId !== manager.personId
      ? [task('Доделай стадию', stage, [manager.personId], stage.returned.at)]
      : [],
  );
  return { accept, rework };
};

/** Открытая задача о стадии, какой её отдаёт open-polis. */
export type OpenStageTask = {
  readonly refs?: Readonly<Record<string, string>> | undefined;
  readonly since: number;
};

/**
 * Сделано ли то, о чём просила открытая задача; нет — она ещё ждёт или больше
 * не нужна. Другое `since` — задача о прошлой сдаче или прошлом возврате.
 */
export const isStageTaskDone = (
  kind: keyof typeof StageTaskKind,
  { stages }: Project,
  { refs, since }: OpenStageTask,
): boolean => {
  const stage = stages.find((one) => String(one.stage) === refs?.stage);
  if (stage === undefined) return false;
  if (stage.state === 'accepted') return true;
  const isBack = stage.state === 'started' && stage.returned !== undefined;
  if (kind === 'accept') {
    if (stage.state !== 'submitted') return isBack;
    return stage.submission?.at !== since;
  }
  if (stage.state === 'submitted') return true;
  return isBack && stage.returned?.at !== since;
};
