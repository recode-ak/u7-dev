import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectWorkUcDef } from '@u7-dev/domain/labor/contract';
import { GetPolisUcDef, ListPolisesUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetCurrentUcDef,
  GetProjectUcDef,
  GetTaskUcDef,
  ListAwaitingGoalsUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { ReceptionUiModuleDef, U7DevUiSetDef } from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { AppCodeLoaders } from 'dmg-ui';
import { ForeignCodes } from 'dmg-ui/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { ReportsUiModuleDef, TasksUiModuleDef } from 'open-polis/tasks-ui';
import * as v from 'valibot';
import { projectsCodes } from './projects-codes';
import type { NestedGoal } from './shared/goal.types';
import type { Task } from './shared/task.types';

export const POLIS_ID = testUuid('u7-dev');
export const PROJECT_ID = testUuid('bakery');
export const MANAGER = testUuid('nurlan');
/** 24 декабря 2026, 01:00 в Уральске: на сервере ещё 23-е. */
export const NOW = Date.UTC(2026, 11, 23, 20);

type Summary = OutputOf<typeof ListProjectsUcDef>[number];

export const SUMMARY: Summary = {
  projectId: PROJECT_ID,
  name: 'Сайт пекарни',
  customer: 'Пекарня',
  manager: { personId: MANAGER, name: 'Нурлан' },
  managerLeft: false,
  state: 'open',
  due: '2026-06-01',
  firstDue: '2026-05-01',
  dueMoves: 1,
  goals: {
    accepted: 1,
    done: 0,
    submitted: 0,
    started: 1,
    total: 2,
    stopped: 0,
  },
};

export const PROJECT: OutputOf<typeof GetProjectUcDef> = {
  ...SUMMARY,
  polis: { polisId: POLIS_ID, name: 'u7-dev' },
  result: 'Заказы приходят с сайта.',
  since: NOW,
};

/** Цель прямо внутри `PROJECT`: идёт, со сроком, решает Нурлан. */
export const GOAL: NestedGoal = {
  projectId: testUuid('form'),
  goalId: PROJECT_ID,
  name: 'Форма',
  result: 'Можно заказать',
  check: 'Заказать',
  due: '2026-03-01',
  dueMoves: 0,
  manager: { personId: MANAGER, name: 'Нурлан' },
  managerLeft: false,
  customer: 'Пекарня',
  state: 'open',
  step: 'started',
  since: NOW,
  within: [{ projectId: PROJECT_ID, name: 'Сайт пекарни' }],
  acceptors: [{ personId: MANAGER, name: 'Нурлан' }],
};

/** Цели, как их отдаёт open-polis: компании — все, внутри одной — её прямые. */
export const nestedGoals =
  (goals: readonly NestedGoal[]) =>
  ({ input }: { readonly input: unknown }) => {
    const { goalId } = v.parse(
      v.object({ goalId: v.optional(v.string()) }),
      input,
    );
    return ok(
      goals.filter((goal) => goalId === undefined || goal.goalId === goalId),
    );
  };

/** Сданная цель прямо внутри `PROJECT`; `at` — когда сдали. */
export const submittedGoal = (
  name: string,
  at: number,
  more: Partial<NestedGoal> = {},
): NestedGoal => ({
  ...GOAL,
  projectId: testUuid(name),
  name,
  step: 'submitted',
  submission: {
    at,
    by: { personId: MANAGER, name: 'Нурлан' },
    ready: { text: 'Готово', at },
    where: { text: 'На сайте', at },
  },
  ...more,
});

/** Задача прямо в `PROJECT`: предложена Нурлану, её никто не взял. */
export const TASK: Task = {
  taskId: testUuid('task'),
  polis: PROJECT.polis,
  goal: { projectId: PROJECT_ID, name: 'Сайт пекарни' },
  text: 'Проверить заказ с телефона',
  author: { personId: testUuid('daniyar'), name: 'Данияр' },
  state: 'waiting',
  since: NOW,
  people: [{ person: { personId: MANAGER, name: 'Нурлан' }, left: false }],
  vacant: false,
};

/** Задача из «Текущих»: ни в проекте, ни в цели, её никто не взял. */
export const currentTask = (
  text: string,
  more: Partial<Task> = {},
): Omit<Task, 'goal'> => {
  const { goal: _, ...task } = { ...TASK, people: [], ...more };
  return { ...task, taskId: testUuid(text), text };
};

type Polis = OutputOf<typeof ListPolisesUcDef>[number];

/** Полис компании: хозяин поручений в нём — наш бот. */
export const POLIS: Polis = {
  polisId: POLIS_ID,
  name: 'u7-dev',
  ownerApp: 'u7-dev',
  kind: 'company',
  enrollmentOpen: false,
  since: NOW,
  leader: { personId: MANAGER, name: 'Нурлан' },
  withVoice: 1,
  withoutVoice: 0,
};

export const WORK: OutputOf<typeof GetProjectWorkUcDef> = {
  running: false,
  topics: [],
  time: { human: 0, replies: 0, remote: 0, shared: 0, agents: 0 },
  people: [],
  late: 0,
};

/** Коды раздела на заглушках open-polis; журнал — в памяти, часы — `NOW`. */
export const projectsKit = () => {
  const logger = new MemoryLogger();
  const codes = projectsCodes({ polisId: POLIS_ID, clock: () => NOW, logger });
  const kit = new RuntimeKit(
    AppCodeLoaders.ofSet(U7DevUiSetDef, [
      codes,
      ForeignCodes.of(ReceptionUiModuleDef),
      ForeignCodes.of(TasksUiModuleDef),
      ForeignCodes.of(ReportsUiModuleDef),
    ]),
  );
  kit.ucs.answer(
    GetProjectRightsUcDef,
    ok({ canStart: false, canEdit: false }),
  );
  kit.ucs.answer(ListProjectsUcDef, ok([SUMMARY]));
  kit.ucs.answer(GetProjectUcDef, ok(PROJECT));
  kit.ucs.answer(ListNestedGoalsUcDef, ok([GOAL]));
  kit.ucs.answer(ListTasksUcDef, ok([]));
  kit.ucs.answer(ListAwaitingGoalsUcDef, ok([]));
  kit.ucs.answer(GetCurrentUcDef, ok({ goals: [], tasks: [] }));
  kit.ucs.answer(GetTaskUcDef, ok(TASK));
  kit.ucs.answer(GetPolisUcDef, ok({ ...POLIS, members: [], inside: [] }));
  kit.ucs.answer(ListPolisesUcDef, ok([POLIS]));
  kit.ucs.answer(GetProjectWorkUcDef, ok(WORK));
  return { kit, logger };
};
