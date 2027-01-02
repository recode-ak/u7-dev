import { beforeEach, describe, expect, it } from 'bun:test';
import {
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { ClosedDeedsScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import * as v from 'valibot';
import { type Place, roadOf, SILENT } from '../deeds-road.fixture';
import {
  GOAL,
  MANAGER,
  NOW,
  nestedGoals,
  POLIS_ID,
  PROJECT_ID,
  projectsKit,
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from '../shared/goal.types';
import type { Task } from '../shared/task.types';

// «Закрытые» проекта, цели и цели из «Текущих»: строки, страницы и дороги.

const carried = { projectsOrder: 'due', projectsClosed: true } as const;
const view = { order: 'due', closed: true } as const;
const at = (params: Place['params'] = {}): Place => ({
  screen: 'u7DevUi/projects/closedDeeds',
  params: { projectId: PROJECT_ID, ...params },
});
const CLOSED = { by: { personId: MANAGER }, at: NOW };
const RECEIPT: NestedGoal = {
  ...GOAL,
  projectId: testUuid('Чек'),
  goalId: GOAL.projectId,
  name: 'Чек',
  state: 'completed',
  step: 'accepted',
  closed: CLOSED,
  within: [...GOAL.within, { projectId: GOAL.projectId, name: GOAL.name }],
};
const done = (text: string, more: Partial<Task> = {}): Task => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  state: 'done',
  closed: CLOSED,
  ...more,
});
const DOMAIN = done('Купить домен');
/** Закрытая цель там же, где и `GOAL`, и задача прямо в проекте. */
const ofGoal = at({
  ...carried,
  goalId: PROJECT_ID,
  projectId: GOAL.projectId,
});

let kit: ReturnType<typeof projectsKit>['kit'];
const found = (goals: readonly NestedGoal[], tasks: readonly Task[]) => {
  kit.ucs.answer(ListNestedGoalsUcDef, nestedGoals(goals));
  kit.ucs.answer(ListTasksUcDef, ok([...tasks]));
};
const data = async (place = at()) =>
  v.parse(ClosedDeedsScreenDef.data, await roadOf(kit, MANAGER).data(place));
const lines = async (place = at()) =>
  (await data(place)).deeds.map(({ line }) => line);
const names = (place = at()) => roadOf(kit, MANAGER).names(place);
const go = (place: Place, action: string, input?: object) =>
  roadOf(kit, MANAGER).go(place, action, input);

beforeEach(() => {
  ({ kit } = projectsKit());
  found([GOAL, RECEIPT], [DOMAIN]);
});

describe('строки', () => {
  it('у проекта: цель из цели — с местом; чтений два, оба по полису', async () => {
    expect(await data()).toEqual({
      place: { kind: 'project', name: 'Сайт пекарни' },
      deeds: [
        {
          kind: 'goal',
          id: RECEIPT.projectId,
          goalId: GOAL.projectId,
          number: '1',
          level: 1,
          name: 'Чек',
          words: 'принята 24 декабря',
          place: 'Форма',
          line: '1. 🎯 Чек — принята 24 декабря',
        },
        {
          kind: 'task',
          id: DOMAIN.taskId,
          number: '2',
          level: 1,
          name: 'Купить домен',
          words: 'сделана 24 декабря',
          line: '2. 📌 Купить домен — сделана 24 декабря',
        },
      ],
    });
    expect(kit.ucs.calls.map(({ uc, input }) => [uc, input])).toEqual([
      ['listNestedGoals', { polisId: POLIS_ID }],
      ['listTasks', { polisId: POLIS_ID }],
    ]);
  });

  it('у цели — только её; имя места своё', async () => {
    const { place, deeds } = await data(ofGoal);
    expect(place).toEqual({ kind: 'goal', name: 'Форма' });
    expect(deeds).toMatchObject([{ name: 'Чек' }]);
    expect(deeds[0]).not.toHaveProperty('place');
  });

  it('имя проекта известно и по одной задаче', async () => {
    found([], [DOMAIN]);
    expect((await data()).place.name).toBe('Сайт пекарни');
  });

  it('и по одной цели, а имя цели — по ней самой', async () => {
    found([GOAL], []);
    expect((await data()).place.name).toBe('Сайт пекарни');
    expect((await data(ofGoal)).place.name).toBe('Форма');
  });

  it('пусто из старого сообщения — пусто, а не «не прочитать»', async () => {
    found([], []);
    expect(await data()).toEqual({ place: { kind: 'project' }, deeds: [] });
    expect(await names()).toEqual(['open', 'toProject', 'all']);
  });

  it.each([
    [
      'цели',
      ListNestedGoalsUcDef,
      'goals',
      ['1. 📌 Купить домен — сделана 24 декабря'],
    ],
    ['задачи', ListTasksUcDef, 'tasks', ['1. 🎯 Чек — принята 24 декабря']],
  ] as const)(
    '%s молчат — остальное видно',
    async (_what, uc, unread, rest) => {
      kit.ucs.answer(uc, SILENT);
      expect(await lines()).toEqual([...rest]);
      expect((await data()).unread).toEqual([unread]);
    },
  );
});

describe('страницы', () => {
  const sixteen = () =>
    found(
      [GOAL],
      Array.from({ length: 16 }, (_, index) =>
        done(`Дело ${index + 1}`, { closed: { ...CLOSED, at: NOW - index } }),
      ),
    );

  it('шестнадцать — пятнадцать и одно; место и порядок «Дел» остаются', async () => {
    sixteen();
    expect(await lines()).toHaveLength(15);
    expect(await names()).toEqual(['open', 'more', 'toProject', 'all']);
    const next = await go(at(carried), 'more');
    expect(next).toEqual(at({ ...carried, page: 2 }));
    expect(await lines(next)).toEqual(['16. 📌 Дело 16 — сделана 24 декабря']);
    expect(await names(next)).toEqual(['open', 'first', 'toProject', 'all']);
    expect(await go(next, 'first')).toEqual(at({ ...carried, page: 1 }));
  });

  it('страницы из адреса нет — последняя', async () => {
    sixteen();
    expect(await data(at({ page: 9 }))).toMatchObject({
      page: 2,
      deeds: [{ number: '16' }],
    });
  });
});

describe('дороги', () => {
  it('строка открывает закрытую цель и закрытую задачу', async () => {
    const from = at({ ...carried, page: 2 });
    expect(await go(from, 'open', { id: RECEIPT.projectId })).toEqual({
      screen: 'u7DevUi/projects/goalCard',
      params: {
        ...carried,
        goalId: GOAL.projectId,
        projectId: RECEIPT.projectId,
      },
    });
    expect(await go(from, 'open', { id: DOMAIN.taskId })).toEqual({
      screen: 'u7DevUi/projects/taskCard',
      params: { ...carried, taskId: DOMAIN.taskId },
    });
  });

  it('вверх — туда, откуда пришли; «Все дела» — в прежнем порядке', async () => {
    const project = at({ ...carried, page: 2 });
    expect(await go(project, 'toProject')).toEqual({
      screen: 'u7DevUi/projects/projectCard',
      params: { ...view, projectId: PROJECT_ID },
    });
    expect(await names(ofGoal)).toEqual(['open', 'toGoal', 'all']);
    expect(await go(ofGoal, 'toGoal')).toEqual({
      screen: 'u7DevUi/projects/goalCard',
      params: {
        ...carried,
        goalId: PROJECT_ID,
        projectId: GOAL.projectId,
      },
    });
    for (const place of [project, ofGoal]) {
      expect(await go(place, 'all')).toEqual({
        screen: 'u7DevUi/projects/projectList',
        params: view,
      });
    }
  });

  it('цель из «Текущих» открывает карточка проекта, а кнопка зовёт к цели', async () => {
    const outside = at({ ...carried, current: true });
    expect((await data(outside)).place.kind).toBe('goal');
    expect(await names(outside)).toEqual(['open', 'toGoal', 'all']);
    expect(await go(outside, 'toGoal')).toEqual({
      screen: 'u7DevUi/projects/projectCard',
      params: { ...view, projectId: PROJECT_ID },
    });
  });
});
