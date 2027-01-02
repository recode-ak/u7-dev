import { beforeEach, expect, it } from 'bun:test';
import {
  GetCurrentUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { CurrentDeedsScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import * as v from 'valibot';
import { type Place, roadOf, SILENT } from '../deeds-road.fixture';
import {
  currentTask,
  GOAL,
  MANAGER,
  NOW,
  nestedGoals,
  POLIS_ID,
  projectsKit,
  SUMMARY,
  TASK,
} from '../projects-kit.fixture';

// «Текущие»: открытое вне проектов, без служебных задач нашего приложения.

const view = { order: 'due', closed: true } as const;
const carried = { projectsOrder: 'due', projectsClosed: true };
const at = (params: Place['params'] = {}): Place => ({
  screen: 'u7DevUi/projects/currentDeeds',
  params,
});
const WINDOW = {
  ...SUMMARY,
  projectId: testUuid('window'),
  name: 'Навести порядок в витрине',
  current: true as const,
};
const CHAIRS = currentTask('Заказать стулья');
const app = (name: string) => ({
  app: { name, kind: 'accept', key: 'k-1', refs: {}, since: NOW },
});

let kit: ReturnType<typeof projectsKit>['kit'];
const current = (
  goals: readonly (typeof WINDOW)[],
  tasks: readonly ReturnType<typeof currentTask>[],
) =>
  kit.ucs.answer(GetCurrentUcDef, ok({ goals: [...goals], tasks: [...tasks] }));
const data = async (params?: Place['params']) =>
  v.parse(
    CurrentDeedsScreenDef.data,
    await roadOf(kit, MANAGER).data(at(params)),
  );
const names = (params?: Place['params']) =>
  roadOf(kit, MANAGER).names(at(params));
const go = (action: string, input?: object) =>
  roadOf(kit, MANAGER).go(at(view), action, input);

beforeEach(() => {
  ({ kit } = projectsKit());
  current([WINDOW], [CHAIRS]);
});

const lines = async (params?: Place['params']) =>
  (await data(params)).deeds?.map(({ line }) => line);

it('цели с вложенным, за ними задачи; у самой цели слова нет', async () => {
  const PRICES = { ...GOAL, goalId: WINDOW.projectId, name: 'Ценники' };
  kit.ucs.answer(ListNestedGoalsUcDef, nestedGoals([GOAL, PRICES]));
  kit.ucs.answer(
    ListTasksUcDef,
    ok([{ ...TASK, goal: { projectId: WINDOW.projectId, name: WINDOW.name } }]),
  );
  expect(await lines()).toEqual([
    '1. 🎯 Навести порядок в витрине',
    '1.1 🎯 Ценники — в работе',
    '1.2 📌 Проверить заказ с телефона — предложена тебе',
    '2. 📌 Заказать стулья — никто не взял',
  ]);
  expect(await data()).not.toHaveProperty('unread');
  for (const { input } of kit.ucs.calls) {
    expect(input).toEqual({ polisId: POLIS_ID });
  }
});

it('служебных задач нашего приложения нет, чужого — видны', async () => {
  current(
    [],
    [
      currentTask('Принять цель', app('u7-dev')),
      currentTask('Проверить группу', app('school')),
    ],
  );
  expect((await data()).deeds?.map(({ line }) => line)).toEqual([
    '1. 📌 Проверить группу — ведёт приложение',
  ]);
});

it('шестнадцать дел — две страницы; порядок «Дел» остаётся', async () => {
  current(
    [WINDOW],
    Array.from({ length: 15 }, (_, index) => currentTask(`Дело ${index + 1}`)),
  );
  expect((await data()).deeds).toHaveLength(15);
  expect(await names()).toEqual(['open', 'more', 'all']);
  const next = await go('more');
  expect(next).toEqual(at({ ...view, page: 2 }));
  expect(await lines({ page: 2 })).toEqual(['16. 📌 Дело 15 — никто не взял']);
  expect(await lines({ page: 9 })).toEqual(['16. 📌 Дело 15 — никто не взял']);
  expect(await names({ page: 2 })).toEqual(['open', 'first', 'all']);
  expect(await roadOf(kit, MANAGER).go(next, 'first')).toEqual(
    at({ ...view, page: 1 }),
  );
});

it('цель вне проектов открывает карточка проекта, вложенную и задачу — своя', async () => {
  const PRICES = { ...GOAL, goalId: WINDOW.projectId, name: 'Ценники' };
  kit.ucs.answer(ListNestedGoalsUcDef, nestedGoals([PRICES]));
  expect(await go('open', { id: WINDOW.projectId })).toEqual({
    screen: 'u7DevUi/projects/projectCard',
    params: { projectId: WINDOW.projectId, ...view },
  });
  expect(await go('open', { id: PRICES.projectId })).toEqual({
    screen: 'u7DevUi/projects/goalCard',
    params: {
      goalId: WINDOW.projectId,
      projectId: PRICES.projectId,
      ...carried,
    },
  });
  expect(await go('open', { id: CHAIRS.taskId })).toEqual({
    screen: 'u7DevUi/projects/taskCard',
    params: { taskId: CHAIRS.taskId, ...carried },
  });
  expect(await go('all')).toEqual({
    screen: 'u7DevUi/projects/projectList',
    params: view,
  });
});

it('пусто — не то же, что не прочитать', async () => {
  current([], []);
  expect(await data()).toEqual({ deeds: [] });
  kit.ucs.answer(GetCurrentUcDef, SILENT);
  expect(await data()).toEqual({});
  expect(await names()).toEqual(['open', 'all']);
});

it.each([
  ['цели', ListNestedGoalsUcDef, 'goals'],
  ['задачи', ListTasksUcDef, 'tasks'],
] as const)(
  '%s внутри молчат — сами «Текущие» на месте',
  async (_what, uc, unread) => {
    kit.ucs.answer(uc, SILENT);
    expect(await data()).toMatchObject({
      deeds: [{ name: WINDOW.name }, { name: 'Заказать стулья' }],
      unread: [unread],
    });
  },
);
