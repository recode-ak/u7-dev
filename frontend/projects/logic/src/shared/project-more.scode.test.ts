import { beforeEach, describe, expect, it } from 'bun:test';
import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
} from '@u7-dev/domain/projects/contract';
import {
  EditProjectScreenDef,
  GoalListScreenDef,
  ProjectCardScreenDef,
  ProjectMoreScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  GOAL,
  PROJECT,
  PROJECT_ID,
  projectsKit,
} from '../projects-kit.fixture';

// «Ещё о проекте» и дорога назад с экранов, что она открывает.

type Kit = ReturnType<typeof projectsKit>['kit'];
type Address = Parameters<Kit['runtime']['open']>[0];

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);
const projectId = PROJECT_ID;
const VIEW = { order: 'due', closed: true } as const;

let kit: Kit;
const may = (canEdit: boolean) =>
  kit.ucs.answer(GetProjectRightsUcDef, ok({ canStart: false, canEdit }));
const open = (address: Address) =>
  kit.runtime.open(address, RuntimeKit.options({}));
const names = async (address: Address) =>
  (await open(address)).view().actions.map(({ name }) => name);
const act = async (address: Address, action: string) => {
  const screen = await open(address);
  return screen.act({
    action,
    input: {},
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
};
const more = ProjectMoreScreenDef.at({ projectId, ...VIEW });

beforeEach(() => {
  ({ kit } = projectsKit());
  may(true);
});

describe('«Ещё о проекте»', () => {
  it('с карточки — с тем же проектом и порядком', async () => {
    const card = ProjectCardScreenDef.at({ projectId, ...VIEW, page: 2 });
    expect(await act(card, 'about')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectMore',
        params: { projectId, ...VIEW },
      },
    });
  });

  it.each([
    ['work', 'projectWork', { projectId, period: 'week' }],
    ['days', 'daySummaries', { projectId }],
    ['history', 'projectHistory', { projectId }],
    [
      'goals',
      'goalList',
      { goalId: projectId, projectsOrder: 'due', projectsClosed: true },
    ],
    ['edit', 'editProject', { projectId, ...VIEW }],
    ['toProject', 'projectCard', { projectId, ...VIEW }],
    ['all', 'projectList', VIEW],
  ])('%s ведёт на %s', async (action, screen, params) => {
    expect(await act(more, action)).toMatchObject({
      address: { screen: `u7DevUi/projects/${screen}`, params },
    });
  });

  it('«Изменить» — только у кого право; целей не заводили — «Все цели» нет', async () => {
    expect(await names(more)).toContain('edit');
    may(false);
    expect(await names(more)).not.toContain('edit');

    expect(await names(more)).toContain('goals');
    const { goals: _, ...bare } = PROJECT;
    kit.ucs.answer(GetProjectUcDef, ok(bare));
    expect(await names(more)).not.toContain('goals');
  });

  it('для кого, что обещали, срок и сколько раз его меняли', async () => {
    expect((await open(more)).view().data).toMatchObject({
      customer: 'Пекарня',
      result: 'Заказы приходят с сайта.',
      due: '1 июня',
      dueMoves: 1,
    });
    const { customer, due, ...bare } = PROJECT;
    expect([customer, due]).toEqual(['Пекарня', '2026-06-01']);
    kit.ucs.answer(GetProjectUcDef, ok({ ...bare, dueMoves: 0 }));
    const { data } = (await open(more)).view();
    expect(data).toMatchObject({ customer: 'u7-dev' });
    expect(data).not.toHaveProperty('due');
    expect(data).not.toHaveProperty('dueMoves');
  });

  it('цель из «Текущих» — сказано, что цель', async () => {
    expect((await open(more)).view().data).not.toHaveProperty('current');
    kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, current: true }));
    expect((await open(more)).view().data).toMatchObject({ current: true });
  });

  it('проект не прочитать — остаётся путь к нему и ко всем', async () => {
    kit.ucs.answer(GetProjectUcDef, SILENT);
    expect(await names(more)).toEqual(['toProject', 'all']);
  });
});

describe('назад со «Всех целей» и «Изменить»', () => {
  it('цели проекта — к проекту и ко всем делам', async () => {
    const list = GoalListScreenDef.at({ goalId: projectId, page: 2 });
    expect(await names(list)).not.toContain('toGoal');
    expect(await act(list, 'toProject')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectCard',
        params: { projectId },
      },
    });
    expect(await act(list, 'all')).toMatchObject({
      address: { screen: 'u7DevUi/projects/projectList' },
    });
  });

  it('цели внутри цели — к ней, с теми же «Опциями»', async () => {
    const outer = { projectId: GOAL.projectId, name: GOAL.name };
    kit.ucs.answer(
      ListNestedGoalsUcDef,
      ok([
        {
          ...GOAL,
          projectId: testUuid('inner'),
          goalId: outer.projectId,
          within: [...GOAL.within, outer],
        },
      ]),
    );
    const list = GoalListScreenDef.at({
      goalId: outer.projectId,
      order: 'plan',
    });
    expect(await names(list)).not.toContain('toProject');
    expect(await act(list, 'toGoal')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalCard',
        params: {
          goalId: projectId,
          projectId: outer.projectId,
          order: 'plan',
        },
      },
    });
  });

  it('целей не прочитать — чьи они, не знаем: только ко всем делам', async () => {
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    expect(await names(GoalListScreenDef.at({ goalId: projectId }))).toEqual([
      'open',
      'all',
    ]);
  });

  it('с «Изменить» — к этому же проекту, и когда менять нельзя', async () => {
    may(false);
    expect(
      await act(EditProjectScreenDef.at({ projectId, ...VIEW }), 'toProject'),
    ).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectCard',
        params: { projectId, ...VIEW },
      },
    });
  });
});
