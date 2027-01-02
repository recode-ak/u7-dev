import { beforeEach, describe, expect, it } from 'bun:test';
import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetHistoryUcDef } from '@u7-dev/domain/history/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import { ClosedDeedsScreenDef, ProjectCardScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import {
  GOAL,
  MANAGER,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  SUMMARY,
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from './goal.types';
import type { Task } from './task.types';

// Проект изнутри: дерево его открытых целей и задач, кнопки и прежние адреса.

type Kit = ReturnType<typeof projectsKit>['kit'];

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);
const goal = (name: string, more: Partial<NestedGoal> = {}): NestedGoal => ({
  ...GOAL,
  projectId: testUuid(name),
  name,
  ...more,
});
/** Задача цели с этим именем; без неё — прямо в проекте. */
const task = (text: string, of?: string, more: Partial<Task> = {}): Task => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  ...(of === undefined ? {} : { goal: { projectId: testUuid(of), name: of } }),
  ...more,
});
const many = (count: number, name: string) =>
  Array.from({ length: count }, (_, index) => `${name} ${index + 1}`);

let kit: Kit;
const goals = (...list: NestedGoal[]) =>
  kit.ucs.answer(ListNestedGoalsUcDef, ok(list));
const tasks = (...list: Task[]) => kit.ucs.answer(ListTasksUcDef, ok(list));

const at = (params: object = {}) =>
  ProjectCardScreenDef.at({ projectId: PROJECT_ID, ...params });
type Address = Parameters<Kit['runtime']['open']>[0];
const open = (address: Address = at(), reader?: string) =>
  kit.runtime.open(
    address,
    RuntimeKit.options(
      reader === undefined
        ? {}
        : { subject: { uuid: reader, hasRole: () => false } },
    ),
  );
const data = async (address = at(), reader?: string) =>
  v.parse(ProjectCardScreenDef.data, (await open(address, reader)).view().data);
const names = async (address = at()) =>
  (await open(address)).view().actions.map(({ name }) => name);
const press = (
  screen: Awaited<ReturnType<typeof open>>,
  action: string,
  input: object = {},
) =>
  screen.act({
    action,
    input,
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
const act = async (action: string, input: object = {}, address = at()) =>
  press(await open(address), action, input);

beforeEach(() => {
  ({ kit } = projectsKit());
});

const lines = async (address = at(), reader?: string) =>
  (await data(address, reader)).deeds?.map(({ line }) => line);
/** Цель внутри цели с этим именем. */
const inner = (name: string, of: string, more: Partial<NestedGoal> = {}) =>
  goal(name, { goalId: testUuid(of), ...more });
const ACCEPTED = { state: 'completed', step: 'accepted' } as const;

describe('что внутри проекта', () => {
  it('одно дерево: цели, их цели и задачи, потом задачи проекта; чужих нет', async () => {
    goals(
      goal('Форма'),
      goal('Оплата', { step: 'submitted' }),
      inner('Чек', 'Форма'),
      goal('Чужая цель', { goalId: testUuid('Другой проект') }),
    );
    tasks(
      task('Договор с банком', 'Оплата', { agent: true }),
      task('Купить домен'),
      task('Проверить чек', 'Чек'),
      task('Чужая', 'Другой проект'),
      task('Из «Текущих»', undefined, { goal: undefined }),
    );
    expect(await lines()).toEqual([
      '1. 🎯 Оплата — ждёт приёмки',
      '1.1 📌 Договор с банком — ведёт агент',
      '2. 🎯 Форма — в работе',
      '2.1 🎯 Чек — в работе',
      '2.1.1 📌 Проверить чек — никто не взял',
      '3. 📌 Купить домен — никто не взял',
    ]);
    expect(await lines(at(), MANAGER)).toContain(
      '1. 🎯 Оплата — ждёт твоей приёмки',
    );
  });

  it('строка открывает: цель на любой ступени и задача — свою карточку', async () => {
    goals(goal('Форма'), inner('Чек', 'Форма'));
    tasks(task('Проверить чек', 'Чек'));
    const view = { order: 'due', closed: true } as const;
    const carried = { projectsOrder: 'due', projectsClosed: true };
    const from = at({ ...view, page: 2 });
    expect(await act('open', { id: testUuid('Форма') }, from)).toHaveProperty(
      'address',
      {
        screen: 'u7DevUi/projects/goalCard',
        params: {
          ...carried,
          goalId: PROJECT_ID,
          projectId: testUuid('Форма'),
        },
      },
    );
    expect(await act('open', { id: testUuid('Чек') }, from)).toHaveProperty(
      'address.params',
      {
        ...carried,
        goalId: testUuid('Форма'),
        projectId: testUuid('Чек'),
      },
    );
    expect(
      await act('open', { id: testUuid('Проверить чек') }, from),
    ).toHaveProperty('address', {
      screen: 'u7DevUi/projects/taskCard',
      params: { ...carried, taskId: testUuid('Проверить чек') },
    });
  });

  it('два чтения по полису на любой глубине; проект назван — список не читаем', async () => {
    goals(goal('Форма'), inner('Чек', 'Форма'), inner('Копия', 'Чек'));
    await open();
    const asked = kit.ucs.calls.filter(({ uc }) =>
      ['listTasks', 'listNestedGoals'].includes(uc),
    );
    expect(asked.map(({ input }) => input)).toEqual([
      { polisId: POLIS_ID },
      { polisId: POLIS_ID },
    ]);
    expect(kit.ucs.names()).not.toContain('listProjects');
  });

  it('три ступени не влезли — глубже счётом, и сколько ждёт читателя', async () => {
    goals(goal('Форма'), inner('Чек', 'Форма', { step: 'submitted' }));
    tasks(...many(14, 'Дело').map((text) => task(text, 'Чек')));
    const seen = (await data(at(), MANAGER)).deeds;
    expect(seen).toMatchObject([
      { number: '1' },
      { number: '1.1', inside: 'внутри 14, ждут тебя 14' },
    ]);
    expect(seen).toHaveLength(2);
    expect((await data()).deeds?.[1]?.inside).toBe('внутри 14');
  });
});

describe('страницы', () => {
  const sixteen = () => goals(...many(16, 'Цель').map((name) => goal(name)));

  it('шестнадцать целей — пятнадцать и одна; номера продолжаются', async () => {
    sixteen();
    const first = await data();
    expect(first.deeds).toHaveLength(15);
    expect(first).toMatchObject({ page: 1, more: true });
    expect(await names()).not.toContain('first');
    expect(await act('more')).toMatchObject({
      address: { params: { projectId: PROJECT_ID, page: 2 } },
    });

    const second = at({ page: 2 });
    const rest = await data(second);
    expect(rest.deeds?.map(({ line }) => line)).toEqual([
      '16. 🎯 Цель 16 — в работе',
    ]);
    expect(rest).not.toHaveProperty('more');
    expect(await names(second)).not.toContain('more');
    expect(await act('first', {}, second)).toMatchObject({
      address: { params: { projectId: PROJECT_ID, page: 1 } },
    });
  });

  it('дальше — тот же проект в том же порядке, и когда адрес его не называл', async () => {
    sixteen();
    const view = { order: 'due', closed: true } as const;
    for (const address of [
      at(view),
      ProjectCardScreenDef.at(view),
      at({ ...view, page: 1 }),
    ]) {
      const moved = await act('more', {}, address);
      expect(moved).toHaveProperty('address.params', {
        projectId: PROJECT_ID,
        ...view,
        page: 2,
      });
    }
  });

  it('страницы из адреса уже нет — последняя', async () => {
    sixteen();
    expect(await data(at({ page: 7 }))).toMatchObject({
      page: 2,
      deeds: [{ number: '16' }],
    });
  });
});

describe('кнопки карточки', () => {
  it('«Все дела» — в том же порядке, без проекта и страницы', async () => {
    const view = { order: 'due', closed: true } as const;
    const moved = await act('list', {}, at({ ...view, page: 2 }));
    expect(moved).toHaveProperty('address.params', view);
  });

  it('цель из «Текущих» — вверх к ним, в том же порядке; у проекта так не зовём', async () => {
    expect(await names()).not.toContain('current');
    kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, current: true }));
    const from = at({ order: 'due', closed: true, page: 2 });
    expect(await names(from)).toContain('current');
    expect(await act('current', {}, from)).toHaveProperty('address', {
      screen: 'u7DevUi/projects/currentDeeds',
      params: { order: 'due', closed: true },
    });
  });

  it('координатору на карточке проекта «Завести проект» не предлагаем', async () => {
    kit.ucs.answer(
      GetProjectRightsUcDef,
      ok({ canStart: true, canEdit: true }),
    );
    expect((await data()).canStart).toBe(true);
    expect(await names()).not.toContain('start');
  });
});

describe('прочиталось не всё', () => {
  it('цели молчат — проект и его задачи на месте', async () => {
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    tasks(task('Купить домен'), task('Вход', 'Форма'));
    const seen = await data();
    expect(seen).toMatchObject({
      project: { name: 'Сайт пекарни' },
      deeds: [{ name: 'Купить домен' }],
      unread: ['goals'],
    });
    expect(seen.deeds).toHaveLength(1);
  });

  it('задачи молчат — проект и цели на месте, неполного счёта нет', async () => {
    goals(
      ...many(15, 'Цель').map((name) => goal(name)),
      inner('Чек', 'Цель 1'),
    );
    kit.ucs.answer(ListTasksUcDef, SILENT);
    const seen = await data();
    expect(seen).toMatchObject({
      project: { name: 'Сайт пекарни' },
      unread: ['tasks'],
    });
    expect(seen.deeds).toHaveLength(15);
    expect(seen.deeds?.[0]).not.toHaveProperty('inside');
  });

  it('молчат оба — проект на месте; молчит он сам — дерева без него нет', async () => {
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await data()).toMatchObject({
      project: { name: 'Сайт пекарни' },
      deeds: [],
      unread: ['goals', 'tasks'],
    });
    kit.ucs.answer(GetProjectUcDef, SILENT);
    const seen = await data();
    expect(seen).toMatchObject({ projectId: PROJECT_ID, empty: false });
    expect(seen).not.toHaveProperty('project');
    expect(seen).not.toHaveProperty('deeds');
  });
});

describe('«Закрытые»', () => {
  const closed = { by: { personId: MANAGER }, at: TASK.since };
  const done = { state: 'done', closed } as const;
  const CLOSED = [
    goal('Форма', { ...ACCEPTED, closed }),
    inner('Чек', 'Форма', { state: 'stopped', closed }),
  ];
  const address = (params: object = {}) => ({
    screen: 'u7DevUi/projects/closedDeeds',
    params: { projectId: PROJECT_ID, ...params },
  });

  it('число на кнопке — сколько строк на экране, на любой глубине', async () => {
    goals(...CLOSED, goal('Оплата'));
    tasks(
      task('Вход', 'Чек', { state: 'cancelled', closed }),
      task('Стала целью', undefined, { state: 'became', closed }),
      ...many(15, 'Дело').map((text) => task(text, 'Оплата', done)),
    );
    expect(await data()).toMatchObject({ hasClosed: true, closedCount: 18 });
    expect(await names()).toEqual(['open', 'closed', 'about', 'list']);

    const view = { order: 'due', closed: true } as const;
    const carried = { projectsOrder: 'due', projectsClosed: true };
    const moved = await act('closed', {}, at({ ...view, page: 1 }));
    expect(moved).toHaveProperty('address', address(carried));
    const first = await open(
      ClosedDeedsScreenDef.at({ projectId: PROJECT_ID }),
    );
    const last = await open(
      ClosedDeedsScreenDef.at({ projectId: PROJECT_ID, page: 2 }),
    );
    const rows = [first, last].flatMap(
      (screen) => v.parse(ClosedDeedsScreenDef.data, screen.view().data).deeds,
    );
    expect(rows).toHaveLength(18);
  });

  it('закрытого нет — кнопки нет; ставшая целью задача не в счёт', async () => {
    goals(goal('Форма'));
    tasks(task('Стала целью', undefined, { state: 'became', closed }));
    const seen = await data();
    expect(seen).not.toHaveProperty('hasClosed');
    expect(seen).not.toHaveProperty('closedCount');
    expect(await names()).not.toContain('closed');
  });

  it('прочиталось не всё — кнопка без числа; не прочиталось ничего — её нет', async () => {
    goals(...CLOSED);
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await data()).toMatchObject({ hasClosed: true });
    expect(await data()).not.toHaveProperty('closedCount');

    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    expect(await names()).not.toContain('closed');

    tasks(task('Вход', undefined, done));
    expect(await data()).toMatchObject({ hasClosed: true });
    expect(await data()).not.toHaveProperty('closedCount');
  });

  it('у цели из «Текущих» экран знает, что это цель', async () => {
    goals(...CLOSED);
    kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, current: true }));
    expect(await act('closed')).toHaveProperty(
      'address',
      address({ current: true }),
    );
  });
});

describe('проект закрыт или пуст', () => {
  it('дел нет — строк нет, и это прочитано', async () => {
    goals(goal('Форма', ACCEPTED));
    const seen = await data();
    expect(seen.deeds).toEqual([]);
    expect(seen).not.toHaveProperty('unread');
  });

  it.each(['completed', 'stopped'] as const)(
    'закрыт (%s) — день и причина; что внутри осталось открытым, видно',
    async (state) => {
      goals(goal('Форма', ACCEPTED));
      tasks(task('Купить домен'));
      kit.ucs.answer(
        GetProjectUcDef,
        ok({
          ...PROJECT,
          state,
          closed: {
            by: { personId: MANAGER },
            at: TASK.since,
            reason: { text: 'Передумали', at: TASK.since },
          },
        }),
      );
      const seen = await data();
      expect(seen).toMatchObject({
        project: { state, closed: '24 декабря', reason: 'Передумали' },
        deeds: [{ line: '1. 📌 Купить домен — никто не взял' }],
      });
      expect(await names()).toEqual(['open', 'about', 'list']);
    },
  );
});

describe('прежние адреса', () => {
  const OTHER = testUuid('другой проект');
  /** Ответ зависит от адреса: чужой проект под видом нужного не пройдёт. */
  const isOther = (input: unknown, key: string) =>
    v.parse(v.looseObject({}), input)[key] === OTHER;
  const back = async (screen: string, params: object) => {
    kit.ucs.answer(ListDaySummariesUcDef, SILENT);
    kit.ucs.answer(GetHistoryUcDef, ok({ object: 'project', records: [] }));
    kit.ucs.answer(GetProjectUcDef, ({ input }) =>
      ok(
        isOther(input, 'projectId')
          ? { ...PROJECT, projectId: OTHER, name: 'Другой' }
          : PROJECT,
      ),
    );
    kit.ucs.answer(ListNestedGoalsUcDef, ({ input }) =>
      ok(
        isOther(input, 'goalId')
          ? [
              goal('Вход', { goalId: OTHER, due: '2026-05-01' }),
              goal('Оплата', { goalId: OTHER, due: '2026-04-01' }),
              goal('Чек', {
                goalId: OTHER,
                state: 'completed',
                step: 'accepted',
              }),
            ]
          : [GOAL],
      ),
    );
    const found = await kit.runtime.restore(
      {
        address: { screen: `u7DevUi/projects/${screen}`, params },
        revision: 0,
      },
      RuntimeKit.options({}),
    );
    if (!found.ok) throw new Error(JSON.stringify(found.error));
    return found.value;
  };
  const restored = async (screen: string, params: object) =>
    (await back(screen, params)).view();
  const projectId = OTHER;
  const goalId = OTHER;
  const named = { name: 'Другой' };

  it.each([
    ['projectCard', { projectId }, { projectId, project: named }],
    [
      'projectCard',
      { projectId, order: 'due', closed: true },
      { projectId, project: named },
    ],
    ['goalCard', { goalId }, { goal: { name: 'Вход' } }],
    [
      'goalCard',
      { goalId, projectId: testUuid('Чек'), order: 'due', closed: true },
      { goal: { name: 'Чек', projectId: testUuid('Чек') } },
    ],
    [
      'goalCard',
      { goalId, order: 'due', closed: false },
      { goal: { name: 'Оплата' } },
    ],
    ['taskCard', { taskId: TASK.taskId }, { task: { text: TASK.text } }],
    [
      'taskCard',
      { taskId: TASK.taskId, projectsOrder: 'due', projectsClosed: true },
      { task: { text: TASK.text } },
    ],
    ['projectWork', { projectId, period: 'week' }, named],
    ['daySummaries', { projectId }, named],
    ['projectHistory', { projectId }, named],
    ['editProject', { projectId, order: 'since' }, { project: named }],
    [
      'goalList',
      { goalId, order: 'plan' },
      {
        goals: [
          { projectId: testUuid('Вход') },
          { projectId: testUuid('Оплата') },
          { projectId: testUuid('Чек') },
        ],
      },
    ],
  ])('%s %o — то же дело, что и было', async (screen, params, data) => {
    expect((await restored(screen, params)).data).toMatchObject(data);
  });

  it('«Опции» и список — с теми же настройками; проект на список не едет', async () => {
    const options = await back('projectOptions', {
      projectId,
      order: 'due',
      closed: true,
    });
    expect(options.view().data).toEqual({ order: 'due', closed: true });
    expect(await press(options, 'hideClosed')).toHaveProperty(
      'address.params',
      { order: 'due', closed: false },
    );

    kit.ucs.answer(ListProjectsUcDef, ok([{ ...SUMMARY, projectId }]));
    const list = await back('projectList', { order: 'due', closed: true });
    expect(await press(list, 'open', { id: projectId })).toMatchObject({
      address: { params: { projectId, order: 'due', closed: true } },
    });
  });

  it('проекта в адресе нет — первый в названном порядке', async () => {
    const [late, soon] = ['поздний', 'скорый'].map((name) => testUuid(name));
    kit.ucs.answer(
      ListProjectsUcDef,
      ok([
        { ...SUMMARY, projectId: late ?? '', due: '2027-02-01' },
        { ...SUMMARY, projectId: soon ?? '', due: '2027-01-10' },
      ]),
    );
    expect((await restored('projectCard', {})).data).toMatchObject({
      projectId: late,
    });
    expect(
      (await restored('projectCard', { order: 'due', closed: true })).data,
    ).toMatchObject({ projectId: soon });
  });
});
