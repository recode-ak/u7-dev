import { describe, expect, it } from 'bun:test';
import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import { ReportPartsScreenDef } from '@u7-dev/ui';
import { CoreErrors } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import { PROJECT_ID } from '../projects-kit.fixture';
import {
  COMPANY,
  DAY,
  END,
  earlier,
  goalOf,
  goalRow,
  OWN,
  partsAt,
  polisWith,
  press,
  stateOf,
  summaryOf,
} from './company-day.fixture';

// «Выбрать проект» и «Выбрать цель»: строки того же итога, что был на экране.

const at = { day: DAY, summaryId: testUuid('company') };

describe('из чего итог', () => {
  it('проекты компании и цели её «Текущих»: имя, у цели — и состояние', async () => {
    const { kit } = polisWith(
      summaryOf({
        deeds: {
          projects: [
            { polis: OWN, goalsTotal: 0 },
            {
              polis: COMPANY,
              goal: goalOf('Карта'),
              state: stateOf('started'),
            },
            { polis: COMPANY, goal: goalOf('Опрос'), state: earlier('done') },
            {
              polis: COMPANY,
              goal: goalOf('Логин'),
              state: stateOf('paused'),
              current: true,
            },
          ],
          moreProjects: 2,
        },
      }),
    );
    expect(await partsAt(kit, at)).toEqual({
      name: 'u7-dev',
      day: '22 декабря',
      to: END,
      kind: 'projects',
      parts: [
        { id: OWN.polisId, line: 'Сайт пекарни', own: true },
        { id: goalOf('Карта').projectId, line: 'Карта — в работе' },
        { id: goalOf('Опрос').projectId, line: 'Опрос — закрыта до этого дня' },
        { id: goalOf('Логин').projectId, line: 'Логин' },
      ],
      more: 2,
    });
  });

  it('строка ведёт к цели или к полису, за тот же день', async () => {
    const { kit } = polisWith(
      summaryOf({
        deeds: {
          projects: [{ polis: OWN }, { polis: COMPANY, goal: goalOf('Карта') }],
        },
      }),
    );
    const list = ReportPartsScreenDef.at(at);
    const to = { day: DAY, near: END };
    expect(
      (await press(kit, list, 'open', { id: OWN.polisId })).params,
    ).toEqual({ polisId: OWN.polisId, ...to });
    const { projectId } = goalOf('Карта');
    expect((await press(kit, list, 'open', { id: projectId })).params).toEqual({
      projectId,
      ...to,
    });
  });

  it('цели проекта, и из «Текущих»; длинное имя короче, состояние цело', async () => {
    const long = 'и'.repeat(70);
    // Ровно 64 знака вместе с « — в работе».
    const exact = 'и'.repeat(53);
    const { kit } = polisWith(
      summaryOf({
        goal: { projectId: PROJECT_ID, name: 'Сайт пекарни' },
        deeds: {
          goals: [
            goalRow(long, 'submitted'),
            goalRow('Переезд', 'started', { current: true }),
            goalRow(exact, 'started'),
          ],
        },
      }),
    );
    const { name, kind, parts, more } = await partsAt(kit, {
      projectId: PROJECT_ID,
      ...at,
    });
    expect({ name, kind, more }).toEqual({
      name: 'Сайт пекарни',
      kind: 'goals',
      more: undefined,
    });
    expect(parts?.map(({ line }) => line)).toEqual([
      `${'и'.repeat(48)}… — ждёт приёмки`,
      'Переезд — в работе',
      `${exact} — в работе`,
    ]);
  });

  it('по полису — его собственный итог', async () => {
    const { kit } = polisWith(
      summaryOf({
        polis: OWN,
        deeds: { goals: [goalRow('Форма', 'started')] },
      }),
    );
    const found = await partsAt(kit, { polisId: OWN.polisId, ...at });
    expect(found).toMatchObject({ name: 'Сайт пекарни', kind: 'goals' });
  });

  it('читаем один день', async () => {
    const { kit } = polisWith(summaryOf());
    await partsAt(kit, at);
    expect(kit.ucs.calls).toEqual([
      expect.objectContaining({
        uc: 'listDaySummaries',
        input: { polisId: COMPANY.polisId, from: DAY, to: DAY },
      }),
    ]);
  });

  it('такого итога нет или внутри пусто — список пуст; polis молчит — списка нет', async () => {
    const { kit } = polisWith(summaryOf());
    expect(await partsAt(kit, at)).toEqual({
      name: 'u7-dev',
      day: '22 декабря',
      to: END,
      parts: [],
    });
    expect(await partsAt(kit, { ...at, summaryId: testUuid('other') })).toEqual(
      { day: '22 декабря', parts: [] },
    );
    kit.ucs.answer(
      ListDaySummariesUcDef,
      CoreErrors.SERVICE_UNAVAILABLE.err({ service: 'polis' }),
    );
    expect(await partsAt(kit, at)).toEqual({ day: '22 декабря' });
  });
});
