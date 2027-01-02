import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import {
  GOAL,
  MANAGER,
  NOW,
  PROJECT_ID,
  submittedGoal,
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from './goal.types';
import type { ListedTask } from './task.types';
import { waitingCount, waitingDeeds } from './waiting-deeds';

// Кого ждут дела: группы, порядок внутри них и где дело стоит.

const MARAT = { personId: testUuid('marat'), name: 'Марат' };
const SAULE = { personId: testUuid('saule'), name: 'Сауле' };
const OLGA = { personId: testUuid('olga'), name: 'Ольга' };
const READER = { personId: MANAGER, name: 'Нурлан' };
const PLACED = { projectId: PROJECT_ID, name: 'Сайт пекарни' };

const goal = (
  name: string,
  at: number,
  acceptors: NestedGoal['acceptors'] = [MARAT],
  more: Partial<NestedGoal> = {},
) => submittedGoal(name, at, { acceptors, ...more });
const task = (text: string, more: Partial<ListedTask> = {}): ListedTask => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  people: [],
  ...more,
});
const offeredTo = (person: typeof MARAT, declinedAt?: number) => ({
  people: [
    {
      person,
      left: false,
      ...(declinedAt === undefined ? {} : { declinedAt }),
    },
  ],
});
const app = (name: string) => ({
  app: { name, kind: 'accept', key: 'k-1', refs: {}, since: NOW },
});
const seen = (
  found: Partial<Parameters<typeof waitingDeeds>[0]>,
  reader: string | undefined = MANAGER,
) =>
  waitingDeeds({ goals: [], tasks: [], nested: [], ...found }, reader).map(
    ({ group, name, words }) => [group, name, words],
  );
const places = (found: Parameters<typeof waitingDeeds>[0]) =>
  waitingDeeds(found, MANAGER).map(({ place }) => place);

describe('группы', () => {
  it('ждёт тебя, никто не взял, ждёт приёмки — в этом порядке', () => {
    expect(
      seen({
        goals: [goal('Другому', 1), goal('Тебе', 5, [MARAT, READER])],
        tasks: [
          task('Ничья', { since: 2 }),
          task('Предложена другому', { since: 3, ...offeredTo(SAULE) }),
          task('Предложена тебе', { since: 4, ...offeredTo(READER) }),
        ],
      }),
    ).toEqual([
      ['yours', 'Предложена тебе', 'предложена тебе'],
      ['yours', 'Тебе', 'ждёт твоей приёмки'],
      ['nobody', 'Ничья', undefined],
      ['nobody', 'Предложена другому', undefined],
      ['acceptance', 'Другому', 'примет Марат'],
    ]);
  });

  it('читатель отказался или исполнитель ушёл — никто не взял', () => {
    expect(
      seen({
        tasks: [
          task('Отказался', { since: 1, ...offeredTo(READER, NOW) }),
          task('Ушёл', {
            since: 2,
            state: 'active',
            vacant: true,
            assignee: { person: SAULE, how: 'taken', at: NOW, left: true },
          }),
          task('Ушёл, а предлагали и тебе', {
            since: 3,
            state: 'active',
            vacant: true,
            assignee: { person: SAULE, how: 'taken', at: NOW, left: true },
            ...offeredTo(READER),
          }),
        ],
      }).map(([group, name]) => [group, name]),
    ).toEqual([
      ['nobody', 'Отказался'],
      ['nobody', 'Ушёл'],
      ['nobody', 'Ушёл, а предлагали и тебе'],
    ]);
  });

  it('чей ход известен или дело закрыто — не ждёт', () => {
    expect(
      seen({
        goals: [
          goal('Вернули', 1, [READER], { step: 'started' }),
          goal('Остановили', 1, [READER], { state: 'stopped' }),
        ],
        tasks: [
          task('Агенту', { agent: true }),
          task('Чужому приложению', { ...app('school'), ...offeredTo(READER) }),
          task('Нашему приложению', { ...app('u7-dev'), ...offeredTo(READER) }),
          task('Делают', {
            state: 'active',
            assignee: { person: SAULE, how: 'taken', at: NOW, left: false },
          }),
          task('Закрыли', {
            state: 'done',
            closed: { at: NOW, by: SAULE },
          }),
        ],
      }),
    ).toEqual([]);
  });

  it('внутри группы первым — кто ждёт дольше: цель — со сдачи', () => {
    expect(
      seen({
        goals: [
          goal('Сдали позже', 30, [READER], { since: 1 }),
          goal('Сдали раньше', 10, [READER], { since: 2 }),
        ],
        tasks: [task('Между ними', { since: 20, ...offeredTo(READER) })],
      }).map(([, name]) => name),
    ).toEqual(['Сдали раньше', 'Между ними', 'Сдали позже']);
  });
});

describe('кто примет', () => {
  const words = (
    acceptors: NestedGoal['acceptors'],
    reader: string | undefined = MANAGER,
  ) =>
    seen({ goals: [goal('Форма', 1, acceptors)] }, reader).map(
      ([, , one]) => one,
    );

  it('несколько — через «или»; безымянных не называем', () => {
    expect(words([MARAT, SAULE])).toEqual(['примет Марат или Сауле']);
    expect(words([OLGA, SAULE, MARAT])).toEqual([
      'примет Ольга, Сауле или Марат',
    ]);
    expect(words([{ personId: testUuid('nameless') }, MARAT])).toEqual([
      'примет Марат',
    ]);
  });

  it('ни одного имени — без имени', () => {
    expect(words([])).toEqual([undefined]);
    expect(words([{ personId: testUuid('nameless') }])).toEqual([undefined]);
  });

  it('гостю ничего не ждёт: ни приёмка, ни предложенная задача', () => {
    const groups = waitingDeeds(
      {
        goals: [goal('Форма', 1, [READER])],
        tasks: [task('Предложена', offeredTo(READER))],
        nested: [],
      },
      undefined,
    ).map(({ group }) => group);
    expect(groups).toEqual(['nobody', 'acceptance']);
  });
});

describe('где стоит', () => {
  const ORDER = { projectId: testUuid('order'), name: 'Заказ' };
  const deep: NestedGoal = { ...GOAL, within: [PLACED, ORDER] };
  const inside = (projectId: string, name: string) =>
    task('Проверить', { goal: { projectId, name } });

  it('цель — внутри своих ступеней, задача — ещё и внутри своей цели', () => {
    expect(
      places({
        goals: [goal('Чек', 1, [MARAT], { within: [PLACED, ORDER] })],
        tasks: [inside(deep.projectId, deep.name)],
        nested: [deep],
      }),
    ).toEqual([
      ['Сайт пекарни', 'Заказ', 'Форма'],
      ['Сайт пекарни', 'Заказ'],
    ]);
  });

  it('прямо в проекте — он один; без цели — «Текущие»', () => {
    expect(
      places({
        goals: [],
        tasks: [
          { ...inside(PROJECT_ID, PLACED.name), since: 1 },
          task('Вне проектов', { goal: undefined, since: 2 }),
        ],
        nested: [deep],
      }),
    ).toEqual([['Сайт пекарни'], ['Текущие']]);
  });

  it('ступени не прочитались — дело видно без места, остальным место известно', () => {
    expect(
      places({
        goals: [goal('Чек', 9)],
        tasks: [
          { ...inside(GOAL.projectId, GOAL.name), since: 1 },
          task('Вне проектов', { goal: undefined, since: 2 }),
        ],
        nested: undefined,
      }),
    ).toEqual([undefined, ['Текущие'], ['Сайт пекарни']]);
  });
});

it('строка ведёт к делу: у цели названо, внутри чего она', () => {
  expect(
    waitingDeeds(
      {
        goals: [goal('Чек', 1)],
        tasks: [task('Проверить')],
        nested: [],
      },
      MANAGER,
    ).map(({ id, goalId }) => ({ id, goalId })),
  ).toEqual([
    { id: testUuid('Проверить'), goalId: undefined },
    { id: testUuid('Чек'), goalId: PROJECT_ID },
  ]);
});

it('число на «Делах» — столько же, сколько строк здесь', () => {
  const found = {
    goals: [
      goal('Чек', 1),
      goal('Остановлена', 1, [READER], { state: 'stopped' }),
    ],
    tasks: [
      task('Проверить'),
      task('Агенту', { agent: true }),
      task('Закрыта', { state: 'done', closed: { at: NOW } }),
    ],
  };
  expect(waitingCount(found)).toBe(2);
  expect(waitingDeeds({ ...found, nested: [] }, MANAGER)).toHaveLength(2);
});
