import { describe, expect, it } from 'bun:test';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import {
  GetSummaryTimeUcDef,
  ListDaySummariesUcDef,
} from '@u7-dev/domain/reports/contract';
import { DaySummariesScreenDef } from '@u7-dev/ui';
import { CoreErrors, ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import type { Address } from 'dmg-ui';
import * as v from 'valibot';
import { GOAL, POLIS_ID, PROJECT, PROJECT_ID } from '../projects-kit.fixture';
import {
  COMPANY,
  DAY,
  dayAt,
  END,
  goalOf,
  goalRow,
  HOUR,
  OWN,
  polisWith,
  press,
  type Summary,
  stateOf,
  summaryOf,
} from './company-day.fixture';

// От итога компании до цели и обратно: тот же день, а не ближайший другой.

const SILENT = CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' });
const BAKERY = { projectId: PROJECT_ID, name: 'Сайт пекарни' };
const FORM = { projectId: GOAL.projectId, name: GOAL.name };

const goalDay = (goal: Summary['goal'], over: Partial<Summary> = {}) =>
  summaryOf({
    id: testUuid(`${goal?.name} ${over.day}`),
    goal,
    deeds: { state: stateOf('started') },
    ...over,
  });
const nested = {
  ...PROJECT,
  ...FORM,
  nested: {
    ...GOAL,
    within: [BAKERY, { projectId: testUuid('deep'), name: 'Заказ' }],
  },
};
const inside = { day: DAY, near: END };
const paramsOf = ({ params }: Address) =>
  v.parse(DaySummariesScreenDef.params, params);

describe('тот же день, ближайший по времени', () => {
  const first = summaryOf({ id: testUuid('first'), to: END - 12 * HOUR });
  const second = summaryOf({ id: testUuid('second') });

  it.each([
    [
      'ближе к первому',
      END - 7 * HOUR,
      'с 5:00 22 декабря до 17:00 22 декабря',
    ],
    [
      'ближе ко второму',
      END - 5 * HOUR,
      'с 5:00 22 декабря до 5:00 23 декабря',
    ],
    ['позже обоих', END + HOUR, 'с 5:00 22 декабря до 5:00 23 декабря'],
  ])('итогов два: %s', async (_name, near, span) => {
    const { kit } = polisWith(first, second);
    const { data } = await dayAt(kit, { day: DAY, near });
    expect(data.summary).toMatchObject({ span });
  });

  it('за день итога нет — так и сказано, другой не открыт', async () => {
    const { kit } = polisWith(
      goalDay(BAKERY, { day: '2026-12-21' }),
      goalDay(BAKERY, { day: '2026-12-23' }),
    );
    const { data, names } = await dayAt(kit, {
      projectId: PROJECT_ID,
      ...inside,
    });
    expect(data).toEqual({
      name: 'Сайт пекарни',
      missing: '22 декабря',
      above: { kind: 'company' },
    });
    expect(names).toEqual(['company', 'weeks']);
  });

  it('чей проект, не прочлось — имя компании за него не выдаём', async () => {
    const { kit } = polisWith();
    kit.ucs.answer(GetProjectUcDef, SILENT);
    const { data } = await dayAt(kit, { projectId: PROJECT_ID, ...inside });
    expect(data).toEqual({ missing: '22 декабря' });
  });

  it('нет и у полиса — имя его, а не компании; ссылка без `near` — как раньше', async () => {
    const { kit } = polisWith(
      summaryOf({ polis: OWN, day: '2026-12-20', words: { text: 'Раньше' } }),
    );
    const { polisId } = OWN;
    expect((await dayAt(kit, { polisId, ...inside })).data).toMatchObject({
      name: 'Сайт пекарни',
      missing: '22 декабря',
    });
    expect((await dayAt(kit, { polisId, day: DAY })).data).toMatchObject({
      summary: { day: '20 декабря' },
    });
    kit.ucs.answer(GetPolisUcDef, SILENT);
    expect((await dayAt(kit, { polisId, ...inside })).data).toMatchObject({
      missing: '22 декабря',
    });
  });

  it('polis молчит или не отдал — не «итога нет»', async () => {
    const { kit } = polisWith();
    kit.ucs.answer(ListDaySummariesUcDef, SILENT);
    const shown = await dayAt(kit, { polisId: OWN.polisId, ...inside });
    expect(shown.data).toEqual({});
  });
});

describe('чей итог', () => {
  it('`polisId` — итоги самого полиса, а не его целей', async () => {
    const { kit } = polisWith(
      summaryOf({ polis: OWN, deeds: { outside: { count: 1 } } }),
      summaryOf({ polis: OWN, goal: FORM, day: '2026-12-23' }),
    );
    const { data, names } = await dayAt(kit, { polisId: OWN.polisId });
    expect(data).toMatchObject({
      name: 'Сайт пекарни',
      iso: DAY,
      above: { kind: 'company' },
    });
    expect(data).not.toHaveProperty('later');
    // Неделю по полису откроет фаза 3, а расписание — только у компании.
    expect(names).toEqual(['earlier', 'company']);
  });

  it('полис ещё без итогов — назван он, а не компания', async () => {
    const { kit } = polisWith();
    kit.ucs.answer(GetSummaryTimeUcDef, SILENT);
    const { data } = await dayAt(kit, { polisId: OWN.polisId });
    expect(data).toMatchObject({ name: 'Сайт пекарни', empty: { ever: true } });
  });

  it('компания ещё без итогов — имя пришло с часом, второй раз не спрашиваем', async () => {
    const { kit } = polisWith();
    kit.ucs.answer(
      GetSummaryTimeUcDef,
      ok({
        company: COMPANY,
        hour: 5,
        timeZone: 'Asia/Oral',
        next: END + 48 * HOUR,
      }),
    );
    expect((await dayAt(kit)).data.name).toBe('u7-dev');
    expect(kit.ucs.calls.map(({ uc }) => uc)).not.toContain('getPolis');
  });

  it('названы и проект, и полис — листаем итоги проекта, и уже без `near`', async () => {
    const { kit } = polisWith(
      goalDay(BAKERY, { day: '2026-12-21' }),
      goalDay(BAKERY),
      goalDay(BAKERY, { day: '2026-12-23' }),
    );
    const from = DaySummariesScreenDef.at({
      projectId: PROJECT_ID,
      polisId: OWN.polisId,
      ...inside,
    });
    for (const [side, day] of [
      ['earlier', '2026-12-21'],
      ['later', '2026-12-23'],
    ] as const) {
      expect(paramsOf(await press(kit, from, side))).toEqual({
        projectId: PROJECT_ID,
        day,
        summaryId: testUuid(`Сайт пекарни ${day}`),
      });
    }
  });

  it('`polisId` самой компании — та же страница компании', async () => {
    const { kit } = polisWith(summaryOf());
    const { names } = await dayAt(kit, { polisId: POLIS_ID });
    expect(names).toEqual(['earlier', 'weeks', 'times']);
  });

  it('листают там же, где стоят', async () => {
    const { polisId } = OWN;
    const { kit } = polisWith(
      summaryOf({ polis: OWN, day: '2026-12-21', id: testUuid('before') }),
      summaryOf({ polis: OWN, to: END + HOUR }),
    );
    const at = DaySummariesScreenDef.at({ polisId });
    const earlier = await press(kit, at, 'earlier');
    expect(paramsOf(earlier)).toEqual({
      polisId,
      day: '2026-12-21',
      summaryId: testUuid('before'),
    });
    expect(paramsOf(await press(kit, earlier, 'later'))).toMatchObject({
      polisId,
      day: DAY,
    });
  });
});

describe('вверх', () => {
  it.each([
    [
      'вложенная — к самой внешней',
      nested,
      { projectId: PROJECT_ID },
      'project',
    ],
    [
      'цель в другом полисе — к нему',
      { ...PROJECT, polis: OWN },
      { polisId: OWN.polisId },
      'project',
    ],
    ['цель прямо в компании — к ней', PROJECT, {}, 'company'],
  ] as const)('%s', async (_name, project, to, kind) => {
    const { kit } = polisWith(goalDay(BAKERY));
    kit.ucs.answer(GetProjectUcDef, ok(project));
    const at = DaySummariesScreenDef.at({ projectId: PROJECT_ID });
    expect((await dayAt(kit, { projectId: PROJECT_ID })).data.above).toEqual({
      kind,
      ...to,
    });
    expect(paramsOf(await press(kit, at, kind))).toEqual({ ...to, ...inside });
  });

  it('где цель стоит, не прочлось — кнопки нет, а имя берём из итога', async () => {
    const { kit } = polisWith(goalDay(FORM));
    kit.ucs.answer(GetProjectUcDef, SILENT);
    const { projectId } = FORM;
    const { data, names } = await dayAt(kit, { projectId });
    expect(names).toEqual(['earlier', 'weeks']);
    expect(data.name).toBe('Форма');
  });

  it('карточка молчит, а итог проекта лежит у его полиса — имя полиса', async () => {
    const { kit } = polisWith();
    kit.ucs.answer(GetProjectUcDef, SILENT);
    kit.ucs.answer(
      ListDaySummariesUcDef,
      ok({ summaries: [summaryOf({ polis: OWN })], upTo: END }),
    );
    const { data } = await dayAt(kit, { projectId: PROJECT_ID });
    expect(data.name).toBe('Сайт пекарни');
  });

  it('итог словами — кнопок не прибавилось; перешли на него — есть «вверх»', async () => {
    const { kit } = polisWith(
      goalDay(BAKERY, { deeds: undefined, words: { text: 'Слова' } }),
    );
    const projectId = PROJECT_ID;
    expect((await dayAt(kit, { projectId })).names).toEqual([
      'earlier',
      'weeks',
    ]);
    expect((await dayAt(kit, { projectId, ...inside })).names).toEqual([
      'earlier',
      'company',
      'weeks',
    ]);
  });
});

describe('вниз', () => {
  const day = (deeds: Summary['deeds'], over: Partial<Summary> = {}) =>
    dayAt(polisWith(summaryOf({ deeds, ...over })).kit);

  it.each([
    ['проекты', { polis: OWN }],
    // Список открывает и их: без кнопки к такой цели отсюда не попасть.
    [
      'одни цели из «Текущих»',
      { polis: COMPANY, goal: FORM, state: stateOf('started'), current: true },
    ],
  ] as const)('есть %s — «Выбрать проект»', async (_name, row) => {
    expect((await day({ projects: [row] })).names).toEqual([
      'earlier',
      'projects',
      'weeks',
      'times',
    ]);
  });

  it('внутри пусто — кнопки нет', async () => {
    expect((await day({ outside: { count: 1 } })).names).not.toContain(
      'projects',
    );
  });

  it('есть цели — «Выбрать цель»', async () => {
    const { kit } = polisWith(
      goalDay(BAKERY, { deeds: { goals: [goalRow('Форма', 'started')] } }),
    );
    const { names } = await dayAt(kit, { projectId: PROJECT_ID });
    expect(names).toEqual(['earlier', 'goals', 'company', 'weeks']);
  });
});

describe('туда и обратно тем же днём', () => {
  /** Вчера и завтра итоги тоже есть: открыться они не должны. */
  const around = (one: Summary): readonly Summary[] => [
    { ...one, id: testUuid(`${one.id}-21`), day: '2026-12-21' },
    one,
    { ...one, id: testUuid(`${one.id}-23`), day: '2026-12-23' },
  ];
  const company = (rows: NonNullable<Summary['deeds']>['projects']) =>
    around(summaryOf({ deeds: { projects: rows } }));
  /** От адреса: «вниз», строка списка. */
  const into = async (
    kit: Parameters<typeof press>[0],
    from: Address,
    list: 'projects' | 'goals',
    id: string,
  ) => press(kit, await press(kit, from, list), 'open', { id });
  const shown = async (kit: Parameters<typeof press>[0], at: Address) => {
    const { name, iso } = (await dayAt(kit, paramsOf(at))).data;
    return `${name} ${iso}`;
  };
  const start = DaySummariesScreenDef.at({
    day: DAY,
    summaryId: testUuid('company'),
  });

  it('проект без своей компании и вложенная цель', async () => {
    const { kit } = polisWith(
      ...company([{ polis: COMPANY, goal: BAKERY, goalsTotal: 1 }]),
      ...around(
        goalDay(BAKERY, { deeds: { goals: [goalRow('Форма', 'started')] } }),
      ),
      ...around(goalDay(FORM)),
    );
    kit.ucs.answer(GetProjectUcDef, ({ input }) =>
      ok(
        v.parse(v.object({ projectId: v.string() }), input).projectId ===
          PROJECT_ID
          ? PROJECT
          : nested,
      ),
    );
    const project = await into(kit, start, 'projects', PROJECT_ID);
    expect(await shown(kit, project)).toBe(`Сайт пекарни ${DAY}`);
    const goal = await into(kit, project, 'goals', goalOf('Форма').projectId);
    expect(paramsOf(goal)).toEqual({
      projectId: goalOf('Форма').projectId,
      ...inside,
    });
    const form = DaySummariesScreenDef.at({
      projectId: FORM.projectId,
      ...inside,
    });
    expect(await shown(kit, form)).toBe(`Форма ${DAY}`);
    const back = await press(kit, form, 'project');
    expect(await shown(kit, back)).toBe(`Сайт пекарни ${DAY}`);
    const top = await press(kit, back, 'company');
    expect(await shown(kit, top)).toBe(`u7-dev ${DAY}`);
  });

  it('проект со своей компанией — по полису', async () => {
    const { kit } = polisWith(
      ...company([{ polis: OWN, goalsTotal: 1 }]),
      ...around(
        summaryOf({
          polis: OWN,
          id: testUuid('own-day'),
          deeds: { goals: [goalRow('Форма', 'started')] },
        }),
      ),
    );
    const project = await into(kit, start, 'projects', OWN.polisId);
    expect(paramsOf(project)).toEqual({ polisId: OWN.polisId, ...inside });
    expect(await shown(kit, project)).toBe(`Сайт пекарни ${DAY}`);
    const goal = await into(kit, project, 'goals', goalOf('Форма').projectId);
    expect(paramsOf(goal)).toMatchObject({ day: DAY, near: END });
    const top = await press(kit, project, 'company');
    expect(await shown(kit, top)).toBe(`u7-dev ${DAY}`);
  });
});
