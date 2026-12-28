import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectWorkUcDef } from '@u7-dev/domain/labor/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
} from '@u7-dev/domain/projects/contract';
import { ReceptionUiModuleDef, U7DevUiSetDef } from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { AppCodeLoaders } from 'dmg-ui';
import { ForeignCodes } from 'dmg-ui/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import { ReportsUiModuleDef, TasksUiModuleDef } from 'open-polis/tasks-ui';
import { projectsCodes } from './projects-codes';
import type { NestedGoal } from './shared/goal.types';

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
  progress: {
    accepted: 0,
    total: 0,
    submitted: 0,
    started: 0,
    addedAfterStart: 0,
    removed: 0,
    split: 0,
    dueMoves: 0,
  },
};

export const PROJECT: OutputOf<typeof GetProjectUcDef> = {
  ...SUMMARY,
  polis: { polisId: POLIS_ID, name: 'u7-dev' },
  result: 'Заказы приходят с сайта.',
  since: NOW,
  stages: [],
  dropped: [],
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
  kit.ucs.answer(GetProjectWorkUcDef, ok(WORK));
  return { kit, logger };
};
