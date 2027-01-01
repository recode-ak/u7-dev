import { describe, expect, it } from 'bun:test';
import {
  COMPANY,
  companyDeeds,
  dayAt,
  earlier,
  goalOf,
  goalRow,
  OWN,
  type ProjectRow,
  polisWith,
  type Said,
  stateOf,
  summaryOf,
} from './company-day.fixture';
import { reportOf, rowsOf, shownReport } from './week.fixture';

// Кроме состояния о месте сказать нечего, а записи есть: строка их называет.

/** Цель прямо в компании, без вложенных и без подробностей. */
const row = (over: Partial<ProjectRow> = {}): ProjectRow => ({
  polis: COMPANY,
  goal: goalOf('Карта'),
  goalsTotal: 0,
  state: stateOf('started'),
  count: 5,
  ...over,
});
const inCompany = {
  день: async (one: ProjectRow) =>
    (await companyDeeds({ projects: [one] })).projects?.[0],
  неделя: async (one: ProjectRow) =>
    (await shownReport([rowsOf([{ ...one, made: 'deeds' }])])).deeds
      ?.projects?.[0],
};
const { polisId } = OWN;
/** Та же цель, но внутри проекта со своей компанией. */
const inProject = {
  день: async (one: ProjectRow) => {
    const { kit } = polisWith(summaryOf({ polis: OWN, deeds: goalsOf(one) }));
    const { summary } = (await dayAt(kit, { polisId })).data;
    if (summary?.kind !== 'deeds') throw new Error('не дела');
    return summary.deeds.groups?.[0]?.goals[0];
  },
  неделя: async (one: ProjectRow) =>
    (await shownReport([reportOf({ deeds: goalsOf(one) })], { polisId })).deeds
      ?.groups?.[0]?.goals[0],
};
const goalsOf = ({
  state,
  count = 0,
  due,
  tasks,
  brief,
}: ProjectRow): Said => ({
  goals: [
    goalRow('Карта', 'started', {
      ...(state && { state }),
      count,
      due,
      tasks,
      brief,
    }),
  ],
});
const SPANS = ['день', 'неделя'] as const;

describe('записи в строке цели у компании', () => {
  describe.each(SPANS)('%s', (span) => {
    it.each([
      ['в работе', {}, 5],
      ['одна запись', { count: 1 }, 1],
      ['ждёт приёмки', { state: stateOf('submitted') }, 5],
      ['закрыта раньше', { state: earlier('accepted') }, 5],
      ['состояние незнакомое', { state: stateOf('paused') }, 5],
      // У закрытой их не показываем, а закрытые задачи — не записи.
      [
        'закрыта, задачи и срок не видны — без закрытых задач',
        {
          state: stateOf('accepted'),
          due: '2026-12-31',
          tasks: { doneTotal: 3, total: 3, done: 2 },
        },
        3,
      ],
      ['счёт задач пуст', { tasks: { doneTotal: 0, total: 0, done: 0 } }, 5],
    ] as const)(
      'сказать больше нечего, %s — записи',
      async (_name, over, noted) => {
        expect(await inCompany[span](row(over))).toMatchObject({ noted });
      },
    );

    it.each([
      ['записей нет', { count: 0 }],
      ['есть задачи', { tasks: { doneTotal: 1, total: 4, done: 0 } }],
      ['есть срок', { due: '2026-12-31' }],
      ['рассказало приложение', { brief: 'Карта готова.' }],
      [
        'закрыта, а записи — одни закрытые задачи',
        {
          state: stateOf('accepted'),
          tasks: { doneTotal: 9, total: 9, done: 5 },
        },
      ],
    ] as const)('%s — строка прежняя', async (_name, over) => {
      const shown = await inCompany[span](row(over));
      expect(shown).toMatchObject({ name: 'Карта' });
      expect(shown).not.toHaveProperty('noted');
    });
  });
});

// Есть ли у неё вложенные, polis в этой строке не говорит, а закрытые задачи
// вложенных считает записями: число вышло бы неверным.
it.each(SPANS)('цель внутри проекта, %s — числа записей нет', async (span) => {
  expect(await inProject[span](row())).toEqual({ name: 'Карта' });
});

describe.each(SPANS)('строка компании, %s', (span) => {
  it.each([
    ['есть помехи', { blockersTotal: 1 }],
    ['есть вложенные', { goalsTotal: 2 }],
    ['сколько записей, polis не сказал', { count: undefined }],
    ['это проект, а не цель', { polis: OWN, goal: undefined, goalsTotal: 2 }],
  ] as const)('%s — о записях ни слова', async (_name, over) => {
    const shown = await inCompany[span](row(over));
    expect(shown).toBeDefined();
    expect(shown).not.toHaveProperty('noted');
  });
});
