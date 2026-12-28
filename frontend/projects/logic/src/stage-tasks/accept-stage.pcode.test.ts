import { describe, expect, it } from 'bun:test';
import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, err, type OutputOf, ok } from 'dmg-core';
import {
  MANAGER,
  NOW,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
} from '../projects-kit.fixture';
import { AcceptStagePlugCode } from './accept-stage.pcode';
import { ReworkStagePlugCode } from './rework-stage.pcode';

// Когда карточки задачи нет, а когда её не удалось прочитать; путь человека —
// в bot-node.tasks.test.ts.

type Project = OutputOf<typeof GetProjectUcDef>;
type Stage = Project['stages'][number];
type Load = Parameters<AcceptStagePlugCode['load']>[0];

const said = (text: string) => ({ text, at: NOW, by: { personId: MANAGER } });
const [STARTED] = PROJECT.stages;
if (STARTED === undefined) throw new Error('в примере нет стадии');
const SUBMITTED = {
  ...STARTED,
  state: 'submitted',
  submission: {
    ready: { text: 'Форма.', at: NOW },
    where: { text: 'На сайте.', at: NOW },
    at: NOW,
    by: { personId: MANAGER },
  },
} as unknown as Stage;
const RETURNED = {
  ...STARTED,
  returned: { words: said('Нет фото.'), at: NOW, by: { personId: MANAGER } },
} as unknown as Stage;

const UNAVAILABLE = err(
  CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
);
const RIGHTS = ok({ canStart: true, canEdit: true, canAccept: true });

/** Карточке отвечают проект и права; прочего она не читает. */
const contextOf = (project: unknown, rights: unknown = RIGHTS) =>
  ({
    given: {
      key: `${PROJECT_ID}:1`,
      refs: { projectId: PROJECT_ID, stage: '1' },
      since: NOW,
    },
    read: async (uc: unknown) => {
      if (uc === GetProjectUcDef) return project;
      if (uc === GetProjectRightsUcDef) return rights;
      throw new Error('лишнее чтение');
    },
  }) as unknown as Load;
const withStage = (stage: Stage, more: Partial<Project> = {}) =>
  ok({ ...PROJECT, ...more, stages: [stage] });

const accept = new AcceptStagePlugCode({ polisId: POLIS_ID });
const rework = new ReworkStagePlugCode();
const reworkOf = (project: unknown) =>
  rework.load(
    contextOf(project) as unknown as Parameters<ReworkStagePlugCode['load']>[0],
  );

describe('карточка «Принять стадию»', () => {
  it('стадия ждёт — карточка; длинные слова обрезаны', async () => {
    const card = await accept.load(
      contextOf(withStage({ ...SUBMITTED, result: 'я'.repeat(2000) })),
    );
    expect(card?.data).toMatchObject({
      name: 'Форма',
      ordered: true,
      stage: 1,
    });
    expect(card?.data.result).toHaveLength(600);
    expect(card?.data.result.endsWith('…')).toBe(true);
  });

  it('назван принимающий — кто проверил, не спрашиваем', async () => {
    const acceptor = { personId: MANAGER };
    const card = await accept.load(
      contextOf(withStage(SUBMITTED, { acceptor })),
    );
    expect(card?.data.ordered).toBe(false);
  });

  it.each([
    ['стадия снова в работе', withStage(RETURNED), RIGHTS],
    ['стадии нет', ok({ ...PROJECT, stages: [] }), RIGHTS],
    ['проект закрыт', withStage(SUBMITTED, { state: 'completed' }), RIGHTS],
    [
      'проекта нет',
      err(ProjectErrors.NOT_FOUND.make({ projectId: PROJECT_ID })),
      RIGHTS,
    ],
    [
      'решает другой',
      withStage(SUBMITTED),
      ok({ canStart: true, canEdit: true, canAccept: false }),
    ],
  ])('%s — карточки нет', async (_name, project, rights) => {
    expect(await accept.load(contextOf(project, rights))).toBeUndefined();
  });

  it('не прочитали проект или права — сбой, а не «дела нет»', async () => {
    await expect(accept.load(contextOf(UNAVAILABLE))).rejects.toThrow(
      'отказ чтения проекта',
    );
    await expect(
      accept.load(contextOf(withStage(SUBMITTED), UNAVAILABLE)),
    ).rejects.toThrow('отказ прав');
    // Так права отвечают, когда open-polis не ответил им самим.
    await expect(
      accept.load(contextOf(withStage(SUBMITTED), ok({}))),
    ).rejects.toThrow('права не прочитаны');
  });
});

describe('карточка «Доделать стадию»', () => {
  it('вернули — слова возврата; сдали снова — карточки нет', async () => {
    expect((await reworkOf(withStage(RETURNED)))?.data).toMatchObject({
      name: 'Форма',
      remark: 'Нет фото.',
    });
    expect(await reworkOf(withStage(SUBMITTED))).toBeUndefined();
    expect(await reworkOf(withStage(STARTED))).toBeUndefined();
  });
});
