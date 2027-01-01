import { describe, expect, it } from 'bun:test';
import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import { ok } from 'dmg-core';
import { MemoryLogger, testUuid } from 'dmg-core/testing';
import { ReadStub } from 'dmg-ui/testing';
import { NOW, POLIS_ID, PROJECT_ID } from '../projects-kit.fixture';
import {
  COMPANY,
  companyDeeds,
  earlier,
  goalOf,
  goalRow,
  OWN,
  type Said,
  stateOf,
} from './company-day.fixture';
import {
  FROM,
  type Report,
  reportOf,
  rowsOf,
  shownReport,
  TO,
  type WeekRow,
  weekOf,
} from './week.fixture';
import { WeekReportNotificationCode } from './week-report.ncode';

// Неделя из дел: что доходит до текста — и то, что не двигалось.

/** Строка о проекте со своей компанией. */
const own = (over: Partial<WeekRow> = {}): WeekRow => ({
  polis: OWN,
  made: 'deeds',
  goalsTotal: 1,
  ...over,
});
/** Строка о цели, стоящей прямо в компании. */
const direct = (name: string, over: Partial<WeekRow> = {}): WeekRow => ({
  polis: COMPANY,
  goal: goalOf(name),
  made: 'deeds',
  goalsTotal: 0,
  count: 1,
  state: stateOf('started'),
  ...over,
});
const projects = async (...rows: readonly WeekRow[]) =>
  (await shownReport([rowsOf(rows)])).deeds?.projects;
const ofGoal = (deeds: Said, over: Partial<Report> = {}) =>
  shownReport([reportOf({ deeds, ...over })], { projectId: PROJECT_ID });
const silentRow = (name: string, over = {}) =>
  goalRow(name, 'started', { count: 0, ...over });

describe('неделя компании', () => {
  it('строки, своё, мимо строк и непоместившиеся; прежних строк рядом нет', async () => {
    const report = rowsOf([own({ goals: [goalRow('Опора', 'submitted')] })], {
      outside: { count: 5, tasks: { done: 2, open: 3 } },
      other: { count: 4 },
      moreRows: 7,
    });
    expect(await shownReport([report])).toEqual({
      made: 'asIs',
      blockers: { shown: [], more: 0 },
      rows: [],
      moreRows: 0,
      other: { count: 4, blockers: { shown: [], more: 0 } },
      missed: 0,
      deeds: {
        projects: [
          {
            name: 'Сайт пекарни',
            groups: [
              { step: 'submitted', goals: [{ name: 'Опора' }], total: 1 },
            ],
          },
        ],
        moreProjects: 7,
        current: {
          tasks: { done: 2, left: 3 },
          records: { count: 3, more: 0 },
        },
      },
    });
  });

  it.each([
    [
      'оба числа — из счёта, хотя строк меньше',
      { accepted: 4, submitted: 7, started: 9 },
      { accepted: 4, submitted: 7 },
    ],
    ['одно', { submitted: 1 }, { submitted: 1 }],
    ['ни одного', { started: 9 }, undefined],
  ])('шапка: %s', async (_name, steps, totals) => {
    const report = rowsOf([direct('Карта')], { steps });
    expect((await shownReport([report])).totals).toEqual(totals);
  });

  it('цель из «Текущих» компании — не среди проектов', async () => {
    const { deeds } = await shownReport([
      rowsOf([direct('Договор', { current: true, blockersTotal: 2 })]),
    ]);
    expect(deeds).toEqual({
      current: { goals: [{ step: 'started', name: 'Договор', blockers: 2 }] },
    });
  });

  it('тем и помех словами нет, даже если polis их пришлёт', async () => {
    const report = await shownReport([
      reportOf({
        deeds: {
          outside: { count: 1 },
          topics: [{ topic: 'Тайна', text: 'Тайна', at: NOW, count: 1 }],
          blockers: [{ text: 'Тайная помеха', polis: COMPANY, day: TO }],
        },
      }),
    ]);
    expect(report.deeds).toEqual({
      current: { records: { count: 1, more: 0 } },
    });
  });

  it('рассказ о самой компании — рядом со строками', async () => {
    const report = await shownReport([
      reportOf({ made: 'app', words: { text: 'Выпустили бота.', at: 0 } }),
      rowsOf([own()], { id: testUuid('rows') }),
    ]);
    expect(report).toMatchObject({
      text: 'Выпустили бота.',
      made: 'asIs',
      deeds: { projects: [{ name: 'Сайт пекарни' }] },
    });
  });
});

describe('прежняя строка рядом с новой', () => {
  const blocker = { text: 'нет цен', polis: OWN, day: TO };
  const old: WeekRow = {
    polis: OWN,
    made: 'list',
    brief: 'Собрали корзину.',
    blockers: [
      blocker,
      { ...blocker, text: 'нет макета', maybeCleared: { day: TO } },
    ],
    moreBlockers: 3,
    standing: { due: '2026-12-31', accepted: 4, total: 5 },
  };

  it('рассказ, счёт принятого и помехи числом; «данных нет» не говорим', async () => {
    expect(await projects(direct('Карта'), old)).toEqual([
      { name: 'Карта', state: { step: 'started' }, noted: 1 },
      {
        name: 'Сайт пекарни',
        brief: 'Собрали корзину.',
        counted: { accepted: 4, done: 0, total: 5 },
        blockers: 5,
      },
    ]);
    // Ни о чём не сказано или счёт неполный — одно имя.
    for (const standing of [undefined, { accepted: 1 }, { total: 2 }]) {
      const bare: WeekRow = { polis: OWN, made: 'list', standing };
      expect(await projects(direct('Карта'), bare)).toContainEqual({
        name: 'Сайт пекарни',
      });
    }
  });

  it('срока нет и у цели: с вложенными она — проект, а по строке не узнать', async () => {
    const standing = { due: '2026-12-31' };
    const told = { ...direct('Карта'), made: 'app', brief: 'Сделали.' };
    const [, shown] =
      (await projects(direct('Бот'), { ...told, standing })) ?? [];
    expect(shown).toMatchObject({ name: 'Карта', brief: 'Сделали.' });
    expect(shown).not.toHaveProperty('due');
  });

  it.each([
    ['list', 'retold'],
    ['day', 'retold'],
    ['model', 'retold'],
    ['незнакомое', 'retold'],
    ['app', 'asIs'],
    ['deeds', 'asIs'],
  ] as const)('%s — %s', async (made, shown) => {
    const row: WeekRow = { polis: OWN, made, brief: 'Собрали корзину.' };
    const report = await shownReport([rowsOf([direct('Карта'), row])]);
    expect(report.made).toBe(shown);
  });
});

describe('записей за неделю нет', () => {
  it('у проекта компании — отдельно от «в работе», и суммы сходятся', async () => {
    const row = own({
      goalsTotal: 12,
      goals: [
        goalRow('Опора', 'submitted', { count: 0 }),
        goalRow('Корзина', 'started'),
        silentRow('Форма', { due: '2026-12-31' }),
        silentRow('Доставка'),
        silentRow('Домен', { current: true }),
        goalRow('Отзывы', 'next', { count: 0 }),
        goalRow('Меню', 'started', { state: earlier('started'), count: 0 }),
      ],
      moreGoals: 5,
      steps: { submitted: 1, started: 8, next: 1 },
      outside: { count: 20 },
    });
    const [shown] = (await projects(row)) ?? [];
    expect(shown?.groups).toEqual([
      { step: 'submitted', goals: [{ name: 'Опора' }], total: 1 },
      // 8 в работе, «Текущая» — отдельно. Есть ли записи у непоместившихся,
      // неизвестно: они — в «И ещё целей», а не при стоящих.
      { step: 'started', goals: [{ name: 'Корзина' }], total: 1 },
      {
        step: 'started',
        silent: true,
        goals: [{ name: 'Форма', due: '31 декабря' }, { name: 'Доставка' }],
        total: 2,
      },
      { step: 'next', goals: [{ name: 'Отзывы' }], total: 1 },
      { earlier: true, goals: [{ name: 'Меню' }], total: 1 },
    ]);
    expect(shown?.moreGoals).toBe(5);
    expect(shown?.steps).toContainEqual({ step: 'started', count: 7 });
    expect(shown?.current).toEqual({
      goals: [{ step: 'started', silent: true, name: 'Домен' }],
      records: { count: 20, more: 0 },
    });
  });

  it('новая этой недели, ещё без записей: polis ставит её первой — остаток не стоящий', async () => {
    const row = own({
      goalsTotal: 15,
      goals: [silentRow('Новая'), goalRow('Корзина', 'started')],
      moreGoals: 13,
      steps: { started: 15 },
    });
    const [shown] = (await projects(row)) ?? [];
    expect(shown?.groups?.map(({ silent, total }) => [silent, total])).toEqual([
      [undefined, 1],
      [true, 1],
    ]);
  });

  it('рассказ приложения есть — не стоит, хотя записей ноль', async () => {
    const brief = 'Форма готова, проверяют на телефонах.';
    const told = silentRow('Форма', { brief });
    const current = { current: true as const };
    const [row, goal] = (await projects(
      own({ goals: [told, silentRow('Чеки')] }),
      direct('Карта', { count: 0, brief }),
    )) ?? [undefined, undefined];
    expect(row?.groups).toEqual([
      { step: 'started', goals: [{ name: 'Форма', brief }], total: 1 },
      { step: 'started', silent: true, goals: [{ name: 'Чеки' }], total: 1 },
    ]);
    expect(goal).toEqual({ name: 'Карта', state: { step: 'started' }, brief });
    const ofProject = await ofGoal({ goals: [told] });
    expect(ofProject.deeds?.groups).toEqual([
      { step: 'started', goals: [{ name: 'Форма', brief }] },
    ]);
    const inCurrent = await projects(own({ goals: [{ ...told, ...current }] }));
    expect(inCurrent?.[0]?.current?.goals).toEqual([
      { step: 'started', name: 'Форма', brief },
    ]);
  });

  it('работающих без записей не видно — лишней группы нет', async () => {
    const row = own({
      goals: [silentRow('Форма')],
      steps: { started: 1 },
    });
    expect((await projects(row))?.[0]?.groups).toEqual([
      {
        step: 'started',
        silent: true,
        goals: [{ name: 'Форма' }],
        total: 1,
      },
    ]);
  });

  it('у цели-проекта рядом — записи на неё саму, иначе их нет', async () => {
    const nested = (goals: WeekRow['goals']) =>
      direct('Бот', { goalsTotal: 2, outside: { count: 20 }, goals });
    const [silent, moved] = (await projects(
      nested([silentRow('Форма')]),
      nested([goalRow('Форма', 'started')]),
    )) ?? [undefined, undefined];
    expect(silent).toMatchObject({ records: 20 });
    expect(moved).not.toHaveProperty('records');
  });

  it('цель прямо в компании; с вложенными о ней самой молчим', async () => {
    expect(
      await projects(
        direct('Карта', { count: 0 }),
        direct('Бот', { count: 0, goalsTotal: 2, steps: { started: 2 } }),
        direct('Опрос', { count: 0, state: stateOf('submitted') }),
      ),
    ).toEqual([
      { name: 'Карта', state: { step: 'started' }, silent: true },
      { name: 'Бот', steps: [{ step: 'started', count: 2 }] },
      { name: 'Опрос', state: { step: 'submitted' } },
    ]);
  });

  it('срок — у цели, у проекта его нет', async () => {
    const due = '2026-12-31';
    const goals = [goalRow('Форма', 'started', { due })];
    const [project, nested, goal] = (await projects(
      own({ due, goals }),
      direct('Бот', { due, goalsTotal: 2, goals }),
      direct('Карта', { due }),
    )) ?? [undefined, undefined, undefined];
    for (const one of [project, nested]) {
      expect(one).not.toHaveProperty('due');
      expect(one?.groups?.[0]?.goals).toEqual([
        { name: 'Форма', due: '31 декабря' },
      ]);
    }
    expect(goal).toMatchObject({ due: '31 декабря' });
  });

  it('на странице проекта — у самой цели; рядом записи на проект', async () => {
    const { deeds } = await shownReport(
      [
        reportOf({
          deeds: {
            goals: [
              goalRow('Корзина', 'started'),
              silentRow('Форма'),
              silentRow('Домен', { current: true }),
            ],
            outside: { count: 20 },
          },
        }),
      ],
      { polisId: OWN.polisId },
    );
    expect(deeds).toEqual({
      groups: [
        {
          step: 'started',
          goals: [{ name: 'Корзина' }, { name: 'Форма', silent: true }],
        },
      ],
      current: {
        goals: [{ step: 'started', silent: true, name: 'Домен' }],
        records: { count: 20, more: 0 },
      },
    });
  });

  it('в дне о таком не говорим', async () => {
    const { projects } = await companyDeeds({
      projects: [
        { polis: OWN, goalsTotal: 1, goals: [silentRow('Форма')] },
        direct('Карта', { count: 0 }),
      ],
    });
    expect(JSON.stringify(projects)).not.toContain('silent');
  });
});

describe('целей нет', () => {
  it.each<[string, Partial<WeekRow>, string | undefined]>([
    ['не заводили', { goalsTotal: 0 }, 'goals'],
    ['заводили, открытых и закрытых за неделю нет', { goalsTotal: 3 }, 'open'],
    [
      'есть одна из закрытых раньше',
      {
        goalsTotal: 3,
        goals: [goalRow('Меню', 'done', { state: earlier('done') })],
      },
      undefined,
    ],
    [
      'видимых нет, но в счёте есть',
      { goalsTotal: 3, steps: { started: 1 } },
      undefined,
    ],
    [
      'все видимые — «Текущие»',
      {
        goalsTotal: 3,
        goals: [goalRow('Домен', 'started', { current: true })],
      },
      undefined,
    ],
    ['ни дел, ни рассказа', { goalsTotal: undefined }, undefined],
  ])('%s', async (_name, over, nothing) => {
    expect((await projects(own(over), direct('Карта')))?.[0]?.nothing).toBe(
      nothing as undefined,
    );
  });

  it('у цели-проекта — так же', async () => {
    const rows = await projects(direct('Бот', { goalsTotal: 3 }));
    expect(rows).toEqual([{ name: 'Бот', nothing: 'open' }]);
  });

  it('в дне «открытых целей нет» не говорим: видно только то, что двигалось', async () => {
    const { projects } = await companyDeeds({
      projects: [{ polis: OWN, goalsTotal: 3 }],
    });
    expect(projects).toEqual([{ name: 'Сайт пекарни' }]);
  });

  it('незнакомое состояние — без слова о нём', async () => {
    const rows = await projects(
      own({ goals: [goalRow('Логин', 'paused', { count: 0 })] }),
    );
    expect(rows?.[0]?.groups).toEqual([
      { goals: [{ name: 'Логин' }], total: 1 },
    ]);
  });
});

describe('новую неделю узнаём по любому её полю', () => {
  it.each<[string, Report]>([
    ['строка из дел', rowsOf([{ polis: OWN, made: 'deeds' }])],
    [
      'состояние у строки',
      rowsOf([{ polis: OWN, made: 'app', state: stateOf('started') }]),
    ],
    [
      'счёт целей у строки',
      rowsOf([{ polis: OWN, made: 'app', goalsTotal: 1 }]),
    ],
    ['записанное без цели', rowsOf([], { outside: { count: 1 } })],
    ['счёт состояний', rowsOf([], { steps: { started: 1 } })],
  ])('%s', async (_name, report) => {
    expect(await shownReport([report])).toHaveProperty('deeds');
  });

  it('ни одного нет — прежняя', async () => {
    const report = await shownReport([rowsOf([{ polis: OWN, made: 'app' }])]);
    expect(report).not.toHaveProperty('deeds');
  });
});

describe('тихая неделя', () => {
  it('так и сказано, а что стоит — видно', async () => {
    const goals = [
      goalRow('Опора', 'submitted', { count: 0 }),
      goalRow('Отзывы', 'next', { count: 0 }),
    ];
    const report = await ofGoal({ goals }, { quiet: true });
    expect(report.quiet).toBe(true);
    expect(report.deeds?.groups?.map(({ step }) => step)).toEqual([
      'submitted',
      'next',
    ]);
  });

  it('ни слов, ни дел, ни строк — всё равно тихая', async () => {
    const report = await shownReport([reportOf({ quiet: true })]);
    expect(report).toMatchObject({ quiet: true, made: 'asIs', deeds: {} });
    const company = await shownReport([rowsOf([], { quiet: true })]);
    expect(company).not.toHaveProperty('rowless');
  });

  it('строк нет, а тихой не названа — не тихая', async () => {
    const report = await shownReport([rowsOf([], { outside: { count: 4 } })]);
    expect(report).not.toHaveProperty('quiet');
    expect(report.rowless).toBe(true);
    expect(report.deeds).toEqual({
      current: { records: { count: 4, more: 0 } },
    });
  });
});

describe('неделя цели и проекта', () => {
  it('срок — у самого отчёта; закрыта — срока нет; счёт принятого', async () => {
    const standing = { due: '2026-12-31', accepted: 1, total: 3 };
    const at = (step: string) =>
      ofGoal({ state: stateOf(step) }, { standing, missed: 2 });
    expect(await at('started')).toMatchObject({
      due: '31 декабря',
      goals: { accepted: 1, done: 0, total: 3 },
      missed: 2,
      made: 'asIs',
      deeds: { state: { step: 'started' } },
    });
    expect(await at('accepted')).not.toHaveProperty('due');
  });

  it('помеха — с днём записи; своя — без имени места', async () => {
    const blocker = (text: string, name?: string) => ({
      text,
      polis: COMPANY,
      day: '2026-12-16',
      ...(name === undefined ? {} : { goal: goalOf(name) }),
    });
    const { deeds } = await ofGoal({
      goals: [goalRow('Форма', 'started')],
      blockers: [
        blocker('нет цен', 'Форма'),
        {
          ...blocker('нет банка'),
          goal: { projectId: PROJECT_ID, name: 'Сайт пекарни' },
        },
      ],
      moreBlockers: 2,
    });
    expect(deeds?.blockers).toEqual({
      shown: [
        { text: 'нет цен', place: 'Форма', said: '16 декабря' },
        { text: 'нет банка', said: '16 декабря' },
      ],
      more: 2,
    });
    const polis = await shownReport(
      [
        reportOf({
          deeds: { blockers: [{ ...blocker('нет ключей'), polis: OWN }] },
        }),
      ],
      { polisId: OWN.polisId },
    );
    expect(polis.deeds?.blockers?.shown).toEqual([
      { text: 'нет ключей', said: '16 декабря' },
    ]);
  });

  it('состояние началось позже конца недели — показано как есть', async () => {
    const later = { step: 'started', at: NOW + 1e10 };
    const { deeds } = await ofGoal({
      state: later,
      goals: [goalRow('Форма', 'started', { state: later })],
    });
    expect(deeds).toEqual({
      groups: [{ step: 'started', goals: [{ name: 'Форма' }] }],
    });
  });
});

describe('сообщение о неделе из дел', () => {
  it('те же дела, что на экране; помех и тем словами тоже нет', async () => {
    const report = rowsOf([direct('Карта', { count: 0 })], {
      steps: { submitted: 7 },
      deeds: {
        blockers: [{ text: 'Тайная помеха', polis: COMPANY, day: TO }],
      },
    });
    const note = new WeekReportNotificationCode({
      polisId: POLIS_ID,
      clock: () => NOW,
      logger: new MemoryLogger(),
    });
    const stub = new ReadStub().answer(
      ListWeeksUcDef,
      ok({ weeks: [weekOf([report])], timeZone: 'Asia/Oral' }),
    );
    const payload = {
      companyId: POLIS_ID,
      personId: testUuid('nurbolat'),
      from: FROM,
      to: TO,
    };
    const place = { locale: 'ru-RU', timeZone: 'Asia/Oral' };
    const loaded = await note.load(
      stub.notificationContext({ payload, place }),
    );
    expect(loaded).toEqual(
      ok({
        words: '14 – 20 декабря',
        report: await shownReport([report]),
        carried: { shown: [], more: 0 },
      }),
    );
    expect(loaded).toMatchObject({
      value: {
        report: {
          totals: { submitted: 7 },
          deeds: { projects: [{ name: 'Карта', silent: true }] },
        },
      },
    });
  });
});
