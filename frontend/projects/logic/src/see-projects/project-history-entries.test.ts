import { describe, expect, it } from 'bun:test';
import {
  GetProjectHistoryUcDef,
  GetProjectUcDef,
} from '@u7-dev/domain/projects/contract';
import { ProjectHistoryScreenDef } from '@u7-dev/ui';
import { CoreErrors, ErrorDef, err, type OutputOf, ok } from 'dmg-core';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import {
  MANAGER,
  NOW,
  PROJECT,
  PROJECT_ID,
  projectsKit,
} from '../projects-kit.fixture';

// Записи open-polis → строки «Истории».

type Records = OutputOf<typeof GetProjectHistoryUcDef>['records'];

const DAY = 24 * 60 * 60_000;
const by = { personId: MANAGER, name: 'Нурлан' };
const words = (text: string) => ({ text, at: NOW });
/** Запись номер `no`: сделана в `no`-й день от начала, последняя — сегодня. */
const head = (no: number, last: number) => ({
  no,
  at: NOW - (last - no) * DAY,
  by,
});

const CREATED = (last: number): Records[number] => ({
  kind: 'created',
  ...head(1, last),
  name: 'Сайт',
  result: 'Заказы',
  manager: by,
});

const open = async (records: Records, page?: number) => {
  const { kit } = projectsKit();
  kit.ucs.answer(GetProjectHistoryUcDef, ok({ records }));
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
          about: 'Форма',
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

  it('ушедшая часть — по имени; исправленные слова — с днём той записи', async () => {
    const { kit } = projectsKit();
    kit.ucs.answer(
      GetProjectUcDef,
      ok({
        ...PROJECT,
        dropped: [
          {
            stage: 2,
            name: 'Скидки',
            result: 'Скидка',
            check: 'Купить',
            state: 'removed',
            by,
            at: NOW,
            reason: words('Не просили.'),
          },
        ],
      }),
    );
    kit.ucs.answer(
      GetProjectHistoryUcDef,
      ok({
        records: [
          CREATED(3),
          {
            kind: 'stageRemoved',
            ...head(2, 3),
            stage: 2,
            reason: words('Не просили.'),
          },
          {
            kind: 'wordsCorrected',
            ...head(3, 3),
            record: 2,
            field: 'reason',
            text: 'Не просили.',
            was: { text: 'Непросили' },
          },
        ],
      }),
    );
    const at = ProjectHistoryScreenDef.at({ projectId: PROJECT_ID });
    const { data } = (
      await kit.runtime.open(at, RuntimeKit.options({}))
    ).view();

    expect(data).toMatchObject({
      entries: [
        {
          kind: 'wordsCorrected',
          about: '23 декабря',
          changes: [{ field: 'words', now: 'Не просили.', was: 'Непросили' }],
        },
        { kind: 'stageRemoved', about: 'Скидки' },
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
    expect(last.data).toMatchObject({
      more: false,
      entries: [{ kind: 'stageStarted' }, { kind: 'created' }],
    });
    expect(last.actions.map(({ name }) => name)).toEqual(['newer']);

    // Ровно страница: «Раньше» вести некуда.
    expect((await open(records.slice(0, 10))).data).toMatchObject({
      more: false,
    });
  });

  it('open-polis молчит — записей нет, и это не «истории нет»', async () => {
    const { kit, logger } = projectsKit();
    kit.ucs.answer(
      GetProjectHistoryUcDef,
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
