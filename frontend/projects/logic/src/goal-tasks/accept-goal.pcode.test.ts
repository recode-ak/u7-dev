import { describe, expect, it } from 'bun:test';
import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import { CoreErrors, err, ok } from 'dmg-core';
import {
  GOAL,
  MANAGER,
  NOW,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
} from '../projects-kit.fixture';
import type { NestedGoal } from '../shared/goal.types';
import { AcceptGoalPlugCode } from './accept-goal.pcode';
import { ReworkGoalPlugCode } from './rework-goal.pcode';

// Когда карточки задачи нет, а когда её не удалось прочитать; путь человека —
// в bot-node.tasks.test.ts.

type Load = Parameters<AcceptGoalPlugCode['load']>[0];

const said = (text: string) => ({ text, at: NOW });
const who = { by: { personId: MANAGER }, at: NOW };
const SUBMITTED: NestedGoal = {
  ...GOAL,
  step: 'submitted',
  submission: { ...who, ready: said('Форма.'), where: said('На сайте.') },
};
const RETURNED: NestedGoal = {
  ...SUBMITTED,
  step: 'started',
  returned: { ...who, times: 1, words: said('Нет фото.') },
};

const UNAVAILABLE = err(
  CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' }),
);
const RIGHTS = ok({ canStart: true, canEdit: true, canAccept: true });

/** Карточке отвечают цель и права; прочего она не читает. */
const contextOf = (project: unknown, rights: unknown = RIGHTS) =>
  ({
    given: {
      key: GOAL.projectId,
      refs: { projectId: GOAL.projectId },
      since: NOW,
    },
    read: async (uc: unknown) => {
      if (uc === GetProjectUcDef) return project;
      if (uc === GetProjectRightsUcDef) return rights;
      throw new Error('лишнее чтение');
    },
  }) as unknown as Load;
const withGoal = (nested: NestedGoal) =>
  ok({ ...PROJECT, projectId: nested.projectId, nested });

const accept = new AcceptGoalPlugCode({ polisId: POLIS_ID });
const rework = new ReworkGoalPlugCode();
const reworkOf = (project: unknown) =>
  rework.load(
    contextOf(project) as unknown as Parameters<ReworkGoalPlugCode['load']>[0],
  );

describe('карточка «Принять цель»', () => {
  it('цель ждёт — карточка; длинные слова обрезаны', async () => {
    const card = await accept.load(
      contextOf(withGoal({ ...SUBMITTED, result: 'я'.repeat(2000) })),
    );
    expect(card?.data).toMatchObject({
      projectId: GOAL.projectId,
      topId: PROJECT_ID,
      project: 'Сайт пекарни',
      name: 'Форма',
      check: 'Заказать',
      ordered: true,
    });
    expect(card?.data.result).toHaveLength(600);
    expect(card?.data.result.endsWith('…')).toBe(true);
  });

  it('на глубине — проект самый верхний', async () => {
    const within = [...GOAL.within, { projectId: MANAGER, name: 'Оплата' }];
    const card = await accept.load(
      contextOf(withGoal({ ...SUBMITTED, within })),
    );
    expect(card?.data).toMatchObject({
      topId: PROJECT_ID,
      project: 'Сайт пекарни',
    });
  });

  it('проверку не назвали — поля нет', async () => {
    const { check: _, ...bare } = SUBMITTED;
    const card = await accept.load(contextOf(withGoal(bare)));
    expect(card?.data).not.toHaveProperty('check');
  });

  it.each([
    [
      'агент — чьё поручение',
      { agent: true, by: { personId: MANAGER, name: 'Нурлан' } },
      { agentFor: 'Нурлан' },
    ],
    [
      'агент, имени не прочитать — отметка остаётся',
      { agent: true },
      { agentForUnknown: true },
    ],
    [
      'человек — отметки нет',
      { by: { personId: MANAGER, name: 'Нурлан' } },
      {},
    ],
  ] as const)('сдал %s', async (_who, sent, marks) => {
    const submission = { ...SUBMITTED.submission, ...sent };
    const card = await accept.load(
      contextOf(withGoal({ ...SUBMITTED, submission } as NestedGoal)),
    );
    const { agentFor, agentForUnknown } = card?.data ?? {};
    expect({ agentFor, agentForUnknown }).toEqual({
      agentFor: undefined,
      agentForUnknown: undefined,
      ...marks,
    });
  });

  it('назван принимающий — кто проверил, не спрашиваем', async () => {
    const acceptor = { personId: MANAGER, projectId: PROJECT_ID };
    const card = await accept.load(
      contextOf(withGoal({ ...SUBMITTED, acceptor })),
    );
    expect(card?.data.ordered).toBe(false);
  });

  it.each([
    ['цель снова в работе', withGoal(RETURNED), RIGHTS],
    ['цель уже не внутри другой', ok(PROJECT), RIGHTS],
    ['цель закрыта', withGoal({ ...SUBMITTED, state: 'stopped' }), RIGHTS],
    [
      'цели нет',
      err(ProjectErrors.NOT_FOUND.make({ projectId: PROJECT_ID })),
      RIGHTS,
    ],
    [
      'решает другой',
      withGoal(SUBMITTED),
      ok({ canStart: true, canEdit: true, canAccept: false }),
    ],
  ])('%s — карточки нет', async (_name, project, rights) => {
    expect(await accept.load(contextOf(project, rights))).toBeUndefined();
  });

  it('не прочитали цель или права — сбой, а не «дела нет»', async () => {
    await expect(accept.load(contextOf(UNAVAILABLE))).rejects.toThrow(
      'отказ чтения цели',
    );
    await expect(
      accept.load(contextOf(withGoal(SUBMITTED), UNAVAILABLE)),
    ).rejects.toThrow('отказ прав');
    // Так права отвечают, когда open-polis не ответил им самим.
    await expect(
      accept.load(contextOf(withGoal(SUBMITTED), ok({}))),
    ).rejects.toThrow('права не прочитаны');
  });
});

describe('карточка «Доделать цель»', () => {
  it('вернули — слова возврата; сдали снова — карточки нет', async () => {
    expect((await reworkOf(withGoal(RETURNED)))?.data).toMatchObject({
      name: 'Форма',
      project: 'Сайт пекарни',
      remark: 'Нет фото.',
    });
    expect(await reworkOf(withGoal(SUBMITTED))).toBeUndefined();
    expect(await reworkOf(withGoal(GOAL))).toBeUndefined();
  });
});
