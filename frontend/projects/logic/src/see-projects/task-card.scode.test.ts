import { beforeEach, describe, expect, it } from 'bun:test';
import { ListPolisesUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetProjectUcDef,
  GetTaskUcDef,
  TaskErrors,
} from '@u7-dev/domain/projects/contract';
import { TaskCardScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import {
  GOAL,
  MANAGER,
  POLIS,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  TASK,
} from '../projects-kit.fixture';
import type { Task } from '../shared/task.types';

type Kit = ReturnType<typeof projectsKit>['kit'];
type Logger = ReturnType<typeof projectsKit>['logger'];

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);
const STRANGER = testUuid('stranger');
const AUTHOR = testUuid('daniyar');
const { within, goalId, projectId, name } = GOAL;
const PROJECT_STEP = { kind: 'project', name: 'Сайт пекарни' } as const;
const ADDRESS = TaskCardScreenDef.at({ taskId: TASK.taskId });

let kit: Kit;
let logger: Logger;
const task = (more: Partial<Task>) =>
  kit.ucs.answer(GetTaskUcDef, ok({ ...TASK, ...more }));
/** Задача стоит в цели `GOAL`, а та — внутри `steps`. */
const inGoal = (steps = within) => {
  task({ goal: { projectId, name } });
  const above = steps.at(-1)?.projectId ?? goalId;
  kit.ucs.answer(
    GetProjectUcDef,
    ok({
      ...PROJECT,
      projectId,
      name,
      nested: { ...GOAL, goalId: above, within: steps },
    }),
  );
};
const open = (reader = STRANGER, address = ADDRESS) =>
  kit.runtime.open(
    address,
    RuntimeKit.options({ subject: { uuid: reader, hasRole: () => false } }),
  );
const data = async (reader?: string) =>
  v.parse(TaskCardScreenDef.data, (await open(reader)).view().data);
const names = async (reader?: string) =>
  (await open(reader)).view().actions.map(({ name: action }) => action);
const act = async (action: string, reader?: string, address = ADDRESS) => {
  const screen = await open(reader, address);
  return screen.act({
    action,
    input: {},
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
};

beforeEach(() => {
  ({ kit, logger } = projectsKit());
});

describe('где стоит задача', () => {
  it('в цели проекта — две ступени, вверх к цели', async () => {
    inGoal();
    expect(await data()).toEqual({
      actions: 'none',
      task: {
        text: 'Проверить заказ с телефона',
        words: 'никто не взял',
        author: 'Данияр',
        since: '24 декабря',
      },
      path: [PROJECT_STEP, { kind: 'goal', name: 'Форма' }],
      above: { goalId: PROJECT_ID, projectId },
    });
    expect(await names()).toEqual(['toGoal', 'all']);
    expect(await act('toGoal')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/goalCard',
        params: { goalId: PROJECT_ID, projectId },
      },
    });
  });

  it('в цели внутри цели — три ступени, вверх к прямой', async () => {
    const outer = testUuid('outer');
    inGoal([...within, { projectId: outer, name: 'Заказ' }]);
    expect((await data()).path).toEqual([
      PROJECT_STEP,
      { kind: 'goal', name: 'Заказ' },
      { kind: 'goal', name: 'Форма' },
    ]);
    expect(await act('toGoal')).toMatchObject({
      address: { params: { goalId: outer, projectId } },
    });
  });

  it('прямо в проекте — вверх к проекту', async () => {
    expect(await data()).toMatchObject({ path: [PROJECT_STEP] });
    expect(await names()).toEqual(['toProject', 'all']);
    expect(await act('toProject')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectCard',
        params: { projectId: PROJECT_ID },
      },
    });
  });

  it('в цели из «Текущих» — она цель, а открывает её карточка проекта', async () => {
    task({ goal: { projectId, name } });
    kit.ucs.answer(
      GetProjectUcDef,
      ok({ ...PROJECT, projectId, name, current: true }),
    );
    expect(await data()).toMatchObject({
      path: [{ kind: 'goal', name: 'Форма' }],
    });
    expect(await names()).toEqual(['toGoal', 'all']);
    expect(await act('toGoal')).toMatchObject({
      address: {
        screen: 'u7DevUi/projects/projectCard',
        params: { projectId },
      },
    });
  });

  it('глубже в цели из «Текущих» — верхняя ступень цель, не проект', async () => {
    const window = { projectId: testUuid('window'), name: 'Витрина' };
    inGoal([window]);
    const nested = { ...GOAL, goalId: window.projectId, within: [window] };
    kit.ucs.answer(GetProjectUcDef, ({ input }) =>
      ok(
        v.parse(GetProjectUcDef.input, input).projectId === projectId
          ? { ...PROJECT, projectId, name, nested }
          : { ...PROJECT, ...window, current: true as const },
      ),
    );
    expect(await data()).toMatchObject({
      path: [
        { kind: 'goal', name: 'Витрина' },
        { kind: 'goal', name: 'Форма' },
      ],
      above: { goalId: window.projectId, projectId },
    });
    expect(await names()).toEqual(['toGoal', 'all']);
  });

  it('вне целей — пути нет, вверх к «Текущим», проект не читаем', async () => {
    task({ goal: undefined });
    const seen = await data();
    expect(seen).not.toHaveProperty('path');
    expect(seen).not.toHaveProperty('pathUnread');
    expect(await names()).toEqual(['current', 'all']);
    expect(kit.ucs.names()).not.toContain('getProject');
    const from = TaskCardScreenDef.at({
      taskId: TASK.taskId,
      projectsOrder: 'due',
      projectsClosed: true,
    });
    expect(await act('current', STRANGER, from)).toHaveProperty('address', {
      screen: 'u7DevUi/projects/currentDeeds',
      params: { order: 'due', closed: true },
    });
  });

  it('задачу не прочитать — вверх не зовём: где стоит, неизвестно', async () => {
    kit.ucs.answer(GetTaskUcDef, SILENT);
    expect(await names()).toEqual(['all']);
  });

  it('путь не прочитан — задача видна без него', async () => {
    kit.ucs.answer(GetProjectUcDef, SILENT);
    const seen = await data();
    expect(seen).toMatchObject({
      task: { text: TASK.text },
      pathUnread: true,
    });
    expect(seen).not.toHaveProperty('path');
    expect(await names()).toEqual(['all']);
  });
});

describe('«Действия»', () => {
  const assignee = {
    person: { personId: MANAGER, name: 'Нурлан' },
    how: 'taken',
    at: TASK.since,
    left: false,
  };

  it.each([
    ['предложена читателю', MANAGER, {}],
    ['делает он', MANAGER, { state: 'active', assignee }],
    ['поставил он', AUTHOR, { state: 'active', assignee }],
  ])('%s — видны и открывают экран open-polis', async (_who, reader, more) => {
    task(more);
    expect(await names(reader)).toContain('act');
    expect(await act('act', reader)).toMatchObject({
      address: {
        screen: 'u7DevUi/polisTasks/task',
        params: { taskId: TASK.taskId },
      },
    });
  });

  it('посторонний и отказавшийся — нет', async () => {
    expect(await names(STRANGER)).not.toContain('act');
    const [listed] = TASK.people ?? [];
    if (listed === undefined) throw new Error('в TASK нет людей');
    task({
      people: [
        { ...listed, declinedAt: TASK.since },
        { person: { personId: AUTHOR, name: 'Данияр' }, left: false },
      ],
    });
    expect(await names(MANAGER)).not.toContain('act');
  });

  it('сделана — сделавшему есть что рассказать, остальным делать нечего', async () => {
    task({
      state: 'done',
      assignee,
      closed: { at: TASK.since, by: assignee.person },
    });
    expect(await names(MANAGER)).toContain('act');
    expect(await names(AUTHOR)).not.toContain('act');
    expect(await names(STRANGER)).not.toContain('act');
  });

  it('полис чужого хозяина или без хозяина — нет', async () => {
    const { ownerApp: _, ...nobodys } = POLIS;
    for (const polis of [{ ...POLIS, ownerApp: 'school' }, nobodys]) {
      kit.ucs.answer(ListPolisesUcDef, ok([polis]));
      expect(await data(MANAGER)).toMatchObject({ actions: 'none' });
      expect(await names(MANAGER)).not.toContain('act');
    }
  });

  it('чья задача, не прочитать — кнопки нет, сама задача видна', async () => {
    kit.ucs.answer(ListPolisesUcDef, SILENT);
    expect(await data(MANAGER)).toMatchObject({
      actions: 'unread',
      task: { text: TASK.text },
    });
    expect(await names(MANAGER)).not.toContain('act');
  });
});

describe('порядок «Дел»', () => {
  const view = { projectsOrder: 'due', projectsClosed: true } as const;
  const from = TaskCardScreenDef.at({ taskId: TASK.taskId, ...view });

  it('вверх к цели едет с человеком', async () => {
    inGoal();
    expect(await act('toGoal', STRANGER, from)).toHaveProperty('address', {
      screen: 'u7DevUi/projects/goalCard',
      params: { goalId, projectId, ...view },
    });
  });

  it('в экран open-polis уходит только задача', async () => {
    expect(await act('act', MANAGER, from)).toHaveProperty('address', {
      screen: 'u7DevUi/polisTasks/task',
      params: { taskId: TASK.taskId },
    });
  });
});

describe('сама задача', () => {
  it('предложена читателю — так и сказано', async () => {
    expect((await data(MANAGER)).task?.words).toBe('предложена тебе');
  });

  it('срок — словами; поставил не человек — имени нет', async () => {
    task({ due: '2027-01-15', author: undefined, agent: true });
    const { task: seen } = await data();
    expect(seen).toMatchObject({ due: '15 января 2027', words: 'ведёт агент' });
    expect(seen).not.toHaveProperty('author');
  });

  it('её уже нет — сказано, можно ко всем делам; в журнал не пишем', async () => {
    const { taskId } = TASK;
    kit.ucs.answer(
      GetTaskUcDef,
      err(ErrorDef.serialize(TaskErrors.NOT_FOUND.make({ taskId }))),
    );
    expect(await data()).toEqual({ actions: 'none', gone: true });
    expect(await names()).toEqual(['all']);
    expect(logger.records).toEqual([]);
  });

  it('не прочитать — не говорим, что её нет', async () => {
    kit.ucs.answer(GetTaskUcDef, SILENT);
    expect(await data()).toEqual({ actions: 'none' });
    expect(await names()).toEqual(['all']);
  });
});
