import { describe, expect, it } from 'bun:test';
import { GetHistoryUcDef } from '@u7-dev/domain/history/contract';
import { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import { ProjectHistoryScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, type OutputOf, ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import {
  MANAGER,
  NOW,
  POLIS_ID,
  PROJECT_ID,
  projectsKit,
} from '../projects-kit.fixture';

// Записи open-polis → строки «Истории».

type Records = Extract<
  OutputOf<typeof GetHistoryUcDef>,
  { object: 'project' }
>['records'];

const DAY = 24 * 60 * 60_000;
const by = { personId: MANAGER, name: 'Нурлан' };
const words = (text: string) => ({ text, at: NOW });
/** Запись номер `no`: сделана в `no`-й день от начала, последняя — сегодня. */
const head = (no: number, last: number) => ({
  no,
  at: NOW - (last - no) * DAY,
  by,
});

type Created = Extract<Records[number], { kind: 'created' }>;

const CREATED = (last: number): Created => ({
  kind: 'created',
  ...head(1, last),
  name: 'Сайт',
  result: 'Заказы',
  manager: by,
});

/** Та же запись у цели внутри другой. */
const NESTED = (last: number): Created => ({
  ...CREATED(last),
  goal: { projectId: testUuid('сайт'), name: 'Сайт' },
});

const open = async (records: Records, page?: number) => {
  const { kit } = projectsKit();
  kit.ucs.answer(GetHistoryUcDef, ok({ object: 'project', records }));
  const at = ProjectHistoryScreenDef.at({
    projectId: PROJECT_ID,
    ...(page === undefined ? {} : { page }),
  });
  return (await kit.runtime.open(at, RuntimeKit.options({}))).view();
};

describe('«История»', () => {
  it('новые сверху; названо только то, что меняли; снятое — без «стало»', async () => {
    const { data } = await open([
      CREATED(3),
      {
        kind: 'changed',
        ...head(2, 3),
        customer: null,
        due: '2026-05-01',
        reason: words('Делаем себе.'),
        was: { customer: 'Пекарня', due: null },
      },
      {
        kind: 'stageDueMoved',
        ...head(3, 3),
        by: { personId: MANAGER },
        stage: 1,
        due: null,
        reason: words('Не успеваем.'),
        was: { due: '2026-02-01' },
      },
    ]);

    expect(data).toEqual({
      name: 'Сайт пекарни',
      page: 1,
      more: false,
      entries: [
        {
          kind: 'stageDueMoved',
          day: '24 декабря',
          part: '№ 1',
          changes: [{ field: 'due', was: '1 февраля' }],
          said: [{ as: 'reason', text: 'Не успеваем.' }],
        },
        {
          kind: 'changed',
          day: '23 декабря',
          who: 'Нурлан',
          changes: [
            { field: 'customer', was: 'Пекарня' },
            { field: 'due', now: '1 мая' },
          ],
          said: [{ as: 'reason', text: 'Делаем себе.' }],
        },
        {
          kind: 'created',
          day: '22 декабря',
          who: 'Нурлан',
          changes: [],
          said: [],
        },
      ],
    });
  });

  it('проект передали — кому и от кого', async () => {
    const { data } = await open([
      CREATED(2),
      {
        kind: 'changed',
        ...head(2, 2),
        polis: { polisId: testUuid('gis'), name: 'gis-expert' },
        reason: words('Их дело.'),
        was: { polis: { polisId: testUuid('u7'), name: 'u7-dev' } },
      },
    ]);
    expect(data).toMatchObject({
      entries: [
        { changes: [{ field: 'polis', now: 'gis-expert', was: 'u7-dev' }] },
        {},
      ],
    });
  });

  it('принимающего назвали, сняли; проекту дали свой полис', async () => {
    const reason = words('Проверяет заказчик.');
    const aigul = { personId: testUuid('айгуль'), name: 'Айгуль' };
    const saule = { personId: testUuid('сауле'), name: 'Сауле' };
    const team = { polisId: testUuid('команда'), name: 'Команда' };
    const { data } = await open([
      CREATED(5),
      {
        kind: 'acceptorAssigned',
        ...head(2, 5),
        acceptor: aigul,
        reason,
        was: { acceptor: null },
      },
      {
        kind: 'acceptorAssigned',
        ...head(3, 5),
        acceptor: null,
        reason,
        was: { acceptor: aigul },
      },
      {
        kind: 'ownPolisGiven',
        ...head(4, 5),
        ownPolis: team,
        manager: saule,
        reason,
        was: { manager: by },
      },
      {
        kind: 'changed',
        ...head(5, 5),
        polis: team,
        acceptor: null,
        reason,
        was: { polis: { polisId: POLIS_ID, name: 'u7-dev' }, acceptor: aigul },
      },
    ]);

    const said = [{ as: 'reason', text: 'Проверяет заказчик.' }];
    expect(data).toMatchObject({
      entries: [
        {
          changes: [
            { field: 'polis', now: 'Команда', was: 'u7-dev' },
            { field: 'acceptor', was: 'Айгуль' },
          ],
        },
        {
          kind: 'ownPolisGiven',
          changes: [{ field: 'manager', now: 'Сауле', was: 'Нурлан' }],
          said,
        },
        { changes: [{ field: 'acceptor', was: 'Айгуль' }], said },
        { changes: [{ field: 'acceptor', now: 'Айгуль' }], said },
        {},
      ],
    });
  });

  it('записало приложение — вместо человека его имя', async () => {
    const { data } = await open([
      CREATED(2),
      { kind: 'stageStarted', no: 2, at: NOW, app: 'open-school', stage: 1 },
    ]);

    expect(data).toMatchObject({
      entries: [{ who: 'open-school' }, { who: 'Нурлан' }],
    });
  });

  it('записал агент — отметка у любой его записи, у прочих её нет', async () => {
    const agent = true;
    const { data } = await open([
      { ...NESTED(4), agent },
      { kind: 'goalStarted', ...head(2, 4), agent, by: { personId: MANAGER } },
      {
        kind: 'goalSubmitted',
        ...head(3, 4),
        agent,
        ready: words('Платят.'),
        where: words('В корзине.'),
      },
      { kind: 'goalReturned', ...head(4, 4), words: words('Нет чека.') },
    ]);
    const { entries = [] } = v.parse(ProjectHistoryScreenDef.data, data);
    expect(entries.map(({ kind, who, agent }) => [kind, who, agent])).toEqual([
      ['goalReturned', 'Нурлан', undefined],
      ['goalSubmitted', 'Нурлан', true],
      ['goalStarted', undefined, true],
      ['goalAdded', 'Нурлан', true],
    ]);
  });

  it('слова агента исправил человек — отметка у сдачи, у исправления её нет', async () => {
    const { data } = await open([
      NESTED(3),
      {
        kind: 'goalSubmitted',
        ...head(2, 3),
        agent: true,
        ready: words('Платят.'),
        where: words('В корзине.'),
      },
      {
        kind: 'wordsCorrected',
        ...head(3, 3),
        record: 2,
        field: 'where',
        text: 'В корзине.',
        was: { text: 'На сайте.' },
      },
    ]);
    const { entries = [] } = v.parse(ProjectHistoryScreenDef.data, data);
    expect(entries.map(({ kind, agent }) => [kind, agent])).toEqual([
      ['wordsCorrected', undefined],
      ['goalSubmitted', true],
      ['goalAdded', undefined],
    ]);
  });

  it('записало приложение — отметки агента нет', async () => {
    const { data } = await open([
      NESTED(2),
      { kind: 'goalStarted', no: 2, at: NOW, app: 'open-school' },
    ]);
    const { entries = [] } = v.parse(ProjectHistoryScreenDef.data, data);
    expect(entries.map(({ who, agent }) => [who, agent])).toEqual([
      ['open-school', undefined],
      ['Нурлан', undefined],
    ]);
  });

  it('у каждого вида — свои слова; стадия — под именем того дня', async () => {
    const last = 12;
    const of = (no: number) => ({ ...head(no, last), stage: 1 });
    const reason = words('Так надо.');
    const { data } = await open([
      CREATED(last),
      {
        kind: 'managerAssigned',
        ...head(2, last),
        manager: { personId: MANAGER, name: 'Дина' },
        reason,
        was: { manager: by },
      },
      {
        kind: 'stageAdded',
        ...of(3),
        name: 'Оплата',
        result: 'Платят',
        check: 'Оплатить',
      },
      {
        kind: 'stageChanged',
        ...of(4),
        name: 'Касса',
        check: 'Купить',
        reason,
        was: { name: 'Оплата', check: 'Оплатить' },
      },
      { kind: 'stageStarted', ...of(5) },
      {
        kind: 'stageSubmitted',
        ...of(6),
        ready: words('Платят картой.'),
        where: words('В корзине.'),
      },
      { kind: 'stageReturned', ...of(7), words: words('Нет чека.') },
      {
        kind: 'wordsCorrected',
        ...head(8, last),
        record: 7,
        field: 'words',
        text: 'Нет чека.',
        was: { text: 'Нет чка.' },
      },
      {
        kind: 'wordsCorrected',
        ...head(9, last),
        record: 6,
        field: 'where',
        text: 'В корзине.',
        was: { text: 'На сайте.' },
      },
      {
        kind: 'stageAccepted',
        ...of(10),
        words: words('Купили.'),
        customer: 'Пекарня',
      },
      { kind: 'stageSplit', ...of(11), reason },
      { kind: 'stopped', ...head(12, last), reason },
    ]);

    const why = [{ as: 'reason', text: 'Так надо.' }];
    const part = 'Касса';
    expect(data).toMatchObject({
      more: true,
      entries: [
        { kind: 'stopped', said: why },
        { kind: 'stageSplit', part, said: why },
        {
          kind: 'stageAccepted',
          part,
          said: [
            { as: 'words', text: 'Купили.' },
            { as: 'customer', text: 'Пекарня' },
          ],
        },
        {
          kind: 'wordsCorrected',
          part,
          corrected: '18 декабря',
          changes: [{ field: 'where', now: 'В корзине.', was: 'На сайте.' }],
        },
        {
          kind: 'wordsCorrected',
          part,
          corrected: '19 декабря',
          changes: [{ field: 'remark', now: 'Нет чека.', was: 'Нет чка.' }],
        },
        { kind: 'stageReturned', part, said: [{ as: 'remark' }] },
        {
          kind: 'stageSubmitted',
          part,
          said: [
            { as: 'ready', text: 'Платят картой.' },
            { as: 'where', text: 'В корзине.' },
          ],
        },
        { kind: 'stageStarted', part },
        {
          kind: 'stageChanged',
          part: 'Оплата',
          changes: [
            { field: 'name', now: 'Касса', was: 'Оплата' },
            { field: 'check', now: 'Купить', was: 'Оплатить' },
          ],
          said: why,
        },
        { kind: 'stageAdded', part: 'Оплата' },
      ],
    });
  });

  it('у вложенной цели — свои слова: сдали, вернули, приняли', async () => {
    const last = 8;
    const { data } = await open([
      NESTED(last),
      { kind: 'goalStarted', ...head(2, last) },
      {
        kind: 'changed',
        ...head(3, last),
        check: null,
        was: { check: 'Оплатить' },
      },
      {
        kind: 'goalSubmitted',
        ...head(4, last),
        ready: words('Платят картой.'),
        where: words('В корзине.'),
      },
      {
        kind: 'goalReturned',
        ...head(5, last),
        words: words('Нет чека.'),
      },
      {
        kind: 'wordsCorrected',
        ...head(6, last),
        record: 5,
        field: 'words',
        text: 'Нет чека.',
        was: { text: 'Нет чка.' },
      },
      {
        kind: 'wordsCorrected',
        ...head(7, last),
        record: 4,
        field: 'where',
        text: 'В корзине.',
        was: { text: 'На сайте.' },
      },
      {
        kind: 'completed',
        ...head(8, last),
        words: words('Купили.'),
        acceptance: { basis: 'customer', customer: 'Пекарня' },
      },
    ]);

    expect(data).toMatchObject({
      entries: [
        {
          kind: 'goalAccepted',
          said: [
            { as: 'words', text: 'Купили.' },
            { as: 'customer', text: 'Пекарня' },
          ],
        },
        { corrected: '20 декабря', changes: [{ field: 'where' }] },
        { corrected: '21 декабря', changes: [{ field: 'remark' }] },
        { kind: 'goalReturned', said: [{ as: 'remark', text: 'Нет чека.' }] },
        { kind: 'goalSubmitted', said: [{ as: 'ready' }, { as: 'where' }] },
        { kind: 'changed', changes: [{ field: 'check', was: 'Оплатить' }] },
        { kind: 'goalStarted' },
        { kind: 'goalAdded' },
      ],
    });
  });

  it('вложенную закрыло приложение или остановили — не «принята»', async () => {
    const done = await open([
      NESTED(2),
      { kind: 'completed', no: 2, at: NOW, app: 'open-school' },
    ]);
    expect(done.data).toMatchObject({
      entries: [{ kind: 'goalDone', who: 'open-school', said: [] }, {}],
    });

    const stopped = await open([
      NESTED(2),
      { kind: 'stopped', ...head(2, 2), reason: words('Не просили.') },
    ]);
    expect(stopped.data).toMatchObject({
      entries: [{ kind: 'goalStopped', said: [{ as: 'reason' }] }, {}],
    });
  });

  it.each([
    ['цель', NESTED(3), 'goalDone'],
    ['проект', CREATED(3), 'completed'],
  ] as const)(
    '%s закрыло приложение со словами — это не слова приёмки, и исправленные тоже',
    async (_what, created, kind) => {
      const { data } = await open([
        created,
        {
          kind: 'completed',
          no: 2,
          at: NOW,
          app: 'open-school',
          words: words('Влили.'),
        },
        {
          kind: 'wordsCorrected',
          ...head(3, 3),
          record: 2,
          field: 'words',
          text: 'Влили.',
          was: { text: 'Влли.' },
        },
      ]);
      expect(data).toMatchObject({
        entries: [
          { changes: [{ field: 'outcome', now: 'Влили.', was: 'Влли.' }] },
          { kind, said: [{ as: 'outcome', text: 'Влили.' }] },
          {},
        ],
      });
    },
  );

  it('проект выполнен — что приняли, закрывая', async () => {
    const { data } = await open([
      CREATED(2),
      { kind: 'completed', ...head(2, 2), words: words('Сайт работает.') },
    ]);
    expect(data).toMatchObject({
      entries: [
        { kind: 'completed', said: [{ as: 'words', text: 'Сайт работает.' }] },
        { kind: 'created' },
      ],
    });
  });

  it('длинная — страницами: ничего не теряется и не повторяется', async () => {
    const records: Records = [
      CREATED(12),
      ...Array.from({ length: 11 }, (_, i) => ({
        kind: 'stageStarted' as const,
        ...head(i + 2, 12),
        stage: 1,
      })),
    ];
    const first = await open(records);
    expect(first.data).toMatchObject({ more: true });
    expect(first.actions.map(({ name }) => name)).toEqual(['older']);

    const last = await open(records, 2);
    expect(last.data).toMatchObject({ more: false });
    expect(last.actions.map(({ name }) => name)).toEqual(['newer']);

    const days = [first, last].flatMap(({ data }) =>
      v
        .parse(ProjectHistoryScreenDef.data, data)
        .entries?.map(({ day }) => day),
    );
    expect(days).toEqual(
      Array.from({ length: 12 }, (_, i) => `${24 - i} декабря`),
    );

    // Ровно страница: «Раньше» вести некуда.
    expect((await open(records.slice(0, 10))).data).toMatchObject({
      more: false,
    });
  });

  it.each([
    ['историю', GetHistoryUcDef],
    ['проект', GetProjectUcDef],
  ])('не прочитать %s — записей нет, и это не «истории нет»', async (_, uc) => {
    const { kit, logger } = projectsKit();
    kit.ucs.answer(
      GetHistoryUcDef,
      ok({ object: 'project', records: [CREATED(1)] }),
    );
    kit.ucs.answer(
      uc,
      err(
        ErrorDef.serialize(
          CoreErrors.SERVICE_UNAVAILABLE.make({ service: 'projects' }),
        ),
      ),
    );
    const at = ProjectHistoryScreenDef.at({ projectId: PROJECT_ID });
    const { data } = (
      await kit.runtime.open(at, RuntimeKit.options({}))
    ).view();
    expect(data).toEqual({ page: 1, more: false });
    expect(logger.records).toEqual([]);
  });
});
