import { beforeEach, describe, expect, it } from 'bun:test';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { GoalCardScreenDef, GoalListScreenDef } from '@u7-dev/ui';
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
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from './goal.types';
import type { Task } from './task.types';

// Что внутри цели: цели и задачи одним списком, страницами.

type Kit = ReturnType<typeof projectsKit>['kit'];

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);
const COUNT = {
  accepted: 0,
  done: 0,
  submitted: 0,
  started: 1,
  total: 1,
  stopped: 0,
};
const OUTER: NestedGoal = { ...GOAL, goals: COUNT };
const inner = (name: string, more: Partial<NestedGoal> = {}): NestedGoal => ({
  ...GOAL,
  projectId: testUuid(name),
  goalId: OUTER.projectId,
  name,
  within: [...GOAL.within, { projectId: OUTER.projectId, name: OUTER.name }],
  ...more,
});
const task = (text: string, more: Partial<Task> = {}): Task => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  ...more,
});
const closed = (text: string, state: string) =>
  task(text, { state, closed: { at: TASK.since } });

let kit: Kit;
/** Цель проекта и то, что внутри неё: чтение одно, разница — чья цель. */
const inside = (
  goals: readonly NestedGoal[] | typeof SILENT,
  outer: NestedGoal = OUTER,
) =>
  kit.ucs.answer(ListNestedGoalsUcDef, ({ input }) => {
    const { goalId } = v.parse(v.object({ goalId: v.string() }), input);
    if (goalId !== OUTER.projectId) return ok([outer]);
    return 'ok' in goals ? goals : ok([...goals]);
  });
const tasks = (...list: Task[]) => kit.ucs.answer(ListTasksUcDef, ok(list));

const at = (params: object = {}) =>
  GoalCardScreenDef.at({ goalId: PROJECT_ID, ...params });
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
  v.parse(GoalCardScreenDef.data, (await open(address, reader)).view().data);
const names = async (address = at()) =>
  (await open(address)).view().actions.map(({ name }) => name);
const act = async (action: string, input: object = {}, address = at()) => {
  const screen = await open(address);
  return screen.act({
    action,
    input,
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
};

beforeEach(() => {
  ({ kit } = projectsKit());
});

describe('задачи цели', () => {
  it('никто не взял и ведёт агент — обе со словами, обе открываются', async () => {
    tasks(task('Проверить вход'), task('Сервер ждёт', { agent: true }));

    const seen = await data();

    expect(seen.deeds).toEqual([
      {
        id: testUuid('Проверить вход'),
        group: 'tasks',
        number: 1,
        name: 'Проверить вход',
        words: 'никто не взял',
        line: '1. Проверить вход — никто не взял',
      },
      {
        id: testUuid('Сервер ждёт'),
        group: 'tasks',
        number: 2,
        name: 'Сервер ждёт',
        words: 'ведёт агент',
        line: '2. Сервер ждёт — ведёт агент',
      },
    ]);
    for (const { id } of seen.deeds ?? []) {
      expect(await act('open', { id })).toMatchObject({
        address: {
          screen: 'u7DevUi/projects/taskCard',
          params: { taskId: id },
        },
      });
    }
  });

  it('спрашиваем полис компании и эту цель', async () => {
    await open();
    expect(kit.ucs.calls).toContainEqual(
      expect.objectContaining({
        uc: 'listTasks',
        input: { polisId: POLIS_ID, goalId: GOAL.projectId },
      }),
    );
  });

  it('длинный текст — в кнопке короче, слово целиком', async () => {
    tasks(task('Проверить '.repeat(20).trim()));
    const [deed] = (await data()).deeds ?? [];
    expect(deed?.name).toBe('Проверить '.repeat(20).trim());
    expect(deed?.line).toEndWith('… — никто не взял');
    expect(deed?.line.length).toBeLessThanOrEqual(64);
  });

  it.each([20, 50, 128])(
    'имя в %i знаков — в кнопке видны и задача, и слово; в тексте имя целиком',
    async (length) => {
      const name = 'Константин-'.repeat(12).slice(0, length);
      tasks(
        task('Проверить вход на настоящих iPhone и Android', {
          assignee: {
            person: { personId: MANAGER, name },
            how: 'taken',
            at: TASK.since,
            left: false,
          },
        }),
      );
      const [deed] = (await data()).deeds ?? [];
      expect(deed?.words).toBe(`делает ${name}`);
      expect(deed?.line.length).toBeLessThanOrEqual(64);
      expect(deed?.line).toStartWith('1. Проверить вход');
      expect(deed?.line).toContain(' — делает Константин');
    },
  );

  it('читателю — «делаешь ты»', async () => {
    tasks(
      task('Вход', {
        assignee: {
          person: { personId: MANAGER, name: 'Нурлан' },
          how: 'taken',
          at: TASK.since,
          left: false,
        },
      }),
    );
    expect((await data(at(), MANAGER)).deeds).toMatchObject([
      { words: 'делаешь ты' },
    ]);
    expect((await data()).deeds).toMatchObject([{ words: 'делает Нурлан' }]);
  });

  it('счёт — сделанные из открытых и сделанных; закрытые строками не стоят', async () => {
    tasks(
      task('Вход'),
      closed('Сайт', 'done'),
      closed('Чек', 'cancelled'),
      closed('Чат', 'became'),
    );
    const seen = await data();
    expect(seen.tasks).toEqual({ done: 1, total: 2 });
    expect(seen.deeds).toHaveLength(1);
  });

  it('все сделаны — счёт есть, строк нет; задач не было — и счёта нет', async () => {
    tasks(...['а', 'б', 'в'].map((text) => closed(text, 'done')));
    const all = await data();
    expect(all.tasks).toEqual({ done: 3, total: 3 });
    expect(all).not.toHaveProperty('deeds');

    tasks();
    expect(await data()).not.toHaveProperty('tasks');
  });
});

describe('цели внутри', () => {
  it('открытые — перед задачами, закрытые — после; номер по плану', async () => {
    inside([
      inner('Корзина', { state: 'completed', step: 'accepted' }),
      inner('Форма', { step: 'next' }),
      inner('Чек', { step: 'submitted' }),
      inner('Чат', { state: 'stopped' }),
    ]);
    tasks(task('Вход'));

    expect((await data()).deeds).toMatchObject([
      { group: 'goals', line: '3. 🎯 Чек — ждёт приёмки' },
      { group: 'goals', line: '2. 🎯 Форма — впереди' },
      { group: 'tasks', line: '1. Вход — никто не взял' },
      { group: 'closedGoals', line: '4. 🎯 Чат — остановлена' },
      { group: 'closedGoals', line: '1. 🎯 Корзина — принята' },
    ]);
  });

  it('самому принимающему — «ждёт твоей приёмки», и на её карточке', async () => {
    inside([inner('Чек', { step: 'submitted' })]);
    const [deed] = (await data(at(), MANAGER)).deeds ?? [];
    expect(deed).toMatchObject({ words: 'ждёт твоей приёмки' });

    const own = at({ goalId: OUTER.projectId });
    expect(await data(own, MANAGER)).toMatchObject({ goal: { yours: true } });
    expect((await data(own)).goal).not.toHaveProperty('yours');
  });

  it('открывается карточка вложенной, вверх — обратно на внешнюю', async () => {
    const check = inner('Чек');
    inside([check]);

    const down = { goalId: OUTER.projectId, projectId: check.projectId };
    expect(await act('open', { id: check.projectId })).toMatchObject({
      address: { screen: 'u7DevUi/projects/goalCard', params: down },
    });
    expect(
      await act('open', { id: check.projectId }, at({ order: 'due' })),
    ).toMatchObject({ address: { params: { ...down, order: 'due' } } });
    const deep = at(down);
    expect(await data(deep)).toMatchObject({
      path: [
        { kind: 'project', name: 'Сайт пекарни' },
        { kind: 'goal', name: 'Форма' },
      ],
    });
    expect(await names(deep)).not.toContain('toProject');
    expect(await act('toGoal', {}, deep)).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalCard',
        params: { goalId: PROJECT_ID, projectId: OUTER.projectId },
      },
    });
  });

  it('цель прямо в проекте — вверх к проекту', async () => {
    expect(await names()).not.toContain('toGoal');
    expect(await act('toProject')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectCard',
        params: { projectId: PROJECT_ID },
      },
    });
    expect(await act('all')).toMatchObject({
      address: { screen: 'u7DevUi/projects/projectList' },
    });
  });

  describe('цель из «Текущих» — наверху она, а не проект', () => {
    const current = () =>
      kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, current: true }));
    const card = {
      address: {
        screen: 'u7DevUi/projects/projectCard',
        params: { projectId: PROJECT_ID, order: 'due' },
      },
    };
    const from = { projectsOrder: 'due' } as const;

    it('вложенная прямо в неё — «К цели», открывает карточка проекта', async () => {
      current();
      expect((await data()).path).toEqual([
        { kind: 'goal', name: 'Сайт пекарни' },
      ]);
      expect(await names()).not.toContain('toProject');
      expect(await act('toGoal', {}, at(from))).toMatchObject(card);
    });

    it('глубже — путь тоже с цели, а вверх к прямой', async () => {
      current();
      const check = inner('Чек');
      inside([check]);
      const deep = at({
        goalId: OUTER.projectId,
        projectId: check.projectId,
      });
      expect((await data(deep)).path).toEqual([
        { kind: 'goal', name: 'Сайт пекарни' },
        { kind: 'goal', name: 'Форма' },
      ]);
      expect(await act('toGoal', {}, deep)).toMatchObject({
        address: {
          screen: 'u7DevUi/projects/goalCard',
          params: { goalId: PROJECT_ID, projectId: OUTER.projectId },
        },
      });
    });

    it('верхнюю не прочитать — считаем проектом, цель на месте', async () => {
      kit.ucs.answer(GetProjectUcDef, SILENT);
      expect((await data()).path).toEqual([
        { kind: 'project', name: 'Сайт пекарни' },
      ]);
      expect(await names()).toContain('toProject');
    });

    it('«Все цели» в ней — вверх к ней же', async () => {
      current();
      const list = GoalListScreenDef.at({ goalId: PROJECT_ID, ...from });
      const screen = await kit.runtime.open(list, RuntimeKit.options({}));
      const actions = screen.view().actions.map(({ name }) => name);
      expect(actions).toContain('toGoal');
      expect(actions).not.toContain('toProject');
      expect(
        await screen.act({
          action: 'toGoal',
          input: {},
          revision: screen.view().revision,
          confirmed: true,
          trace: Trace.fromRequest({ requestId: 'r-1' }),
        }),
      ).toMatchObject(card);
    });
  });

  it('счёта целей нет — внутрь не ходим', async () => {
    await open();
    expect(
      kit.ucs.names().filter((name) => name === 'listNestedGoals'),
    ).toHaveLength(1);
  });
});

describe('страницы', () => {
  const nine = () =>
    tasks(
      ...Array.from({ length: 9 }, (_, index) => task(`Дело ${index + 1}`)),
    );

  it('девять дел — восемь и ещё одно, нумерация сквозная', async () => {
    nine();
    const first = await data();
    expect(first.deeds).toHaveLength(8);
    expect(first).toMatchObject({ more: true });
    expect(await names()).toContain('more');
    expect(await names()).not.toContain('first');
    expect(await act('more')).toMatchObject({
      address: { params: { projectId: GOAL.projectId, page: 2 } },
    });

    const second = at({ page: 2 });
    const rest = await data(second);
    expect(rest.deeds).toMatchObject([{ number: 9, name: 'Дело 9' }]);
    expect(rest).not.toHaveProperty('more');
    expect(await act('first', {}, second)).toMatchObject({
      address: { params: { projectId: GOAL.projectId, page: 1 } },
    });
  });

  it('восемь дел — страница одна', async () => {
    tasks(...Array.from({ length: 8 }, (_, index) => task(`Дело ${index}`)));
    const seen = await data();
    expect(seen.deeds).toHaveLength(8);
    expect(seen).not.toHaveProperty('more');
    expect(seen).not.toHaveProperty('page');
  });

  it('страницы из адреса уже нет — последняя', async () => {
    nine();
    expect(await data(at({ page: 7 }))).toMatchObject({
      page: 2,
      deeds: [{ number: 9 }],
    });
    tasks(task('Вход'));
    expect(await data(at({ page: 7 }))).toMatchObject({
      deeds: [{ name: 'Вход' }],
    });
  });

  it('с другой страницы — на карточку другой цели без номера страницы', async () => {
    nine();
    expect(await act('list', {}, at({ page: 2, order: 'due' }))).toMatchObject({
      address: { params: { goalId: PROJECT_ID, order: 'due' } },
    });
  });
});

describe('прочиталось не всё', () => {
  it('задачи молчат — цель и вложенные на месте', async () => {
    inside([inner('Чек')]);
    kit.ucs.answer(ListTasksUcDef, SILENT);
    const seen = await data();
    expect(seen).toMatchObject({
      goal: { name: 'Форма' },
      deeds: [{ name: 'Чек' }],
      unread: ['tasks'],
    });
    expect(seen).not.toHaveProperty('tasks');
  });

  it('вложенные молчат — цель и задачи на месте', async () => {
    inside(SILENT);
    tasks(task('Вход'));
    expect(await data()).toMatchObject({
      goal: { name: 'Форма' },
      deeds: [{ name: 'Вход' }],
      tasks: { done: 0, total: 1 },
      unread: ['goals'],
    });
  });
});
