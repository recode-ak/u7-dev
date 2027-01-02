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
  nestedGoals,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from './goal.types';
import type { Task } from './task.types';

// Что внутри цели: дерево её открытых целей и задач, дороги вниз и вверх.

type Kit = ReturnType<typeof projectsKit>['kit'];

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);
const OUTER = GOAL;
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
  goal: { projectId: OUTER.projectId, name: OUTER.name },
  text,
  ...more,
});
/** Задача цели с этим именем. */
const under = (of: string, text: string, more: Partial<Task> = {}) =>
  task(text, { goal: { projectId: testUuid(of), name: of }, ...more });

let kit: Kit;
/** Цель проекта и то, что под ней на любой глубине. */
const inside = (goals: readonly NestedGoal[]) =>
  kit.ucs.answer(ListNestedGoalsUcDef, nestedGoals([OUTER, ...goals]));
/** Сама цель открывается, а все цели компании — нет. */
const insideSilent = () =>
  kit.ucs.answer(ListNestedGoalsUcDef, (call) =>
    v.is(v.object({ goalId: v.string() }), call.input)
      ? nestedGoals([OUTER])(call)
      : SILENT,
  );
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

const lines = async (address = at(), reader?: string) =>
  (await data(address, reader)).deeds?.map(({ line }) => line);
const ACCEPTED = { state: 'completed', step: 'accepted' } as const;

describe('дерево под целью', () => {
  it('три ступени: цели раньше задач, чьи задачи — видно; сама цель не строка', async () => {
    inside([
      inner('Чек'),
      inner('Копия', { goalId: testUuid('Чек') }),
      inner('Касса', { step: 'submitted' }),
    ]);
    tasks(
      task('Проверить вход'),
      under('Копия', 'Послать письмо', { agent: true }),
      under('Другая цель', 'Чужая'),
    );
    expect(await lines()).toEqual([
      '1. 🎯 Касса — ждёт приёмки',
      '2. 🎯 Чек — в работе',
      '2.1 🎯 Копия — в работе',
      '2.1.1 📌 Послать письмо — ведёт агент',
      '3. 📌 Проверить вход — никто не взял',
    ]);
  });

  it('закрытой цели с открытым внутри — строка; закрытой пустой нет', async () => {
    inside([
      inner('Чек', ACCEPTED),
      inner('Пустая', ACCEPTED),
      inner('Копия', { goalId: testUuid('Чек') }),
    ]);
    expect(await lines()).toEqual([
      '1. 🎯 Чек — принята',
      '1.1 🎯 Копия — в работе',
    ]);
  });

  it('задача любой ступени открывает свою карточку', async () => {
    inside([inner('Чек')]);
    tasks(under('Чек', 'Послать письмо'));
    const id = testUuid('Послать письмо');
    expect(
      await act('open', { id }, at({ projectsOrder: 'due' })),
    ).toHaveProperty('address', {
      screen: 'u7DevUi/projects/taskCard',
      params: { taskId: id, projectsOrder: 'due' },
    });
  });

  it('сама цель — чтением её внешней, дерево — двумя по полису', async () => {
    await open();
    const asked = (name: string) =>
      kit.ucs.calls.filter(({ uc }) => uc === name).map(({ input }) => input);
    expect(asked('listNestedGoals')).toEqual([
      { goalId: PROJECT_ID },
      { polisId: POLIS_ID },
    ]);
    expect(asked('listTasks')).toEqual([{ polisId: POLIS_ID }]);
  });

  it('длинный текст — в кнопке короче, слово целиком', async () => {
    tasks(task('Проверить '.repeat(20).trim()));
    const [deed] = (await data()).deeds ?? [];
    expect(deed?.name).toBe('Проверить '.repeat(20).trim());
    expect(deed?.line).toEndWith('… — никто не взял');
    expect(deed?.line.length).toBeLessThanOrEqual(64);
  });

  it.each([20, 50, 128])(
    'имя в %i знаков — в подписи видны и задача, и слово; в тексте имя целиком',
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
      expect(deed?.line).toStartWith('1. 📌 Проверить вход');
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

  it('открытого внутри нет — строк нет, и это прочитано', async () => {
    const seen = await data();
    expect(seen.deeds).toEqual([]);
    expect(seen).not.toHaveProperty('unread');
  });
});

describe('цели внутри', () => {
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
});

describe('страницы', () => {
  const sixteen = () =>
    tasks(
      ...Array.from({ length: 16 }, (_, index) => task(`Дело ${index + 1}`)),
    );

  it('шестнадцать дел — пятнадцать и одно, нумерация сквозная', async () => {
    sixteen();
    const first = await data();
    expect(first.deeds).toHaveLength(15);
    expect(first).toMatchObject({ more: true });
    expect(await names()).toContain('more');
    expect(await names()).not.toContain('first');
    expect(await act('more')).toMatchObject({
      address: { params: { projectId: GOAL.projectId, page: 2 } },
    });

    const second = at({ page: 2 });
    const rest = await data(second);
    expect(rest.deeds).toMatchObject([{ number: '16', name: 'Дело 16' }]);
    expect(rest).not.toHaveProperty('more');
    expect(await act('first', {}, second)).toMatchObject({
      address: { params: { projectId: GOAL.projectId, page: 1 } },
    });
  });

  it('страницы из адреса уже нет — последняя', async () => {
    sixteen();
    expect(await data(at({ page: 7 }))).toMatchObject({
      page: 2,
      deeds: [{ name: 'Дело 16' }],
    });
    tasks(task('Вход'));
    expect(await data(at({ page: 7 }))).toMatchObject({
      deeds: [{ name: 'Вход' }],
    });
  });

  it('с другой страницы — в цель внутри без номера страницы', async () => {
    const all = Array.from({ length: 16 }, (_, i) => inner(`Цель ${i + 1}`));
    inside(all);
    const id = testUuid('Цель 16');
    expect(
      await act('open', { id }, at({ page: 2, order: 'due' })),
    ).toHaveProperty('address.params', {
      goalId: OUTER.projectId,
      projectId: id,
      order: 'due',
    });
  });
});

describe('«Закрытые»', () => {
  const closed = { by: { personId: MANAGER }, at: TASK.since };

  it('сколько закрыто под целью; экран — о ней, в порядке «Дел»', async () => {
    inside([
      inner('Чек', { ...ACCEPTED, closed }),
      inner('Копия', { goalId: testUuid('Чек'), state: 'stopped', closed }),
      { ...OUTER, projectId: testUuid('Рядом'), ...ACCEPTED, closed },
    ]);
    tasks(
      under('Копия', 'Послать письмо', { state: 'done', closed }),
      task('Стала целью', { state: 'became', closed }),
    );
    expect(await data()).toMatchObject({ hasClosed: true, closedCount: 3 });
    expect(await names()).toContain('closed');
    const from = at({ projectsOrder: 'due', projectsClosed: true, page: 1 });
    expect(await act('closed', {}, from)).toHaveProperty('address', {
      screen: 'u7DevUi/projects/closedDeeds',
      params: {
        projectsOrder: 'due',
        projectsClosed: true,
        goalId: PROJECT_ID,
        projectId: OUTER.projectId,
      },
    });
  });

  it('закрытого нет — кнопки нет', async () => {
    inside([inner('Чек')]);
    expect(await names()).not.toContain('closed');
    expect(await data()).not.toHaveProperty('closedCount');
  });

  it('задачи молчат — числа на кнопке нет', async () => {
    inside([inner('Чек', { ...ACCEPTED, closed })]);
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await data()).toMatchObject({ hasClosed: true });
    expect(await data()).not.toHaveProperty('closedCount');
  });
});

describe('прочиталось не всё', () => {
  it('задачи молчат — цель и вложенные на месте', async () => {
    inside([inner('Чек')]);
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await data()).toMatchObject({
      goal: { name: 'Форма' },
      deeds: [{ name: 'Чек' }],
      unread: ['tasks'],
    });
  });

  it('все цели молчат — сама цель и её задачи на месте', async () => {
    insideSilent();
    tasks(task('Вход'));
    expect(await data()).toMatchObject({
      goal: { name: 'Форма' },
      deeds: [{ name: 'Вход' }],
      unread: ['goals'],
    });
  });

  it('молчат оба — цель на месте', async () => {
    insideSilent();
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await data()).toMatchObject({
      goal: { name: 'Форма' },
      deeds: [],
      unread: ['goals', 'tasks'],
    });
  });
});
