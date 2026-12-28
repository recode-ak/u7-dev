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
  ProjectCardScreenDef,
  ProjectListScreenDef,
  ProjectWorkScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  GOAL,
  MANAGER,
  NOW,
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
        input: { projectId: PROJECT_ID, ...span },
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

  it('молчит только работа — имя проекта остаётся', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(GetProjectWorkUcDef, SILENT);

    const { data } = await view(kit, week);

    expect(data).toEqual({ period: 'week', name: 'Сайт пекарни' });
  });
});
