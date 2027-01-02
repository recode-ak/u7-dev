import { beforeEach, expect, it } from 'bun:test';
import { GetCurrentUcDef } from '@u7-dev/domain/projects/contract';
import { CurrentDeedsScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import * as v from 'valibot';
import { type Place, roadOf, SILENT } from '../deeds-road.fixture';
import {
  currentTask,
  MANAGER,
  NOW,
  POLIS_ID,
  projectsKit,
  SUMMARY,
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

it('цели, за ними задачи; слово, чей ход, — только у задачи', async () => {
  expect(await data()).toEqual({
    deeds: [
      {
        id: WINDOW.projectId,
        group: 'goals',
        number: 1,
        name: 'Навести порядок в витрине',
        line: '1. 🎯 Навести порядок в витрине',
      },
      {
        id: CHAIRS.taskId,
        group: 'tasks',
        number: 2,
        name: 'Заказать стулья',
        words: 'никто не взял',
        line: '2. Заказать стулья — никто не взял',
      },
    ],
  });
  expect(kit.ucs.calls.map(({ input }) => input)).toEqual([
    { polisId: POLIS_ID },
  ]);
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
    '1. Проверить группу — ведёт приложение',
  ]);
});

it('девять дел — две страницы; порядок «Дел» остаётся', async () => {
  current(
    [WINDOW],
    Array.from({ length: 8 }, (_, index) => currentTask(`Дело ${index + 1}`)),
  );
  expect((await data()).deeds).toHaveLength(8);
  expect(await names()).toEqual(['open', 'more', 'all']);
  const next = await go('more');
  expect(next).toEqual(at({ ...view, page: 2 }));
  expect((await data({ page: 2 })).deeds?.map(({ number }) => number)).toEqual([
    9,
  ]);
  expect(await names({ page: 2 })).toEqual(['open', 'first', 'all']);
  expect(await roadOf(kit, MANAGER).go(next, 'first')).toEqual(
    at({ ...view, page: 1 }),
  );
});

it('цель открывает карточка проекта, задачу — своя; «Все дела» — как были', async () => {
  expect(await go('open', { id: WINDOW.projectId })).toEqual({
    screen: 'u7DevUi/projects/projectCard',
    params: { projectId: WINDOW.projectId, ...view },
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
