import { describe, expect, it } from 'bun:test';
import { NOW } from '../projects-kit.fixture';
import {
  COMPANY,
  companyDeeds,
  earlier,
  goalOf,
  goalRow,
  OWN,
  type ProjectRow,
  type Said,
  stateOf,
} from './company-day.fixture';

// День компании из дел: что из строки проекта доходит до текста и чего нет.

const projects = async (...rows: readonly ProjectRow[]) =>
  (await companyDeeds({ projects: [...rows] })).projects;
/** Строка о цели, стоящей прямо в компании. */
const direct = (name: string, over: Partial<ProjectRow>): ProjectRow => ({
  polis: COMPANY,
  goal: goalOf(name),
  goalsTotal: 0,
  ...over,
});

describe('день компании: строка проекта', () => {
  it('со своей компанией: цели, счёт вместе с непоместившимися и без «Текущих», помехи', async () => {
    const row: ProjectRow = {
      polis: OWN,
      goalsTotal: 9,
      goals: [
        goalRow('Опора', 'submitted'),
        goalRow('Корзина', 'started', { due: '2026-12-31' }),
        goalRow('Переезд', 'started', { current: true, due: '2026-12-30' }),
        goalRow('Форма', 'started'),
        goalRow('Опрос', 'accepted', { state: earlier('accepted') }),
      ],
      moreGoals: 3,
      steps: { submitted: 1, started: 5, next: 1 },
      outside: { count: 22, tasks: { done: 2, open: 3 } },
      blockersTotal: 7,
    };
    expect(await projects(row)).toEqual([
      {
        name: 'Сайт пекарни',
        groups: [
          { step: 'submitted', goals: [{ name: 'Опора' }], total: 1 },
          {
            step: 'started',
            goals: [{ name: 'Корзина', due: '31 декабря' }, { name: 'Форма' }],
            total: 4,
          },
          { earlier: true, goals: [{ name: 'Опрос' }], total: 1 },
        ],
        moreGoals: 3,
        steps: [
          { step: 'submitted', count: 1 },
          { step: 'started', count: 4 },
          { step: 'next', count: 1 },
        ],
        current: {
          goals: [{ step: 'started', name: 'Переезд', due: '30 декабря' }],
          tasks: { done: 2, left: 3 },
          records: { count: 20, more: 0 },
        },
        blockers: 7,
      },
    ]);
  });

  it('из счёта вычтены только «Текущие» в том же состоянии, и не закрытые раньше', async () => {
    const current = { current: true } as const;
    const row: ProjectRow = {
      polis: OWN,
      goalsTotal: 9,
      goals: [
        goalRow('Опора', 'submitted'),
        goalRow('Корзина', 'accepted'),
        goalRow('Домен', 'submitted', current),
        goalRow('Вывеска', 'accepted', {
          ...current,
          state: earlier('accepted'),
        }),
      ],
      steps: { submitted: 4, accepted: 2 },
    };
    const [project] = (await projects(row)) ?? [];
    expect(project?.groups?.map(({ step, total }) => [step, total])).toEqual([
      ['submitted', 3],
      ['accepted', 2],
    ]);
    expect(project?.steps).toEqual([
      { step: 'submitted', count: 3 },
      { step: 'accepted', count: 2 },
    ]);
  });

  it('в состоянии одни «Текущие» — в счёте его нет', async () => {
    const row: ProjectRow = {
      polis: OWN,
      goalsTotal: 1,
      goals: [goalRow('Домен', 'started', { current: true })],
      steps: { started: 1 },
    };
    expect(await projects(row)).toEqual([
      {
        name: 'Сайт пекарни',
        current: { goals: [{ step: 'started', name: 'Домен' }] },
      },
    ]);
  });

  it('счёта целей нет — в состоянии столько, сколько видно', async () => {
    const goals = [goalRow('Корзина', 'paused'), goalRow('Форма', 'paused')];
    expect(await projects({ polis: OWN, goalsTotal: 2, goals })).toEqual([
      {
        name: 'Сайт пекарни',
        groups: [{ goals: [{ name: 'Корзина' }, { name: 'Форма' }], total: 2 }],
      },
    ]);
  });

  it.each([
    ['целей не заводили', { goalsTotal: 0 }, { nothing: 'goals' }],
    ['не прислали ничего', {}, { nothing: 'data' }],
    [
      'рассказало приложение',
      { brief: 'Сайт стоит.' },
      { brief: 'Сайт стоит.' },
    ],
    ['цели есть, но не двигались', { goalsTotal: 3 }, {}],
  ] as const)('%s', async (_name, row, said) => {
    expect(await projects({ polis: OWN, ...row })).toEqual([
      { name: 'Сайт пекарни', ...said },
    ]);
  });
});

describe('день компании: цель прямо в ней', () => {
  const tasks = { doneTotal: 3, total: 9, done: 2 };

  it('без вложенных — состояние, счёт задач и срок; «целей нет» не говорим', async () => {
    const row = direct('Карта', {
      state: stateOf('started'),
      due: '2026-12-31',
      tasks,
      count: 4,
    });
    expect(await projects(row)).toEqual([
      {
        name: 'Карта',
        state: { step: 'started' },
        tasks: { done: 3, total: 9, today: 2 },
        due: '31 декабря',
      },
    ]);
  });

  it('с вложенными — как проект: «в работе» и срок — не новость', async () => {
    const row = direct('Бот', {
      state: stateOf('started'),
      due: '2026-12-31',
      count: 24,
      goals: [goalRow('Текущие работы', 'started', { due: '2026-12-30' })],
      steps: { started: 1 },
      goalsTotal: 5,
      outside: { count: 20 },
      blockersTotal: 1,
    });
    expect(await projects(row)).toEqual([
      {
        name: 'Бот',
        groups: [
          {
            step: 'started',
            goals: [{ name: 'Текущие работы', due: '30 декабря' }],
            total: 1,
          },
        ],
        steps: [{ step: 'started', count: 1 }],
        blockers: 1,
      },
    ]);
  });

  it('с вложенными, и сама сдана — состояние сказано', async () => {
    const row = direct('Бот', { state: stateOf('submitted'), goalsTotal: 5 });
    expect(await projects(row)).toEqual([
      { name: 'Бот', state: { step: 'submitted' } },
    ]);
  });

  it('закрыта раньше — с пометкой, без срока и задач', async () => {
    const row = direct('Анкеты', {
      state: earlier('done'),
      due: '2026-12-31',
      tasks,
    });
    expect(await projects(row)).toEqual([
      { name: 'Анкеты', state: { step: 'done', earlier: true } },
    ]);
  });

  it('с вложенными, закрыта раньше — о её задачах ни слова', async () => {
    const row = direct('Бот', {
      state: earlier('accepted'),
      goalsTotal: 5,
      tasks,
    });
    expect(await projects(row)).toEqual([
      { name: 'Бот', state: { step: 'accepted', earlier: true } },
    ]);
  });

  it('состояние незнакомое — цель названа без него', async () => {
    const row = direct('Логин', { state: stateOf('paused') });
    expect(await projects(row)).toEqual([{ name: 'Логин' }]);
  });

  it('рассказ приложения — рядом с состоянием', async () => {
    const row = {
      polis: COMPANY,
      goal: goalOf('Школа'),
      state: stateOf('started'),
      brief: 'Прислало приложение.',
    };
    expect(await projects(row)).toEqual([
      {
        name: 'Школа',
        state: { step: 'started' },
        brief: 'Прислало приложение.',
      },
    ]);
  });

  it.each([
    [
      'целей за день не показать — записи, без закрытых задач',
      { outside: { count: 5 } },
      { tasks: { done: 3, total: 9, today: 2 }, records: 3 },
    ],
    [
      'все записи — закрытые задачи',
      { outside: { count: 2 } },
      { tasks: { done: 3, total: 9, today: 2 } },
    ],
  ])('с вложенными, писали на неё саму: %s', async (_name, row, said) => {
    const made = direct('Бот', {
      state: stateOf('started'),
      goalsTotal: 5,
      tasks,
      ...row,
    });
    expect(await projects(made)).toEqual([
      { name: 'Бот', apart: true, ...said },
    ]);
  });

  it('за день из её задач не закрыто ни одной — о них ни слова', async () => {
    const row = direct('Бот', {
      state: stateOf('started'),
      goalsTotal: 5,
      tasks: { ...tasks, done: 0 },
      outside: { count: 1 },
    });
    expect(await projects(row)).toEqual([{ name: 'Бот', records: 1 }]);
  });
});

describe('день компании: «Текущие» и остатки', () => {
  const current = { current: true } as const;

  it('цель оттуда среди проектов не стоит; помехи — числом', async () => {
    const said: Said = {
      projects: [
        direct('Карта', {
          ...current,
          state: stateOf('started'),
          due: '2026-12-31',
          count: 1,
          blockersTotal: 2,
        }),
        direct('Опрос', { ...current, state: earlier('accepted') }),
        { polis: OWN, goalsTotal: 0 },
      ],
      moreProjects: 4,
      steps: { started: 1 },
      outside: { count: 0, tasks: { done: 0, open: 3 } },
    };
    expect(await companyDeeds(said)).toEqual({
      projects: [{ name: 'Сайт пекарни', nothing: 'goals' }],
      moreProjects: 4,
      current: {
        goals: [
          { step: 'started', name: 'Карта', due: '31 декабря', blockers: 2 },
          { earlier: true, name: 'Опрос' },
        ],
        tasks: { done: 0, left: 3 },
      },
    });
  });

  it.each([
    [
      'за день закрыли две — счёт только её самой',
      2,
      { apart: true, tasks: { done: 3, total: 9, today: 2 } },
    ],
    ['за день ни одной — о них ни слова', 0, {}],
  ] as const)('цель оттуда с вложенными: %s', async (_name, done, said) => {
    const row = direct('Договор', {
      ...current,
      state: stateOf('started'),
      goalsTotal: 2,
      tasks: { doneTotal: 3, total: 9, done },
    });
    expect((await companyDeeds({ projects: [row] })).current?.goals).toEqual([
      { step: 'started', name: 'Договор', ...said },
    ]);
  });

  it('проектов нет совсем — одни «Текущие»', async () => {
    expect(await companyDeeds({ outside: { count: 1 } })).toEqual({
      current: { records: { count: 1, more: 0 } },
    });
  });

  it('ни людей, ни текстов помех, ни тем, даже если polis их пришлёт', async () => {
    const person = { personId: goalOf('Данияр').projectId, name: 'Данияр' };
    const said = await companyDeeds({
      projects: [
        direct('Карта', { state: { ...stateOf('started'), people: [person] } }),
      ],
      outside: { count: 1 },
      topics: [{ topic: 'Тайная тема', text: 'Тайна', at: NOW, count: 1 }],
      blockers: [{ text: 'Тайная помеха', polis: COMPANY, day: '2026-12-22' }],
    });
    expect(said).toEqual({
      projects: [{ name: 'Карта', state: { step: 'started' } }],
      current: { records: { count: 1, more: 0 } },
    });
  });
});
