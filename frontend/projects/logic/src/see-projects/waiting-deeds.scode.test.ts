import { beforeEach, describe, expect, it } from 'bun:test';
import {
  ListAwaitingGoalsUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { WaitingDeedsScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import * as v from 'valibot';
import { type Place, roadOf, SILENT } from '../deeds-road.fixture';
import {
  GOAL,
  MANAGER,
  POLIS_ID,
  PROJECT_ID,
  projectsKit,
  submittedGoal,
  TASK,
} from '../projects-kit.fixture';
import type { ListedTask } from '../shared/task.types';

// «Кого ждут дела»: строки, страницы, куда ведут и что видно, когда open-polis
// ответил не на всё. Группы и места — в waiting-deeds.test.ts.

const view = { order: 'due', closed: true } as const;
const carried = { projectsOrder: 'due', projectsClosed: true };
const at = (params: Place['params'] = {}): Place => ({
  screen: 'u7DevUi/projects/waitingDeeds',
  params,
});
const task = (text: string, since: number): ListedTask => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  since,
  goal: undefined,
  people: [],
});
const FORM = submittedGoal('Форма', 5);
const CHAIRS = task('Заказать стулья', 1);

let kit: ReturnType<typeof projectsKit>['kit'];
const data = async (params?: Place['params'], reader = MANAGER) =>
  v.parse(
    WaitingDeedsScreenDef.data,
    await roadOf(kit, reader).data(at(params)),
  );
const names = (params?: Place['params']) =>
  roadOf(kit, MANAGER).names(at(params));

beforeEach(() => {
  ({ kit } = projectsKit());
  kit.ucs.answer(ListAwaitingGoalsUcDef, ok([FORM]));
  kit.ucs.answer(ListTasksUcDef, ok([CHAIRS]));
});

it('строки по порядку групп, без номеров; на кнопке — дело, а не слово', async () => {
  expect(await data()).toEqual({
    deeds: [
      {
        id: FORM.projectId,
        goalId: PROJECT_ID,
        kind: 'goal',
        group: 'yours',
        name: 'Форма',
        words: 'ждёт твоей приёмки',
        line: '🎯 Форма',
        place: ['Сайт пекарни'],
      },
      {
        id: CHAIRS.taskId,
        kind: 'task',
        group: 'nobody',
        name: 'Заказать стулья',
        line: '📌 Заказать стулья',
        place: ['Текущие'],
      },
    ],
  });
});

it('что сказал заголовок группы, строка не повторяет', async () => {
  const acceptors = [{ personId: testUuid('marat'), name: 'Марат' }];
  kit.ucs.answer(
    ListAwaitingGoalsUcDef,
    ok([
      submittedGoal('Чек', 1, { acceptors }),
      submittedGoal('Оплата', 2, { acceptors: [] }),
      FORM,
    ]),
  );
  kit.ucs.answer(ListTasksUcDef, ok([CHAIRS, TASK]));
  expect(
    (await data()).deeds.map(({ group, name, words }) => [group, name, words]),
  ).toEqual([
    ['yours', 'Форма', 'ждёт твоей приёмки'],
    ['yours', TASK.text, 'предложена тебе'],
    ['nobody', 'Заказать стулья', undefined],
    ['acceptance', 'Чек', 'примет Марат'],
    ['acceptance', 'Оплата', undefined],
  ]);
});

it('спрашиваем о своей компании', async () => {
  await data();
  expect(kit.ucs.names().toSorted()).toEqual([
    'listAwaitingGoals',
    'listNestedGoals',
    'listTasks',
  ]);
  for (const { input } of kit.ucs.calls) {
    expect(input).toEqual({ polisId: POLIS_ID });
  }
});

describe('одинаковые кнопки', () => {
  const within = (...names: string[]) => ({
    within: names.map((name) => ({ projectId: testUuid(name), name })),
  });
  /** Цель с этим именем на своём месте: имена могут совпасть, id — нет. */
  const goal = (at: number, name: string, ...place: string[]) =>
    submittedGoal(name, at, {
      projectId: testUuid(`${at}`),
      ...within(...place),
    });
  const buttons = async (...goals: ReturnType<typeof goal>[]) => {
    kit.ucs.answer(ListAwaitingGoalsUcDef, ok(goals));
    kit.ucs.answer(ListTasksUcDef, ok([]));
    return (await data()).deeds.map(({ line }) => line);
  };

  it('имена совпали — ещё и где стоит; у остальных только имя', async () => {
    expect(
      await buttons(
        goal(1, 'Договор', 'Сайт пекарни'),
        goal(2, 'Чек', 'Сайт пекарни'),
        goal(3, 'Договор', 'Бот компании', 'Оплата'),
      ),
    ).toEqual(['🎯 Договор — Сайт пекарни', '🎯 Чек', '🎯 Договор — Оплата']);
  });

  it('длинные имена с одним началом совпадают после обрезки; место не вытесняет имя', async () => {
    const long = 'Проверить '.repeat(10);
    const lines = await buttons(
      goal(1, `${long}раз`, 'Сайт пекарни'),
      goal(2, `${long}два`, `Бот ${'компании '.repeat(50)}`),
    );
    expect(lines[0]).toEndWith('… — Сайт пекарни');
    expect(lines[1]).toContain('… — Бот компании');
    for (const line of lines) {
      expect(line).toStartWith('🎯 Проверить Проверить');
      expect(line.length).toBeLessThanOrEqual(64);
    }
  });

  it('совпало и место — дописывать нечего', async () => {
    expect(
      await buttons(
        goal(1, 'Договор', 'Сайт пекарни'),
        goal(2, 'Договор', 'Сайт пекарни'),
      ),
    ).toEqual(['🎯 Договор', '🎯 Договор']);
  });

  it('место не прочиталось — только имя, у соседа с местом оно есть', async () => {
    kit.ucs.answer(ListAwaitingGoalsUcDef, ok([]));
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    kit.ucs.answer(
      ListTasksUcDef,
      ok([
        CHAIRS,
        {
          ...CHAIRS,
          taskId: testUuid('вторая'),
          since: 2,
          goal: { projectId: GOAL.projectId, name: GOAL.name },
        },
      ]),
    );
    expect((await data()).deeds.map(({ line }) => line)).toEqual([
      '📌 Заказать стулья — Текущие',
      '📌 Заказать стулья',
    ]);
  });
});

describe('страницы', () => {
  const many = (count: number) =>
    Array.from({ length: count }, (_, index) =>
      task(`Дело ${index + 1}`, index),
    );

  it('по восемь, порядок «Дел» остаётся', async () => {
    kit.ucs.answer(ListAwaitingGoalsUcDef, ok([]));
    kit.ucs.answer(ListTasksUcDef, ok(many(9)));
    const first = await data();
    expect(first.deeds).toHaveLength(8);
    expect(await names()).toEqual(['open', 'more', 'all']);
    const next = await roadOf(kit, MANAGER).go(at(view), 'more');
    expect(next).toEqual(at({ ...view, page: 2 }));
    const second = await data({ page: 2 });
    expect(second.deeds.map(({ line }) => line)).toEqual(['📌 Дело 9']);
    expect(await names({ page: 2 })).toEqual(['open', 'first', 'all']);
    expect(await roadOf(kit, MANAGER).go(next, 'first')).toEqual(
      at({ ...view, page: 1 }),
    );
  });
});

describe('куда ведёт', () => {
  const go = (action: string, input?: object) =>
    roadOf(kit, MANAGER).go(at(view), action, input);

  it('строка — к своему делу', async () => {
    expect(await go('open', { id: FORM.projectId })).toEqual({
      screen: 'u7DevUi/projects/goalCard',
      params: { goalId: PROJECT_ID, projectId: FORM.projectId, ...carried },
    });
    expect(await go('open', { id: CHAIRS.taskId })).toEqual({
      screen: 'u7DevUi/projects/taskCard',
      params: { taskId: CHAIRS.taskId, ...carried },
    });
  });

  it('«Все дела» — с прежним порядком', async () => {
    expect(await go('all')).toEqual({
      screen: 'u7DevUi/projects/projectList',
      params: view,
    });
  });
});

describe('open-polis ответил не на всё', () => {
  const IN_GOAL = {
    ...CHAIRS,
    goal: { projectId: GOAL.projectId, name: GOAL.name },
  };
  const seen = async () => {
    const { deeds, unread } = await data();
    return [deeds.map(({ name }) => name), unread];
  };

  it('молчат сданные цели — задачи на месте', async () => {
    kit.ucs.answer(ListAwaitingGoalsUcDef, SILENT);
    expect(await seen()).toEqual([['Заказать стулья'], ['goals']]);
  });

  it('молчат задачи — цели на месте', async () => {
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await seen()).toEqual([['Форма'], ['tasks']]);
  });

  it('молчат цели компании — дело видно без места', async () => {
    kit.ucs.answer(ListTasksUcDef, ok([IN_GOAL]));
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    expect(await seen()).toEqual([['Форма', 'Заказать стулья'], ['places']]);
    expect((await data()).deeds[1]).not.toHaveProperty('place');
  });

  it('места не прочитать, но все известны — не говорим об этом', async () => {
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    expect(await seen()).toEqual([['Форма', 'Заказать стулья'], undefined]);
  });

  it('молчит всё — строк нет, дальше можно ко всем делам', async () => {
    for (const uc of [
      ListAwaitingGoalsUcDef,
      ListTasksUcDef,
      ListNestedGoalsUcDef,
    ]) {
      kit.ucs.answer(uc, SILENT);
    }
    expect(await data()).toEqual({ deeds: [], unread: ['goals', 'tasks'] });
    expect(await names()).toEqual(['open', 'all']);
  });
});
