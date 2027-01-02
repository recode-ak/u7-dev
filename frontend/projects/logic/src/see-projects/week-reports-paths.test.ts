import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { ListWeeksUcDef } from '@u7-dev/domain/reports/contract';
import {
  DaySummariesScreenDef,
  ReportPartsScreenDef,
  WeekReportsScreenDef,
} from '@u7-dev/ui';
import { CoreErrors, ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import type { Address } from 'dmg-ui';
import * as v from 'valibot';
import { roadOf } from '../deeds-road.fixture';
import { GOAL, POLIS_ID, PROJECT, PROJECT_ID } from '../projects-kit.fixture';
import {
  COMPANY,
  earlier,
  GOAL_ABOVE,
  goalOf,
  goalRow,
  type Kit,
  OUTER,
  OWN,
  POLIS_ABOVE,
  partsAt,
  polisCard,
  press,
  stateOf,
  summaryOf,
} from './company-day.fixture';
import {
  dayInside,
  FROM,
  type Owned,
  type Report,
  reportOf,
  rowsOf,
  TO,
  weekAt,
  weekOf,
  weeksWith,
} from './week.fixture';

// От недели компании до цели и обратно: та же неделя, а не ближайшая другая.

const SILENT = CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' });
const BAKERY = { projectId: PROJECT_ID, name: 'Сайт пекарни' };
const FORM = goalOf('Форма');
const { polisId } = OWN;
const SAME = { day: TO, from: FROM };
const DAYS = { from: '2026-12-07', to: '2026-12-13' };

/** Неделя и соседняя: открыться та не должна. */
const around = (report: Report) => [
  weekOf([{ ...report, ...DAYS, id: testUuid(`${report.id} до`) }], DAYS),
  weekOf([report], { days: [dayInside()] }),
];
const owned = (id: string, report: Report): Owned => ({
  id,
  weeks: around(report),
});
const words = (text: string): Report =>
  reportOf({ made: 'model', words: { text, at: 0 } });
const paramsOf = ({ params }: Address) =>
  v.parse(WeekReportsScreenDef.params, params);
const shown = async (kit: Kit, at: Address) => {
  const { name, week } = (await weekAt(kit, paramsOf(at))).data;
  return `${name} ${week?.words}`;
};
const nested = {
  ...PROJECT,
  ...FORM,
  nested: { ...GOAL, within: [BAKERY] },
};

describe('туда и обратно той же неделей', () => {
  const company = owned(
    POLIS_ID,
    rowsOf([
      { polis: OWN, made: 'deeds', goalsTotal: 1 },
      {
        polis: COMPANY,
        goal: BAKERY,
        made: 'deeds',
        goalsTotal: 1,
        state: stateOf('started'),
      },
    ]),
  );
  const project = reportOf({
    id: testUuid('project'),
    deeds: { goals: [goalRow('Форма', 'started')] },
  });
  const goal = owned(
    FORM.projectId,
    reportOf({ deeds: { state: stateOf('started') } }),
  );
  const start = WeekReportsScreenDef.at({ day: TO });

  it('проект — цель с вложенными', async () => {
    const { kit } = weeksWith([company, owned(PROJECT_ID, project), goal]);
    kit.ucs.answer(GetProjectUcDef, ({ input }) =>
      ok(
        v.parse(v.object({ projectId: v.string() }), input).projectId ===
          PROJECT_ID
          ? PROJECT
          : nested,
      ),
    );
    const list = await press(kit, start, 'projects');
    expect(list.params).toEqual({
      day: TO,
      summaryId: testUuid('week'),
      week: true,
    });
    const inside = await press(kit, list, 'open', { id: PROJECT_ID });
    expect(paramsOf(inside)).toEqual({ projectId: PROJECT_ID, ...SAME });
    expect(await shown(kit, inside)).toBe('Сайт пекарни 14 – 20 декабря');
    const goals = await press(kit, inside, 'goals');
    expect(goals.params).toEqual({
      projectId: PROJECT_ID,
      day: TO,
      summaryId: testUuid('project'),
      week: true,
    });
    const form = await press(kit, goals, 'open', { id: FORM.projectId });
    expect(await shown(kit, form)).toBe('Форма 14 – 20 декабря');
    const back = await press(kit, form, 'project');
    expect(paramsOf(back)).toEqual({ projectId: PROJECT_ID, ...SAME });
    const top = await press(kit, back, 'company');
    expect(paramsOf(top)).toEqual(SAME);
    expect(await shown(kit, top)).toBe('u7-dev 14 – 20 декабря');
  });

  it('проект со своей компанией — по полису', async () => {
    const { kit } = weeksWith([company, owned(polisId, project), goal]);
    const list = await press(kit, start, 'projects');
    const inside = await press(kit, list, 'open', { id: polisId });
    expect(paramsOf(inside)).toEqual({ polisId, ...SAME });
    const { names } = await weekAt(kit, paramsOf(inside));
    expect(names).toEqual(['earlier', 'goals', 'company', 'days']);
    const goals = await press(kit, inside, 'goals');
    const form = await press(kit, goals, 'open', { id: FORM.projectId });
    expect(paramsOf(form)).toEqual({ projectId: FORM.projectId, ...SAME });
    const top = await press(kit, inside, 'company');
    expect(paramsOf(top)).toEqual(SAME);
  });

  it('и проекты, и цели — каждая кнопка к своему списку', async () => {
    const both = reportOf({
      deeds: {
        goals: [goalRow('Форма', 'started')],
        projects: [{ polis: COMPANY, goalsTotal: 0 }],
      },
    });
    const { kit } = weeksWith([owned(polisId, both)]);
    const at = WeekReportsScreenDef.at({ polisId, day: TO });
    for (const kind of ['projects', 'goals'] as const) {
      const list = await press(kit, at, kind);
      const params = v.parse(ReportPartsScreenDef.params, list.params);
      expect(params).toMatchObject({ polisId, kind, week: true });
      expect((await partsAt(kit, params)).kind).toBe(kind);
    }
  });
});

describe('перешли — открыта только та же неделя', () => {
  const other = weekOf([words('Раньше')], DAYS);

  it('её нет — так и сказано, «вверх» осталось', async () => {
    const { kit } = weeksWith([{ id: PROJECT_ID, weeks: [other] }]);
    const { data, names } = await weekAt(kit, {
      projectId: PROJECT_ID,
      ...SAME,
    });
    expect(data).toEqual({
      name: 'Сайт пекарни',
      empty: false,
      missing: '14 – 20 декабря',
      above: { kind: 'company' },
    });
    expect(names).toEqual(['company']);
    expect(
      paramsOf(
        await press(
          kit,
          WeekReportsScreenDef.at({ projectId: PROJECT_ID, ...SAME }),
          'company',
        ),
      ),
    ).toEqual(SAME);
  });

  it('у полиса — его имя; без `from` открывается соседняя, как раньше', async () => {
    const { kit } = weeksWith([{ id: polisId, weeks: [other] }]);
    expect((await weekAt(kit, { polisId, ...SAME })).data).toMatchObject({
      name: 'Сайт пекарни',
      missing: '14 – 20 декабря',
    });
    expect((await weekAt(kit, { polisId, day: TO })).data.week?.words).toBe(
      '7 – 13 декабря',
    );
  });

  it('есть только следующая — её тоже не открываем', async () => {
    const next = { from: '2026-12-21', to: '2026-12-27' };
    const { kit } = weeksWith([
      { id: polisId, weeks: [weekOf([words('Позже')], next)] },
    ]);
    expect((await weekAt(kit, { polisId, ...SAME })).data).toMatchObject({
      missing: '14 – 20 декабря',
    });
  });

  it('назван первый день недели — открыта она', async () => {
    const { kit } = weeksWith([owned(polisId, words('Корзина'))]);
    const { data } = await weekAt(kit, { polisId, day: FROM });
    expect(data.week?.words).toBe('14 – 20 декабря');
  });

  it('открыли не сверху — у недели из дел «вверх» всё равно есть', async () => {
    const { kit } = weeksWith([owned(PROJECT_ID, reportOf({ deeds: {} }))]);
    const { names } = await weekAt(kit, { projectId: PROJECT_ID });
    expect(names).toEqual(['earlier', 'company', 'days']);
  });

  it('итога за месяц нет — в году та же неделя второй раз не стоит', async () => {
    const { kit } = weeksWith([{ id: polisId, weeks: [weekOf([])] }]);
    const { data } = await weekAt(kit, { polisId });
    expect(data.week?.words).toBe('14 – 20 декабря');
    expect(data).not.toHaveProperty('earlier');
  });

  it('polis молчит — не «итога нет»', async () => {
    const { kit } = weeksWith([]);
    kit.ucs.answer(ListWeeksUcDef, SILENT);
    expect((await weekAt(kit, { polisId, ...SAME })).data).toEqual({
      name: 'Сайт пекарни',
      empty: false,
    });
  });

  it('неделя словами: пришли сверху — есть «вверх», иначе как раньше', async () => {
    const { kit } = weeksWith([owned(PROJECT_ID, words('Корзина'))]);
    const projectId = PROJECT_ID;
    expect((await weekAt(kit, { projectId })).names).toEqual([
      'earlier',
      'days',
    ]);
    expect((await weekAt(kit, { projectId, ...SAME })).names).toEqual([
      'earlier',
      'company',
      'days',
    ]);
  });

  it('где стоит цель, не прочлось — «вверх» нет', async () => {
    const { kit } = weeksWith([owned(PROJECT_ID, reportOf({ deeds: {} }))]);
    kit.ucs.answer(GetProjectUcDef, SILENT);
    const { names } = await weekAt(kit, { projectId: PROJECT_ID });
    expect(names).toEqual(['earlier', 'days']);
  });
});

const UP = ['company', 'department', 'project', 'upper'];
/** Кнопки «вверх» на экране: она одна, и слово у неё своё. */
const upNames = async (kit: Kit, whose: Parameters<typeof weekAt>[1]) =>
  (await weekAt(kit, whose)).names.filter((name) => UP.includes(name));

describe('вверх — той же неделей', () => {
  it.each([
    [
      'внутри цели — к ней, какой бы вид ни был у полиса',
      { ...nested, polis: { ...OWN, kind: 'department' } },
      'project',
      { projectId: PROJECT_ID },
    ],
    ...GOAL_ABOVE,
  ] as const)('цель: %s', async (_name, over, kind, to) => {
    const { kit } = weeksWith([owned(PROJECT_ID, reportOf({ deeds: {} }))]);
    kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, ...over }));
    const whose = { projectId: PROJECT_ID };
    expect(await upNames(kit, whose)).toEqual([kind]);
    const at = WeekReportsScreenDef.at(whose);
    expect(paramsOf(await press(kit, at, kind))).toEqual({ ...to, ...SAME });
  });

  it.each(POLIS_ABOVE)('полис: %s', async (_name, over, kind, to) => {
    const { kit } = weeksWith([owned(polisId, reportOf({ deeds: {} }))]);
    kit.ucs.answer(GetPolisUcDef, ok(polisCard(over)));
    expect(await upNames(kit, { polisId })).toEqual([kind]);
    const at = WeekReportsScreenDef.at({ polisId });
    expect(paramsOf(await press(kit, at, kind))).toEqual({ ...to, ...SAME });
  });

  it('полис: карточка не прочлась — к компании, имя — из итогов дней', async () => {
    const day = dayInside({ polis: OWN });
    const { kit } = weeksWith([
      {
        id: polisId,
        weeks: [weekOf([reportOf({ deeds: {} })], { days: [day] })],
      },
    ]);
    kit.ucs.answer(GetPolisUcDef, SILENT);
    expect((await weekAt(kit, { polisId })).data).toMatchObject({
      name: 'Сайт пекарни',
      above: { kind: 'company' },
    });
  });

  it('недели нет — «вверх» ведёт туда же; карточку читаем один раз', async () => {
    const { kit } = weeksWith([]);
    kit.ucs.answer(GetPolisUcDef, ok(polisCard({ parent: OUTER })));
    expect((await weekAt(kit, { polisId, ...SAME })).data).toEqual({
      name: 'Сайт пекарни',
      empty: false,
      missing: '14 – 20 декабря',
      above: { kind: 'upper', polisId: OUTER.polisId },
    });
    const asked = kit.ucs.calls.filter(({ uc }) => uc === 'getPolis');
    expect(asked.map(({ input }) => input)).toEqual([{ polisId }]);
  });
});

describe('чья неделя', () => {
  it('имя компании — у новой; если итогов дней нет, его спрашиваем', async () => {
    const report = rowsOf([], { outside: { count: 1 } });
    const { kit } = weeksWith([owned(POLIS_ID, report)]);
    expect((await weekAt(kit)).data.name).toBe('u7-dev');
    expect(kit.ucs.calls.map(({ uc }) => uc)).not.toContain('getPolis');
    const bare = weeksWith([{ id: polisId, weeks: [weekOf([report])] }]);
    expect((await weekAt(bare.kit, { polisId })).data.name).toBe(
      'Сайт пекарни',
    );
  });

  it('названы оба — проект; листают там же, где стоят, и уже без `from`', async () => {
    const { kit } = weeksWith([
      owned(PROJECT_ID, reportOf({ deeds: {} })),
      owned(polisId, reportOf({ deeds: {} })),
    ]);
    const at = (whose: object) =>
      WeekReportsScreenDef.at({ ...whose, ...SAME });
    expect(
      paramsOf(
        await press(kit, at({ projectId: PROJECT_ID, polisId }), 'earlier'),
      ),
    ).toEqual({ projectId: PROJECT_ID, day: DAYS.to });
    const before = await press(kit, at({ polisId }), 'earlier');
    expect(paramsOf(before)).toEqual({ polisId, day: DAYS.to });
    for (const from of [undefined, DAYS.from]) {
      const there = WeekReportsScreenDef.at({ polisId, day: DAYS.to, from });
      expect(paramsOf(await press(kit, there, 'later'))).toEqual({
        polisId,
        day: FROM,
      });
    }
  });

  it('расписание — только у компании, и когда она названа полисом', async () => {
    const { kit } = weeksWith([
      owned(POLIS_ID, rowsOf([])),
      owned(polisId, rowsOf([])),
    ]);
    expect((await weekAt(kit, { polisId: POLIS_ID })).names).toContain('times');
    expect((await weekAt(kit, { polisId })).names).not.toContain('times');
  });
});

describe('«Текущие»', () => {
  const report = reportOf({ deeds: { outside: { count: 1 } } });

  it('есть в итоге компании — есть и кнопка; у полиса внутри её нет', async () => {
    const { kit } = weeksWith([
      owned(POLIS_ID, report),
      owned(polisId, report),
    ]);
    const { data, names } = await weekAt(kit);
    expect(data.week?.report?.deeds?.current).toBeDefined();
    expect(names).toContain('current');
    expect(
      await roadOf(kit).go(
        { screen: 'u7DevUi/projects/weekReports', params: {} },
        'current',
      ),
    ).toEqual({ screen: 'u7DevUi/projects/currentDeeds', params: {} });
    const inner = await weekAt(kit, { polisId });
    expect(inner.data.week?.report?.deeds?.current).toBeDefined();
    expect(inner.names).not.toContain('current');
  });

  it('в итоге их нет — кнопки нет', async () => {
    const bare = reportOf({ deeds: { projects: [{ polis: OWN }] } });
    const { kit } = weeksWith([owned(POLIS_ID, bare)]);
    const { data, names } = await weekAt(kit);
    expect(data.week?.report?.deeds?.projects).toHaveLength(1);
    expect(names).not.toContain('current');
  });
});

describe('«По дням» и «По неделям»', () => {
  it.each([
    ['компания', {}, POLIS_ID, { polis: COMPANY }],
    ['проект со своей компанией', { polisId }, polisId, { polis: OWN }],
    [
      'цель',
      { projectId: PROJECT_ID },
      PROJECT_ID,
      { polis: COMPANY, goal: BAKERY },
    ],
  ] as const)('%s', async (_name, whose, id, about) => {
    const { kit } = weeksWith(
      [owned(id, reportOf({ deeds: {} }))],
      summaryOf({ ...about, day: TO }),
    );
    const day = await press(
      kit,
      WeekReportsScreenDef.at({ ...whose, ...SAME }),
      'days',
    );
    expect(v.parse(DaySummariesScreenDef.params, day.params)).toEqual({
      ...whose,
      day: TO,
    });
    const week = await press(kit, day, 'weeks');
    expect(paramsOf(week)).toEqual({ ...whose, day: TO });
    expect((await weekAt(kit, paramsOf(week))).data.week?.words).toBe(
      '14 – 20 декабря',
    );
  });
});

describe('список недели', () => {
  const at = { day: TO, summaryId: testUuid('week'), week: true as const };

  it('строки компании — и прежние, слова — о неделе', async () => {
    const { kit } = weeksWith([
      owned(
        POLIS_ID,
        rowsOf(
          [
            { polis: OWN, made: 'list' },
            {
              polis: COMPANY,
              goal: goalOf('Опрос'),
              made: 'deeds',
              state: earlier('done'),
            },
          ],
          { moreRows: 2 },
        ),
      ),
    ]);
    expect(await partsAt(kit, at)).toEqual({
      name: 'u7-dev',
      week: true,
      day: '14 – 20 декабря',
      from: FROM,
      kind: 'projects',
      parts: [
        { id: polisId, line: 'Сайт пекарни', own: true },
        {
          id: goalOf('Опрос').projectId,
          line: 'Опрос — закрыта до этой недели',
        },
      ],
      more: 2,
    });
    expect(kit.ucs.calls.find(({ uc }) => uc === 'listWeeks')?.input).toEqual({
      polisId: POLIS_ID,
      from: TO,
      to: TO,
    });
  });

  it('отчёта нет или внутри пусто — список пуст; polis молчит — списка нет', async () => {
    const { kit } = weeksWith([owned(POLIS_ID, reportOf({ quiet: true }))]);
    expect(await partsAt(kit, at)).toMatchObject({ week: true, parts: [] });
    const gone = await partsAt(kit, { ...at, summaryId: testUuid('other') });
    expect(gone).toEqual({ week: true, day: '20 декабря', parts: [] });
    kit.ucs.answer(ListWeeksUcDef, SILENT);
    expect(await partsAt(kit, at)).toEqual({ week: true, day: '20 декабря' });
  });

  it('всё рассказали приложения: вид прежний, а вниз — той же неделей', async () => {
    const told: NonNullable<Report['rows']> = [
      { polis: OWN, made: 'app', brief: 'Сделали меню.' },
      { polis: COMPANY, goal: FORM, made: 'app', brief: 'Форма готова.' },
    ];
    const story = reportOf({ made: 'app', words: { text: 'Меню.', at: 0 } });
    const { kit } = weeksWith([
      owned(POLIS_ID, rowsOf(told)),
      owned(polisId, story),
    ]);
    const { data, names } = await weekAt(kit);
    expect(names).toEqual(['earlier', 'projects', 'days', 'times']);
    expect(data.week?.report).not.toHaveProperty('deeds');
    expect(data.week?.report?.rows).toHaveLength(2);
    expect(data).not.toHaveProperty('name');
    const list = await press(kit, WeekReportsScreenDef.at({}), 'projects');
    expect(list.params).toEqual(at);
    const inside = await press(kit, list, 'open', { id: polisId });
    expect(paramsOf(inside)).toEqual({ polisId, ...SAME });
    expect((await weekAt(kit, paramsOf(inside))).names).toContain('company');
    // Среди строк есть и прежняя — неделя прежняя.
    const old = { polis: OWN, made: 'list' };
    const mixed = weeksWith([owned(POLIS_ID, rowsOf([...told, old]))]);
    expect((await weekAt(mixed.kit)).names).not.toContain('projects');
  });

  it('прежняя неделя — кнопок вниз нет', async () => {
    const old = { polis: OWN, made: 'list', brief: 'Собрали корзину.' };
    const { kit } = weeksWith([owned(POLIS_ID, rowsOf([old]))]);
    const { data, names } = await weekAt(kit);
    expect(names).toEqual(['earlier', 'days', 'times']);
    expect(data).not.toHaveProperty('name');
    expect(data).not.toHaveProperty('inside');
  });
});
