import { describe, expect, it } from 'bun:test';
import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetProjectWorkUcDef } from '@u7-dev/domain/labor/contract';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ProjectErrors,
} from '@u7-dev/domain/projects/contract';
import {
  GetSummaryTimeUcDef,
  ListDaySummariesUcDef,
} from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, type OutputOf, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import {
  GOAL,
  MANAGER,
  NOW,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  SUMMARY,
  WORK,
} from './projects-kit.fixture';

const SILENT = err(
  ErrorDef.serialize(CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'polis' })),
);
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** Полночь 24 декабря в Уральске. */
const TODAY = NOW - 60 * MINUTE;

type Kit = ReturnType<typeof projectsKit>['kit'];
type Address = Parameters<Kit['runtime']['open']>[0];

const view = async (kit: Kit, address: Address) =>
  (await kit.runtime.open(address, RuntimeKit.options({}))).view();

const card = ProjectCardScreenDef.at({ projectId: PROJECT_ID });
const week = ProjectWorkScreenDef.at({ projectId: PROJECT_ID, period: 'week' });
const yesterday = ProjectWorkScreenDef.at({
  projectId: PROJECT_ID,
  period: 'yesterday',
});

describe('список', () => {
  it('открытые сверху, порядок внутри прежний', async () => {
    const { kit } = projectsKit();
    const one = (name: string, state: 'open' | 'completed') => ({
      ...SUMMARY,
      projectId: testUuid(name),
      name,
      state,
    });
    kit.ucs.answer(
      ListProjectsUcDef,
      ok([one('а', 'completed'), one('б', 'open'), one('в', 'open')]),
    );

    const { data } = await view(kit, ProjectListScreenDef.at({}));

    expect(data).toMatchObject({
      readable: true,
      projects: [{ name: 'б' }, { name: 'в' }, { name: 'а' }],
    });
  });

  it('молчание сервиса — не ошибка, прочий отказ — в журнал', async () => {
    const quiet = projectsKit();
    quiet.kit.ucs.answer(ListProjectsUcDef, SILENT);
    const { data } = await view(quiet.kit, ProjectListScreenDef.at({}));
    expect(data).toEqual({
      readable: false,
      canStart: false,
      isMember: false,
      projects: [],
    });
    expect(quiet.logger.records).toEqual([]);

    const broken = projectsKit();
    broken.kit.ucs.answer(
      GetProjectUcDef,
      err(
        ErrorDef.serialize(
          ProjectErrors.NOT_FOUND.make({ projectId: PROJECT_ID }),
        ),
      ),
    );
    const gone = await view(broken.kit, card);
    expect(gone.data).toEqual({
      empty: false,
      canStart: false,
      isMember: false,
      canEdit: false,
      projectId: PROJECT_ID,
      place: { number: 1, of: 1 },
    });
    expect(gone.actions.map(({ name }) => name)).toEqual(['list', 'options']);
    expect(broken.logger.records).toHaveLength(1);
  });
});

describe('«Хочу заказать»', () => {
  it.each([
    ['сотруднику не видно', true],
    ['остальным видно', false],
  ])('%s', async (_title, isMember) => {
    const { kit } = projectsKit();
    kit.ucs.answer(GetProjectRightsUcDef, ok({ canStart: false, isMember }));
    const shown = async (at: Parameters<typeof view>[1]) =>
      (await view(kit, at)).actions.some(({ name }) => name === 'wantOrder');

    expect(await shown(ProjectListScreenDef.at({}))).toBe(!isMember);
    kit.ucs.answer(ListProjectsUcDef, ok([]));
    expect(await shown(ProjectCardScreenDef.at({}))).toBe(!isMember);
  });
});

describe('листание', () => {
  const ids = ['а', 'б', 'в'].map((name) => testUuid(name));
  const three = () => {
    const { kit } = projectsKit();
    const [closed, first, last] = ids.map((projectId) => ({
      ...SUMMARY,
      projectId,
    }));
    if (!closed || !first || !last) throw new Error('проектов три');
    kit.ucs.answer(
      ListProjectsUcDef,
      ok([{ ...closed, state: 'completed' }, first, last]),
    );
    return kit;
  };

  it('закрытый не листается, пока его не включат', async () => {
    const [closed, first, last] = ids;
    const kit = three();
    const at = async (params: Parameters<typeof ProjectCardScreenDef.at>[0]) =>
      (await view(kit, ProjectCardScreenDef.at(params))).data;

    const start = await at({});
    expect(start).toMatchObject({
      projectId: first,
      next: last,
      place: { number: 1, of: 2 },
    });
    expect(start).not.toHaveProperty('previous');
    expect(await at({ projectId: testUuid('в') })).not.toHaveProperty('next');

    expect(await at({ projectId: closed ?? '' })).not.toHaveProperty('place');
    const all = await at({ projectId: testUuid('в'), closed: true });
    expect(all).toMatchObject({ previous: first, next: closed });
    expect(await at({ order: 'since', closed: true })).toMatchObject({
      projectId: closed,
      next: first,
    });
  });

  it('первым — где есть что принять; открытых нет — листаем закрытые', async () => {
    const [, first, last] = ids;
    const { kit } = projectsKit();
    const [quiet, waiting] = [first, last].map((projectId = '') => ({
      ...SUMMARY,
      projectId,
    }));
    if (!quiet || !waiting) throw new Error('проектов два');
    const { goals } = SUMMARY;
    if (!goals) throw new Error('цели в примере есть');
    kit.ucs.answer(
      ListProjectsUcDef,
      ok([quiet, { ...waiting, goals: { ...goals, submitted: 1 } }]),
    );
    const card = ProjectCardScreenDef.at({});
    expect((await view(kit, card)).data).toMatchObject({
      projectId: last,
      next: first,
    });

    kit.ucs.answer(ListProjectsUcDef, ok([{ ...quiet, state: 'stopped' }]));
    expect((await view(kit, card)).data).toMatchObject({ projectId: first });
  });

  it('проекта больше нет — остаётся путь к списку', async () => {
    const kit = three();
    kit.ucs.answer(GetProjectUcDef, SILENT);

    const { data, actions } = await view(
      kit,
      ProjectCardScreenDef.at({ projectId: testUuid('пропал') }),
    );

    expect(data).not.toHaveProperty('project');
    expect(actions.map(({ name }) => name)).toContain('list');
  });

  it('проектов нет — так и сказано; сервис молчит — не «нет»', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(ListProjectsUcDef, ok([]));
    const none = await view(kit, ProjectCardScreenDef.at({}));
    expect(none.data).toEqual({
      empty: true,
      canStart: false,
      isMember: false,
      canEdit: false,
    });

    kit.ucs.answer(ListProjectsUcDef, SILENT);
    const silent = await view(kit, ProjectCardScreenDef.at({}));
    expect(silent.data).toEqual({
      empty: false,
      canStart: false,
      isMember: false,
      canEdit: false,
    });
  });
});

describe('страница проекта', () => {
  it('дни — словами, uuid людей нет', async () => {
    const { data } = await view(projectsKit().kit, card);

    expect(data).toEqual({
      empty: false,
      canStart: false,
      isMember: false,
      canEdit: false,
      projectId: PROJECT_ID,
      place: { number: 1, of: 1 },
      project: {
        company: 'u7-dev',
        name: 'Сайт пекарни',
        customer: 'Пекарня',
        state: 'open',
        due: '1 июня',
        goals: { accepted: 1, done: 0, submitted: 0, started: 1, total: 2 },
        result: 'Заказы приходят с сайта.',
        manager: 'Нурлан',
        managerLeft: false,
        dueMoves: 1,
        waiting: [],
        started: ['Форма'],
      },
    });
  });

  it('цели по именам: что ждёт приёмки и что в работе', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(
      ListNestedGoalsUcDef,
      ok([
        { ...GOAL, name: 'Принята', state: 'completed', step: 'accepted' },
        { ...GOAL, name: 'Сдана', step: 'submitted' },
        { ...GOAL, name: 'Идёт' },
        { ...GOAL, name: 'Впереди', step: 'next' },
        // Остановлена сданной: приёмки уже не ждёт.
        { ...GOAL, name: 'Бросили', state: 'stopped', step: 'submitted' },
      ]),
    );

    expect((await view(kit, card)).data).toMatchObject({
      project: { waiting: ['Сдана'], started: ['Идёт'] },
    });
  });

  it('цели не прочитать — счёт и остальное на месте, имён нет', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);

    const { data } = await view(kit, card);

    expect(data).toMatchObject({
      project: { name: 'Сайт пекарни', goals: { accepted: 1, total: 2 } },
    });
    const { project } = data as { project: object };
    expect(project).not.toHaveProperty('waiting');
    expect(project).not.toHaveProperty('started');
  });

  it('целей не заводили — их и не читаем, кнопки «Цели» нет', async () => {
    const { kit } = projectsKit();
    const { goals: _, ...bare } = PROJECT;
    kit.ucs.answer(GetProjectUcDef, ok(bare));

    const { data, actions } = await view(kit, card);

    expect(data).toMatchObject({ project: { waiting: [], started: [] } });
    expect(actions.map(({ name }) => name)).not.toContain('goals');
    expect(kit.ucs.calls.map(({ uc }) => uc)).not.toContain('listNestedGoals');
  });

  it('остановлен — когда и почему', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(
      GetProjectUcDef,
      ok({
        ...PROJECT,
        state: 'stopped',
        closed: {
          by: { personId: MANAGER },
          at: TODAY,
          reason: { text: 'Передумали', at: TODAY },
        },
      }),
    );

    const { data } = await view(kit, card);

    expect(data).toMatchObject({
      project: { closed: '24 декабря', reason: 'Передумали' },
    });
  });
});

describe('что сделано', () => {
  it.each([
    ['неделя', week, { from: TODAY - 6 * DAY }],
    ['вчера', yesterday, { from: TODAY - DAY, to: TODAY }],
    [
      'выбранные дни',
      ProjectWorkScreenDef.at({
        projectId: PROJECT_ID,
        period: 'days',
        days: '24.12.2026',
      }),
      { from: TODAY, to: TODAY + DAY },
    ],
  ])('%s — с полуночи Уральска', async (_name, address, span) => {
    const { kit } = projectsKit();

    await view(kit, address);

    expect(kit.ucs.calls).toContainEqual(
      expect.objectContaining({
        uc: 'getProjectWork',
        // Работа вложенных целей — на той же странице.
        input: { projectId: PROJECT_ID, nested: true, ...span },
      }),
    );
  });

  it('дни прошли — «прямо сейчас» и свежей работы на экране нет; дней нет — неделя', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(GetProjectWorkUcDef, ok({ ...WORK, running: true }));
    const at = (day?: string) =>
      ProjectWorkScreenDef.at({
        projectId: PROJECT_ID,
        period: 'days',
        ...(day === undefined ? {} : { days: day }),
      });
    const now = (await view(kit, at('24.12.2026'))).data;
    const past = (await view(kit, at('01.12.2026'))).data;

    expect(now).toMatchObject({ work: { running: true } });
    expect(past).toMatchObject({ work: { running: false, waiting: false } });
    expect((await view(kit, at())).data).toMatchObject({ period: 'week' });
  });

  it('пять тем, остальные числом; о теме — последнее; время порознь', async () => {
    const { kit } = projectsKit();
    const works = ['последнее', 'прежнее'].map((phrase, index) => ({
      workId: testUuid(phrase),
      endedAt: NOW - index,
      phrase,
    }));
    kit.ucs.answer(
      GetProjectWorkUcDef,
      ok({
        ...WORK,
        movedAt: NOW,
        topics: [1, 2, 3, 4, 5, 6, 7].map((n) => ({
          topic: `Тема ${n}`,
          works,
        })),
        time: {
          human: 65 * MINUTE,
          replies: 3,
          remote: 0,
          shared: 0,
          agents: 1,
        },
        people: [
          { personId: MANAGER, name: 'Нурлан' },
          { personId: testUuid('nameless') },
        ],
        waiting: { sessions: 1, since: NOW },
      }),
    );

    const { data } = await view(kit, week);

    expect(data).toMatchObject({
      work: {
        movedAt: '24 декабря',
        more: 2,
        human: 65,
        agents: 1,
        people: ['Нурлан'],
        unnamed: 1,
        waiting: true,
      },
    });
    const { work } = data as { work: { topics: unknown[] } };
    expect(work.topics).toHaveLength(5);
    expect(work.topics[0]).toEqual({ topic: 'Тема 1', phrase: 'последнее' });
  });

  it('тема с помехой не прячется под «Ещё тем»', async () => {
    const { kit } = projectsKit();
    const works = [{ workId: testUuid('w'), endedAt: NOW, phrase: 'сделали' }];
    kit.ucs.answer(
      GetProjectWorkUcDef,
      ok({
        ...WORK,
        topics: [1, 2, 3, 4, 5, 6].map((n) => ({
          topic: `Тема ${n}`,
          works,
          ...(n === 6 ? { blocker: 'Нет договора' } : {}),
        })),
      }),
    );

    const { data } = await view(kit, week);

    const { work } = data as { work: { topics: unknown[]; more: number } };
    expect(work.topics[0]).toEqual({
      topic: 'Тема 6',
      phrase: 'сделали',
      blocker: 'Нет договора',
    });
    expect(work.topics[1]).toEqual({ topic: 'Тема 1', phrase: 'сделали' });
    expect(work.more).toBe(1);
  });

  it('одна тема у двух целей — рядом имя вложенной; своей цели не называет', async () => {
    const { kit } = projectsKit();
    const topic = (projectId: string, phrase: string) => ({
      topic: 'Оплата',
      works: [{ workId: testUuid(phrase), projectId, endedAt: NOW, phrase }],
    });
    const topics = [
      topic(PROJECT_ID, 'выбрали банк'),
      topic(GOAL.projectId, 'форма платит'),
      topic(testUuid('unknown'), 'чужая'),
    ];
    kit.ucs.answer(GetProjectWorkUcDef, ok({ ...WORK, topics }));

    expect((await view(kit, week)).data).toMatchObject({
      work: {
        topics: [
          { topic: 'Оплата', phrase: 'выбрали банк' },
          { topic: 'Оплата', goal: 'Форма', phrase: 'форма платит' },
          { topic: 'Оплата', phrase: 'чужая' },
        ],
      },
    });
    expect(kit.ucs.calls).toContainEqual(
      expect.objectContaining({
        uc: 'listNestedGoals',
        input: { polisId: POLIS_ID },
      }),
    );

    // Имена не прочлись — работа видна и без них.
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    const { data } = await view(kit, week);
    expect(data).toMatchObject({ work: { topics: [{}, {}, {}] } });
    expect(data).not.toHaveProperty('work.topics.1.goal');
  });

  it('открыта вложенная — своя тема без имени; цели — её компании', async () => {
    const { kit } = projectsKit();
    const other = testUuid('other-polis');
    kit.ucs.answer(
      GetProjectUcDef,
      ok({
        ...PROJECT,
        projectId: GOAL.projectId,
        name: GOAL.name,
        polis: { polisId: other, name: 'Другая' },
      }),
    );
    const inner = { ...GOAL, projectId: testUuid('inner'), name: 'Кнопка' };
    kit.ucs.answer(ListNestedGoalsUcDef, ok([GOAL, inner]));
    const topics = [GOAL, inner].map(({ projectId }) => ({
      topic: 'Оплата',
      works: [
        {
          workId: testUuid(projectId),
          projectId,
          endedAt: NOW,
          phrase: 'сделали',
        },
      ],
    }));
    kit.ucs.answer(GetProjectWorkUcDef, ok({ ...WORK, topics }));

    const { data } = await view(
      kit,
      ProjectWorkScreenDef.at({ projectId: GOAL.projectId, period: 'week' }),
    );
    expect(data).toHaveProperty('work.topics', [
      { topic: 'Оплата', phrase: 'сделали' },
      { topic: 'Оплата', goal: 'Кнопка', phrase: 'сделали' },
    ]);
    expect(kit.ucs.calls).toContainEqual(
      expect.objectContaining({
        uc: 'listNestedGoals',
        input: { polisId: other },
      }),
    );
  });

  it('вложенная тема не поместилась — её цель не спрашивает', async () => {
    const { kit } = projectsKit();
    const topics = [1, 2, 3, 4, 5, 6].map((n) => ({
      topic: `Тема ${n}`,
      works: [
        {
          workId: testUuid(`w${n}`),
          projectId: n === 6 ? GOAL.projectId : PROJECT_ID,
          endedAt: NOW,
          phrase: 'сделали',
        },
      ],
    }));
    kit.ucs.answer(GetProjectWorkUcDef, ok({ ...WORK, topics }));
    await view(kit, week);
    expect(kit.ucs.calls.map(({ uc }) => uc)).not.toContain('listNestedGoals');
  });

  it('темы только свои — вложенных целей не спрашивает', async () => {
    const { kit } = projectsKit();
    const works = [
      {
        workId: testUuid('w'),
        projectId: PROJECT_ID,
        endedAt: NOW,
        phrase: 'сделали',
      },
    ];
    kit.ucs.answer(
      GetProjectWorkUcDef,
      ok({ ...WORK, topics: [{ topic: 'Оплата', works }] }),
    );
    await view(kit, week);
    expect(kit.ucs.calls.map(({ uc }) => uc)).not.toContain('listNestedGoals');
  });

  it('молчит только работа — имя проекта остаётся', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(GetProjectWorkUcDef, SILENT);

    const { data } = await view(kit, week);

    expect(data).toEqual({ period: 'week', name: 'Сайт пекарни' });
  });
});

describe('итоги дней', () => {
  type Summary = OutputOf<typeof ListDaySummariesUcDef>['summaries'][number];
  const PLACE = { polisId: POLIS_ID, name: 'u7-dev' };
  const BAKERY = { projectId: PROJECT_ID, name: 'Сайт пекарни' };
  /** Итог проекта за день декабря: собран в пять утра следующего. */
  const summary = (day: number, over: Partial<Summary> = {}): Summary => ({
    id: testUuid(`summary-${day}`),
    polis: PLACE,
    goal: BAKERY,
    day: `2026-12-${day}`,
    from: Date.UTC(2026, 11, day),
    to: Date.UTC(2026, 11, day + 1),
    timeZone: 'Asia/Oral',
    words: { text: `Сделали ${day}-го` },
    made: 'model',
    missed: 0,
    ...over,
  });
  const at = (params: Parameters<typeof DaySummariesScreenDef.at>[0] = {}) =>
    DaySummariesScreenDef.at({ projectId: PROJECT_ID, ...params });
  const answering = (...summaries: readonly Summary[]) => {
    const made = projectsKit();
    made.kit.ucs.answer(
      ListDaySummariesUcDef,
      ok({ summaries: [...summaries], upTo: NOW }),
    );
    return made;
  };
  const names = (shown: Awaited<ReturnType<typeof view>>) =>
    shown.actions.map(({ name }) => name);

  it('открывают последний день, листают по собранным: пустые пропущены', async () => {
    const { kit } = answering(summary(15), summary(18), summary(22));

    const last = await view(kit, at());
    expect(last.data).toMatchObject({
      name: 'Сайт пекарни',
      summary: { day: '22 декабря', text: 'Сделали 22-го' },
      earlier: { day: '2026-12-18', summaryId: testUuid('summary-18') },
    });
    expect(names(last)).toEqual(['earlier', 'weeks']);

    const middle = await view(
      kit,
      at({ day: '2026-12-18', summaryId: testUuid('summary-18') }),
    );
    expect(middle.data).toMatchObject({
      summary: { text: 'Сделали 18-го' },
      earlier: { day: '2026-12-15' },
      later: { day: '2026-12-22' },
    });
    expect(names(middle)).toEqual(['earlier', 'later', 'weeks']);
  });

  it.each([
    [
      'последний день — месяц назад и завтра',
      undefined,
      '2026-11-25',
      '2026-12-25',
    ],
    [
      'названный — месяц до и месяц после',
      '2026-10-31',
      '2026-09-30',
      '2026-11-30',
    ],
    ['недавний — не дальше завтра', '2026-12-10', '2026-11-10', '2026-12-25'],
    ['будущий — как последний', '2030-01-01', '2026-11-25', '2026-12-25'],
  ])('читаем не год: %s', async (_name, day, from, to) => {
    const { kit } = answering(summary(22));
    await view(kit, at(day === undefined ? {} : { day }));
    expect(kit.ucs.calls).toContainEqual(
      expect.objectContaining({
        uc: 'listDaySummaries',
        input: { goalId: PROJECT_ID, from, to },
      }),
    );
  });

  const DAYS = v.object({ from: v.string(), to: v.string() });
  /** polis с памятью: отдаёт итоги спрошенных дней. */
  const remembering = (...summaries: readonly Summary[]) => {
    const made = projectsKit();
    made.kit.ucs.answer(ListDaySummariesUcDef, ({ input }) => {
      const { from, to } = v.parse(DAYS, input);
      return ok({
        summaries: summaries.filter(({ day }) => day >= from && day <= to),
        upTo: NOW,
      });
    });
    return made;
  };
  const old = (day: string) =>
    summary(1, { id: testUuid(day), day, words: { text: `Сделали ${day}` } });
  const reads = (kit: Kit) =>
    kit.ucs.calls.flatMap(({ uc, input }) =>
      uc === 'listDaySummaries' ? [input] : [],
    );

  /** Нажать и открыть то, куда привело. */
  const press = async (kit: Kit, address: Address, action: string) => {
    const screen = await kit.runtime.open(address, RuntimeKit.options({}));
    const done = await screen.act({
      action,
      input: {},
      revision: screen.view().revision,
      confirmed: true,
      trace: Trace.fromRequest({ requestId: 'r-1' }),
    });
    if (!('address' in done)) throw new Error(`не перешли: ${done.kind}`);
    const params = v.parse(DaySummariesScreenDef.params, done.address.params);
    return view(kit, DaySummariesScreenDef.at(params));
  };

  it('последний итог старше месяца — ищем назад по месяцу', async () => {
    const { kit } = remembering(old('2026-09-01'), old('2026-10-20'));
    const last = await view(kit, at());
    expect(last.data).toMatchObject({
      summary: { day: '20 октября', text: 'Сделали 2026-10-20' },
    });
    expect(names(last)).toEqual(['earlier', 'weeks']);
    expect(reads(kit)).toEqual([
      { goalId: PROJECT_ID, from: '2026-11-25', to: '2026-12-25' },
      { goalId: PROJECT_ID, from: '2026-10-25', to: '2026-11-24' },
      { goalId: PROJECT_ID, from: '2026-09-25', to: '2026-10-24' },
    ]);
  });

  it('«По неделям» — к неделе дня на экране, а не дня в адресе', async () => {
    const { kit } = remembering(old('2026-09-02'));
    const screen = await kit.runtime.open(
      at({ day: '2026-12-16', seek: 'earlier' }),
      RuntimeKit.options({}),
    );
    const done = await screen.act({
      action: 'weeks',
      input: {},
      revision: screen.view().revision,
      confirmed: true,
      trace: Trace.fromRequest({ requestId: 'r-1' }),
    });
    expect(done).toMatchObject({ address: { params: { day: '2026-09-02' } } });
  });

  it('итог в первом месяце — чтение одно, даже если раньше пусто', async () => {
    const { kit } = remembering(old('2026-08-05'), summary(22));
    await view(kit, at());
    expect(reads(kit)).toHaveLength(1);
  });

  it('за год ни одного — дальше не ищем', async () => {
    const { kit } = remembering(old('2025-12-24'));
    kit.ucs.answer(GetSummaryTimeUcDef, SILENT);
    expect((await view(kit, at())).data).toEqual({
      name: 'Сайт пекарни',
      empty: { ever: true },
    });
    expect(reads(kit)).toHaveLength(12);
    expect(reads(kit).at(-1)).toMatchObject({ from: '2025-12-25' });
  });

  it('ни разу не собирали — назад не ищем', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(ListDaySummariesUcDef, ok({ summaries: [] }));
    kit.ucs.answer(GetSummaryTimeUcDef, SILENT);
    await view(kit, at());
    expect(reads(kit)).toHaveLength(1);
  });

  it('polis замолчал посреди поиска — не «итогов нет»', async () => {
    const { kit } = projectsKit();
    let asked = 0;
    kit.ucs.answer(ListDaySummariesUcDef, () => {
      asked += 1;
      return asked === 1 ? ok({ summaries: [], upTo: NOW }) : SILENT;
    });
    expect((await view(kit, at())).data).toEqual({ name: 'Сайт пекарни' });
  });

  it('перерыв длиннее месяца кнопки перешагивают', async () => {
    const { kit } = remembering(old('2026-08-05'), summary(22));
    const earlier = await press(kit, at(), 'earlier');
    expect(earlier.data).toMatchObject({
      summary: { text: 'Сделали 2026-08-05' },
      later: { day: '2026-12-22', summaryId: testUuid('summary-22') },
    });

    // По адресу этого дня соседа в прочитанном месяце нет — ищем и вперёд.
    const direct = at({
      day: '2026-08-05',
      summaryId: testUuid('2026-08-05'),
    });
    expect(names(await view(kit, direct))).toEqual([
      'earlier',
      'later',
      'weeks',
    ]);
    const later = await press(kit, direct, 'later');
    expect(later.data).toMatchObject({
      summary: { text: 'Сделали 22-го' },
      earlier: { day: '2026-08-05' },
    });
    expect(names(later)).toEqual(['earlier', 'weeks']);
  });

  it.each([
    ['earlier', '2026-12-22'],
    ['later', '2026-10-01'],
  ] as const)(
    'соседа нет (%s) — остаёмся на дне и говорим об этом',
    async (seek, day) => {
      const { kit } = remembering(old(day));
      const shown = await view(
        kit,
        at({ day, summaryId: testUuid(day), seek }),
      );
      expect(shown.data).toMatchObject({
        summary: { text: `Сделали ${day}` },
        end: seek,
      });
      expect(names(shown)).not.toContain(seek);
    },
  );

  it.each([
    ['id чужой — по дню', '2026-12-18', 'нет такого', 'Сделали 18-го'],
    ['id не назван — по дню', '2026-12-18', undefined, 'Сделали 18-го'],
    [
      'за день пусто — ближайший раньше',
      '2026-12-20',
      undefined,
      'Сделали 18-го',
    ],
    [
      'раньше за месяц пусто — ищем дальше',
      '2026-12-10',
      undefined,
      'Сделали 2026-10-20',
    ],
    [
      'раньше нет совсем — первый после',
      '2026-09-25',
      undefined,
      'Сделали 2026-10-20',
    ],
  ])('адрес с днём: %s', async (_name, day, id, text) => {
    const { kit } = remembering(old('2026-10-20'), summary(18), summary(22));
    const summaryId = id === undefined ? {} : { summaryId: testUuid(id) };
    expect((await view(kit, at({ day, ...summaryId }))).data).toMatchObject({
      summary: { text },
    });
  });

  it('границы — по часам компании, а не читателя', async () => {
    const { kit } = answering(
      summary(22, { timeZone: 'Asia/Tokyo' }),
      summary(22, { id: testUuid('second'), timeZone: 'Asia/Tokyo' }),
    );
    expect((await view(kit, at())).data).toMatchObject({
      summary: { span: 'с 9:00 22 декабря до 9:00 23 декабря' },
    });
  });

  it('без проекта — итоги компании: цели её страницу не занимают', async () => {
    const { kit } = answering(
      summary(21, { goal: undefined, words: { text: 'Вся компания' } }),
      summary(22),
    );
    const { data } = await view(kit, DaySummariesScreenDef.at({}));
    expect(data).toMatchObject({
      name: 'u7-dev',
      summary: { text: 'Вся компания' },
    });
    expect(data).not.toHaveProperty('later');
    expect(kit.ucs.calls.map(({ uc }) => uc)).toEqual(['listDaySummaries']);
    expect(kit.ucs.calls[0]?.input).toMatchObject({ polisId: POLIS_ID });
  });

  it('«возможно, снята» — после живых; место — только чужое', async () => {
    const other = { projectId: testUuid('pay'), name: 'Оплата' };
    const blocker = (text: string, goal?: typeof other) => ({
      text,
      polis: PLACE,
      ...(goal === undefined ? {} : { goal }),
    });
    const { kit } = answering(
      summary(22, {
        words: {
          text: 'Сделали',
          blockers: [
            {
              ...blocker('нет макета', BAKERY),
              maybeCleared: { kind: 'session', id: testUuid('s') },
            },
            blocker('нет цен', BAKERY),
            blocker('нет договора', other),
          ],
          moreBlockers: 4,
        },
      }),
    );
    expect((await view(kit, at())).data).toMatchObject({
      summary: {
        blockers: {
          shown: [
            { text: 'нет цен', maybeCleared: false },
            { text: 'нет договора', place: 'Оплата', maybeCleared: false },
            { text: 'нет макета', maybeCleared: true },
          ],
          more: 4,
        },
      },
    });
  });

  it.each([
    ['model', 'retold'],
    ['list', 'listed'],
    ['record', 'asIs'],
    ['app', 'asIs'],
    ['завтрашнее', 'retold'],
  ])('чем собран: %s → %s', async (made, shown) => {
    const { kit } = answering(summary(22, { made }));
    expect((await view(kit, at())).data).toMatchObject({
      summary: { made: shown },
    });
  });

  it('два итога за день — оба открываются, у каждого границы', async () => {
    const noon = Date.UTC(2026, 11, 23, 7);
    const { kit } = answering(
      summary(22),
      summary(22, { id: testUuid('second'), from: summary(22).to, to: noon }),
    );
    const last = (await view(kit, at())).data;
    expect(last).toMatchObject({
      summary: { span: 'с 5:00 23 декабря до 12:00 23 декабря' },
      earlier: { day: '2026-12-22', summaryId: testUuid('summary-22') },
    });
    const first = await view(
      kit,
      at({ day: '2026-12-22', summaryId: testUuid('summary-22') }),
    );
    expect(first.data).toMatchObject({
      summary: { span: 'с 5:00 22 декабря до 5:00 23 декабря' },
      later: { summaryId: testUuid('second') },
    });
  });

  it.each([
    ['ни разу не собирали', false],
    ['за год пусто', true],
  ])('итогов нет, %s — сказано, когда ждать', async (_name, ever) => {
    const { kit } = projectsKit();
    kit.ucs.answer(
      ListDaySummariesUcDef,
      ok({ summaries: [], ...(ever ? { upTo: NOW } : {}) }),
    );
    kit.ucs.answer(
      GetSummaryTimeUcDef,
      ok({
        company: PLACE,
        hour: 5,
        timeZone: 'Asia/Oral',
        next: Date.UTC(2026, 11, 24),
      }),
    );
    expect((await view(kit, at())).data).toEqual({
      name: 'Сайт пекарни',
      empty: { ever, next: '5:00 24 декабря' },
    });

    kit.ucs.answer(GetSummaryTimeUcDef, SILENT);
    expect((await view(kit, at())).data).toEqual({
      name: 'Сайт пекарни',
      empty: { ever },
    });
  });

  it('polis молчит — ни итога, ни «ещё не собирали»', async () => {
    const { kit, logger } = projectsKit();
    kit.ucs.answer(ListDaySummariesUcDef, SILENT);
    expect((await view(kit, at())).data).toEqual({ name: 'Сайт пекарни' });
    expect(logger.records).toEqual([]);
  });

  it('с карточки — там же, где «Работы»', async () => {
    const { kit } = projectsKit();
    const shown = names(await view(kit, card));
    expect(shown.indexOf('days')).toBe(shown.indexOf('work') + 1);
    kit.ucs.answer(GetProjectUcDef, SILENT);
    expect(names(await view(kit, card))).not.toContain('days');
  });
});
