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
import { ProjectCardScreenDef } from '@u7-dev/ui';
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

// Проект изнутри: его задачи, цели страницами и задачи под каждой целью.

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
const closed = (text: string, state: string, of?: string) =>
  task(text, of, { state, closed: { at: TASK.since } });
const many = (count: number, name: string) =>
  Array.from({ length: count }, (_, index) => `${name} ${index + 1}`);

let kit: Kit;
const goals = (...list: NestedGoal[]) =>
  kit.ucs.answer(ListNestedGoalsUcDef, ok(list));
const tasks = (...list: Task[]) => kit.ucs.answer(ListTasksUcDef, ok(list));

const at = (params: object = {}) =>
  ProjectCardScreenDef.at({ projectId: PROJECT_ID, ...params });
const open = (address = at(), reader?: string) =>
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

describe('что внутри проекта', () => {
  it('сперва его задачи, потом цели, под каждой — её задачи; чужих нет', async () => {
    goals(goal('Форма'), goal('Оплата', { step: 'submitted' }));
    tasks(
      task('Договор с банком', 'Оплата', { agent: true }),
      task('Купить домен'),
      task('Проверить вход', 'Форма'),
      task('Чужая', 'Другой проект'),
      task('Из «Текущих»', undefined, { goal: undefined }),
    );

    expect((await data()).deeds).toEqual([
      {
        id: testUuid('Купить домен'),
        group: 'tasks',
        name: 'Купить домен',
        words: 'никто не взял',
        line: '– Купить домен — никто не взял',
      },
      {
        id: testUuid('Оплата'),
        group: 'goals',
        number: 2,
        name: 'Оплата',
        words: 'ждёт приёмки',
        line: '2. 🎯 Оплата — ждёт приёмки',
        tasks: [{ name: 'Договор с банком', words: 'ведёт агент' }],
      },
      {
        id: testUuid('Форма'),
        group: 'goals',
        number: 1,
        name: 'Форма',
        words: 'в работе',
        line: '1. 🎯 Форма — в работе',
        tasks: [{ name: 'Проверить вход', words: 'никто не взял' }],
      },
    ]);
  });

  it('читателю — «ждёт твоей приёмки» и «делаешь ты», и под целью', async () => {
    goals(goal('Оплата', { step: 'submitted' }));
    tasks(
      task('Договор', 'Оплата', {
        assignee: {
          person: { personId: MANAGER, name: 'Нурлан' },
          how: 'taken',
          at: TASK.since,
          left: false,
        },
      }),
    );
    expect((await data(at(), MANAGER)).deeds).toMatchObject([
      { words: 'ждёт твоей приёмки', tasks: [{ words: 'делаешь ты' }] },
    ]);
  });

  it('у цели с открытыми целями внутри — сколько их и сколько ждут приёмки', async () => {
    const count = { accepted: 1, done: 1, submitted: 0, started: 1 };
    goals(
      goal('Ждут', {
        goals: { ...count, submitted: 1, total: 4, stopped: 2 },
      }),
      goal('Не ждут', { goals: { ...count, total: 4, stopped: 0 } }),
      goal('Закрыты', {
        goals: { ...count, started: 0, total: 2, stopped: 1 },
      }),
      goal('Пустая'),
    );
    const asked = async () => {
      const { deeds = [] } = await data();
      return deeds.map(({ name, inside }) => [name, inside]);
    };
    expect(await asked()).toEqual([
      ['Ждут', { open: 2, submitted: 1 }],
      ['Не ждут', { open: 2 }],
      ['Закрыты', undefined],
      ['Пустая', undefined],
    ]);
    // Счёт приходит с самой целью: отдельно о нём не спрашиваем.
    expect(
      kit.ucs.calls.filter(({ uc }) => uc === 'listNestedGoals'),
    ).toHaveLength(1);
  });

  it('строка открывает: задача — свою карточку, цель — свою', async () => {
    goals(goal('Форма'));
    tasks(task('Купить домен'));
    expect(await act('open', { id: testUuid('Купить домен') })).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/taskCard',
        params: { taskId: testUuid('Купить домен') },
      },
    });
    expect(await act('open', { id: testUuid('Форма') })).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalCard',
        params: { goalId: PROJECT_ID, projectId: testUuid('Форма') },
      },
    });
  });

  it('задачи — одним чтением по полису; проект назван — список не читаем', async () => {
    goals(goal('Форма'), goal('Оплата'));
    await open();
    const asked = kit.ucs.calls.filter(({ uc }) => uc === 'listTasks');
    expect(asked).toHaveLength(1);
    expect(asked[0]).toMatchObject({ input: { polisId: POLIS_ID } });
    expect(asked[0]?.input).not.toHaveProperty('goalId');
    expect(kit.ucs.names()).not.toContain('listProjects');
  });

  it('пять задач у цели — три и «ещё 2»; три — без хвоста', async () => {
    goals(goal('Форма'), goal('Оплата'));
    tasks(
      ...many(5, 'Дело').map((text) => task(text, 'Форма')),
      ...many(3, 'Счёт').map((text) => task(text, 'Оплата')),
    );
    const [first, second] = (await data()).deeds ?? [];
    expect(first?.tasks).toHaveLength(3);
    expect(first?.moreTasks).toBe(2);
    expect(second?.tasks).toHaveLength(3);
    expect(second).not.toHaveProperty('moreTasks');
  });

  it('десять задач прямо в проекте — восемь, об остальных сказано', async () => {
    tasks(...many(10, 'Дело').map((text) => task(text)));
    const seen = await data();
    expect(seen.deeds?.filter(({ group }) => group === 'tasks')).toHaveLength(
      8,
    );
    expect(seen.moreTasks).toBe(2);
  });
});

describe('страницы целей', () => {
  const eight = () => goals(...many(8, 'Цель').map((name) => goal(name)));

  it('восемь целей — шесть и две; номера продолжаются', async () => {
    eight();
    tasks(task('Купить домен'));
    const first = await data();
    expect(first.deeds?.map(({ group }) => group)).toEqual([
      'tasks',
      ...many(6, '').map(() => 'goals' as const),
    ]);
    expect(first).toMatchObject({ page: 1, more: true });
    expect(await names()).not.toContain('first');
    expect(await act('more')).toMatchObject({
      address: { params: { projectId: PROJECT_ID, page: 2 } },
    });

    const second = at({ page: 2 });
    const rest = await data(second);
    // Задачи прямо в проекте — только на первой.
    expect(rest.deeds).toMatchObject([
      { number: 7, line: '7. 🎯 Цель 7 — в работе' },
      { number: 8, line: '8. 🎯 Цель 8 — в работе' },
    ]);
    expect(rest).not.toHaveProperty('more');
    expect(await names(second)).not.toContain('more');
    expect(await act('first', {}, second)).toMatchObject({
      address: { params: { projectId: PROJECT_ID, page: 1 } },
    });
  });

  it('дальше — тот же проект в том же порядке, и когда адрес его не называл', async () => {
    eight();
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
    eight();
    expect(await data(at({ page: 7 }))).toMatchObject({
      page: 2,
      deeds: [{ number: 7 }, { number: 8 }],
    });
  });

  it('шесть целей — страница одна', async () => {
    goals(...many(6, 'Цель').map((name) => goal(name)));
    const seen = await data();
    expect(seen.deeds).toHaveLength(6);
    expect(seen).not.toHaveProperty('page');
    expect(seen).not.toHaveProperty('more');
  });
});

describe('закрытое — счётом', () => {
  const accepted = { state: 'completed', step: 'accepted' } as const;

  it('цели проекта и задачи в нём и в этих целях; снятое не считается', async () => {
    goals(
      goal('Форма', accepted),
      goal('Чек', { state: 'completed', step: 'done' }),
      goal('Чат', { state: 'stopped' }),
      goal('Оплата'),
    );
    tasks(
      closed('а', 'done'),
      closed('б', 'done', 'Форма'),
      closed('в', 'done', 'Оплата'),
      closed('г', 'cancelled'),
      closed('д', 'declined', 'Форма'),
      closed('е', 'became', 'Оплата'),
      closed('ж', 'done', 'Другой проект'),
    );
    const seen = await data();
    expect(seen.finished).toEqual({ goals: 2, tasks: 3 });
    expect(seen.deeds).toMatchObject([{ name: 'Оплата' }]);
    // Под целью — только открытые: закрытые «в» и «е» не видны и не в остатке.
    expect(seen.deeds?.[0]).not.toHaveProperty('tasks');

    tasks(
      closed('в', 'done', 'Оплата'),
      ...many(3, 'Счёт').map((text) => task(text, 'Оплата')),
      closed('е', 'became', 'Оплата'),
    );
    const [payment] = (await data()).deeds ?? [];
    expect(payment?.tasks?.map(({ name }) => name)).toEqual(many(3, 'Счёт'));
    expect(payment).not.toHaveProperty('moreTasks');
  });

  it('ноль не называем; оба нуля — счёта нет', async () => {
    goals(goal('Форма', accepted));
    expect((await data()).finished).toEqual({ goals: 1 });

    goals(goal('Оплата'));
    tasks(closed('а', 'done'));
    expect((await data()).finished).toEqual({ tasks: 1 });

    tasks(closed('г', 'cancelled'));
    expect(await data()).not.toHaveProperty('finished');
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

describe('«Всё дерево»', () => {
  const inner = (more: Partial<NonNullable<NestedGoal['goals']>> = {}) => ({
    goals: {
      ...{ accepted: 0, done: 0, submitted: 0, started: 0, stopped: 0 },
      total: 1,
      ...more,
    },
  });
  const accepted = { state: 'completed', step: 'accepted' } as const;
  const seen = async (address = at()) =>
    (await names(address)).includes('wholeTree');

  it('всё открытое видно на карточке — кнопки нет', async () => {
    expect(await seen()).toBe(false);
    goals(...many(6, 'Цель').map((name) => goal(name)));
    tasks(
      ...many(8, 'Дело').map((text) => task(text)),
      ...many(3, 'Счёт').map((text) => task(text, 'Цель 1')),
      task('Чужая', 'Другой проект'),
      closed('а', 'done', 'Цель 1'),
    );
    expect(await seen()).toBe(false);
  });

  it('седьмая цель закрыта — открытые видны все, кнопки нет', async () => {
    goals(goal('Чек', accepted), ...many(6, 'Цель').map((name) => goal(name)));
    expect(await seen()).toBe(false);
  });

  it.each<[string, () => unknown]>([
    [
      'девятая задача прямо в проекте',
      () => tasks(...many(9, 'Дело').map((text) => task(text))),
    ],
    [
      'четвёртая задача у цели',
      () => tasks(...many(4, 'Счёт').map((text) => task(text, 'Форма'))),
    ],
    ['седьмая цель', () => goals(...many(7, 'Цель').map((name) => goal(name)))],
    ['цель внутри цели', () => goals(goal('Форма', inner()))],
    [
      'открытая цель внутри закрытой',
      () => goals(goal('Форма', { ...accepted, ...inner() })),
    ],
    [
      'открытая задача внутри закрытой цели',
      () => {
        goals(goal('Форма', accepted));
        tasks(task('Вход', 'Форма'));
      },
    ],
  ])('%s — кнопка есть', async (_what, given) => {
    goals(goal('Форма'));
    given();
    expect(await seen()).toBe(true);
    expect(await seen(at({ page: 2 }))).toBe(true);
  });

  it('внутри целей всё закрыто — кнопки нет: дерево показало бы то же', async () => {
    goals(
      goal('Форма', inner({ accepted: 2, done: 1, total: 3 })),
      goal('Чек', { ...accepted, ...inner({ accepted: 1 }) }),
    );
    expect(await seen()).toBe(false);
  });

  it('проект закрыт — кнопки нет', async () => {
    goals(goal('Форма', inner()));
    kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, state: 'completed' }));
    expect(await seen()).toBe(false);
  });

  it('ведёт к дереву этого проекта в том же порядке «Дел», без страницы', async () => {
    goals(...many(7, 'Цель').map((name) => goal(name)));
    const view = { order: 'due', closed: true } as const;
    expect(await act('wholeTree', {}, at({ ...view, page: 2 }))).toHaveProperty(
      'address',
      {
        screen: 'u7DevUi/projects/wholeTree',
        params: { projectId: PROJECT_ID, ...view },
      },
    );
  });
});

describe('прочиталось не всё', () => {
  it('цели молчат — проект и его задачи на месте, счёта нет', async () => {
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    tasks(task('Купить домен'), task('Вход', 'Форма'), closed('а', 'done'));
    const seen = await data();
    expect(seen).toMatchObject({
      project: { name: 'Сайт пекарни' },
      deeds: [{ name: 'Купить домен' }],
      unread: ['goals'],
    });
    expect(seen.deeds).toHaveLength(1);
    // Чьи задачи закрыты, без целей не узнать: неполное число соврало бы.
    expect(seen).not.toHaveProperty('finished');
  });

  it('задачи молчат — проект и цели на месте', async () => {
    goals(goal('Форма'), goal('Чек', { state: 'completed', step: 'accepted' }));
    kit.ucs.answer(ListTasksUcDef, SILENT);
    const seen = await data();
    expect(seen).toMatchObject({
      project: { name: 'Сайт пекарни' },
      deeds: [{ name: 'Форма' }],
      finished: { goals: 1 },
      unread: ['tasks'],
    });
    expect(seen.deeds?.[0]).not.toHaveProperty('tasks');
  });
});

describe('открытых дел нет', () => {
  it('только заведён — ни дел, ни счёта; целей не спрашиваем', async () => {
    const { goals: _, ...bare } = PROJECT;
    kit.ucs.answer(GetProjectUcDef, ok(bare));
    const seen = await data();
    expect(seen).toMatchObject({ project: { name: 'Сайт пекарни' } });
    for (const key of ['deeds', 'finished', 'unread', 'more']) {
      expect(seen).not.toHaveProperty(key);
    }
    expect(kit.ucs.names()).not.toContain('listNestedGoals');
  });

  it.each(['completed', 'stopped'] as const)(
    'закрыт (%s) — день и причина; открытое внутри не показываем',
    async (state) => {
      goals(goal('Форма'));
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
      });
      expect(seen).not.toHaveProperty('deeds');
      expect(await names()).toEqual(['open', 'days', 'about', 'list']);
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
    expect(await press(list, 'open', { projectId })).toMatchObject({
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
