import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { GOAL, NOW, PROJECT_ID, TASK } from '../projects-kit.fixture';
import { Calendar } from './calendar';
import { closedInside } from './closed-deeds';
import type { NestedGoal } from './goal.types';
import type { Task } from './task.types';

// Закрытое внутри проекта или цели: что попадает, порядок и слова.

const DAY = 24 * 60 * 60_000;
const PERSON = { personId: testUuid('nurlan') };
/** Закрыто столько дней назад. */
const ago = (days: number) => NOW - days * DAY;

/** Цель внутри `of`; без него — прямо в проекте. */
const goal = (
  name: string,
  of?: string,
  more: Partial<NestedGoal> = {},
): NestedGoal => ({
  ...GOAL,
  projectId: testUuid(name),
  ...(of === undefined ? {} : { goalId: testUuid(of) }),
  name,
  ...more,
});
const accepted = (days: number): Partial<NestedGoal> => ({
  state: 'completed',
  step: 'accepted',
  closed: { by: PERSON, at: ago(days) },
});
/** Задача цели `of`; без неё — прямо в проекте. */
const task = (text: string, of?: string, more: Partial<Task> = {}): Task => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  ...(of === undefined ? {} : { goal: { projectId: testUuid(of), name: of } }),
  ...more,
});
const ended = (state: string, days: number): Partial<Task> => ({
  state,
  closed: { by: PERSON, at: ago(days) },
});

const calendar = new Calendar({ locale: 'ru', timeZone: 'Asia/Oral' }, NOW);
type Found = Parameters<typeof closedInside>[0];
const inside = (
  { goals = [], tasks = [] }: Partial<Found>,
  id: string = PROJECT_ID,
) =>
  closedInside({ goals, tasks }, id, calendar).map(({ name, words, place }) =>
    [name, words, ...(place === undefined ? [] : [`(${place})`])].join(' '),
  );

describe('закрытое внутри', () => {
  const goals = [
    goal('Форма', undefined, accepted(3)),
    goal('Оплата'),
    goal('Чек', 'Оплата', accepted(1)),
    goal('Копия', 'Чек', {
      ...accepted(2),
      state: 'stopped',
      step: 'started',
    }),
    goal('Чужая', 'Другой проект', accepted(0)),
  ];
  const tasks = [
    task('Купить домен', undefined, ended('done', 4)),
    task('Послать письмо', 'Копия', ended('cancelled', 0)),
    task('Поля', 'Форма', ended('declined', 5)),
    task('Идёт', 'Форма'),
    task('Из чужого', 'Другой проект', ended('done', 0)),
    task('Из «Текущих»', undefined, { goal: undefined, ...ended('done', 0) }),
  ];

  it('любой глубины, последнее — первым; у того, что глубже, — в какой цели', () => {
    expect(inside({ goals, tasks })).toEqual([
      'Послать письмо отменена 24 декабря (Копия)',
      'Чек принята 23 декабря (Оплата)',
      'Копия остановлена 22 декабря (Чек)',
      'Форма принята 21 декабря',
      'Купить домен сделана 20 декабря',
      'Поля отказались 19 декабря (Форма)',
    ]);
  });

  it('у цели — только под ней; своё прямое без места', () => {
    expect(inside({ goals, tasks }, testUuid('Чек'))).toEqual([
      'Послать письмо отменена 24 декабря (Копия)',
      'Копия остановлена 22 декабря',
    ]);
    expect(inside({ goals, tasks }, testUuid('Копия'))).toEqual([
      'Послать письмо отменена 24 декабря',
    ]);
  });

  it('задача, ставшая целью, не строка: цель уже есть сама', () => {
    expect(
      inside({
        tasks: [
          task('Стала целью', undefined, ended('became', 0)),
          task('Незнакомый исход', undefined, ended('expired', 1)),
        ],
      }),
    ).toEqual(['Незнакомый исход закрыта 23 декабря']);
  });

  it('целью или задачей строку откроет своя карточка', () => {
    const found = {
      goals: [goal('Чек', 'Оплата', accepted(1)), goal('Оплата')],
      tasks: [task('Купить домен', undefined, ended('done', 4))],
    };
    expect(closedInside(found, PROJECT_ID, calendar)).toMatchObject([
      { kind: 'goal', id: testUuid('Чек'), goalId: testUuid('Оплата') },
      { kind: 'task', id: testUuid('Купить домен') },
    ]);
  });

  it('цели молчат — задачи прямо здесь видны; молчат задачи — видны цели', () => {
    const silent = (found: Found) =>
      closedInside(found, PROJECT_ID, calendar).map(({ name }) => name);
    expect(silent({ goals: undefined, tasks })).toEqual(['Купить домен']);
    expect(silent({ goals, tasks: undefined })).toEqual([
      'Чек',
      'Копия',
      'Форма',
    ]);
  });
});
