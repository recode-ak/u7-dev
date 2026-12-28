import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { type AwaitingGoal, goalTasks, isGoalTaskDone } from './goal-tasks';

// Кого какая цель ждёт: список для сверки с open-polis.

const LEADER = { personId: testUuid('nurbolat') };
const MANAGER = { personId: testUuid('nurlan') };
const COMPANY = testUuid('u7-dev');
const FORM = testUuid('form');
const SUBMITTED_AT = Date.UTC(2026, 11, 26);
const RETURNED_AT = Date.UTC(2026, 11, 27);

const said = (at: number) => ({ text: 'Слова.', at });
const submission = {
  by: MANAGER,
  at: SUBMITTED_AT,
  ready: said(SUBMITTED_AT),
  where: said(SUBMITTED_AT),
};
const returnedBy = (by: typeof MANAGER) => ({
  by,
  at: RETURNED_AT,
  times: 1,
  words: said(RETURNED_AT),
});

const goal = (more: Partial<AwaitingGoal>): AwaitingGoal => ({
  projectId: FORM,
  name: 'Форма заказа',
  manager: MANAGER,
  managerLeft: false,
  acceptors: [LEADER],
  state: 'open',
  step: 'next',
  ...more,
});
const submitted = (more: Partial<AwaitingGoal> = {}) =>
  goal({ step: 'submitted', submission, ...more });
const returned = (more: Partial<AwaitingGoal> = {}) =>
  goal({
    step: 'started',
    submission,
    returned: returnedBy(LEADER),
    ...more,
  });
const of = (...goals: AwaitingGoal[]) => goalTasks(goals, { polisId: COMPANY });

describe('«Принять»', () => {
  it('цель сдана — тем, кто вправе, со дня сдачи; место — компания', () => {
    expect(of(goal({}), submitted())).toEqual({
      accept: [
        {
          key: FORM,
          text: 'Прими цель «Форма заказа»',
          refs: { projectId: FORM },
          personIds: [LEADER.personId],
          polisId: COMPANY,
          since: SUBMITTED_AT,
        },
      ],
      rework: [],
    });
  });

  it('принимающий ушёл — принять некому, задачи нет', () => {
    expect(of(submitted({ acceptors: [] })).accept).toEqual([]);
  });

  it('длинное имя укорочено: предел open-polis — 500 знаков', () => {
    const text = of(submitted({ name: 'я'.repeat(500) })).accept[0]?.text ?? '';
    expect(text.length).toBeLessThanOrEqual(500);
    expect(text).toEndWith('…»');
  });
});

describe('«Доделать»', () => {
  it('вернули — тому, кто ведёт, со дня возврата', () => {
    expect(of(returned())).toEqual({
      accept: [],
      rework: [
        {
          key: FORM,
          text: 'Доделай цель «Форма заказа»',
          refs: { projectId: FORM },
          personIds: [MANAGER.personId],
          polisId: COMPANY,
          since: RETURNED_AT,
        },
      ],
    });
  });

  it('вернул сам себе или вышел из компании — задачи нет', () => {
    const himself = returnedBy(MANAGER);
    expect(of(returned({ returned: himself })).rework).toEqual([]);
    expect(of(returned({ managerLeft: true })).rework).toEqual([]);
  });

  it('сдали снова — ждёт приёмки, а не доделки', () => {
    const again = of(returned({ step: 'submitted' }));
    expect([again.accept.length, again.rework.length]).toEqual([1, 0]);
  });
});

it('цель остановлена на полпути — никто ничего не ждёт', () => {
  const state = 'stopped' as const;
  expect(of(submitted({ state }), returned({ state }))).toEqual({
    accept: [],
    rework: [],
  });
});

describe('дело сделано', () => {
  const accepted = goal({ state: 'completed', step: 'accepted' });

  it('«Принять»: приняли или вернули; ждёт той же сдачи — нет', () => {
    expect(isGoalTaskDone('accept', submitted(), SUBMITTED_AT)).toBe(false);
    expect(isGoalTaskDone('accept', accepted, SUBMITTED_AT)).toBe(true);
    expect(isGoalTaskDone('accept', returned(), SUBMITTED_AT)).toBe(true);
  });

  it('«Доделать»: сдали или приняли; ждёт после того же возврата — нет', () => {
    expect(isGoalTaskDone('rework', returned(), RETURNED_AT)).toBe(false);
    expect(isGoalTaskDone('rework', submitted(), RETURNED_AT)).toBe(true);
    expect(isGoalTaskDone('rework', accepted, RETURNED_AT)).toBe(true);
  });

  it('задача о прошлой сдаче или прошлом возврате — сделана: нужна новая', () => {
    expect(isGoalTaskDone('accept', submitted(), SUBMITTED_AT - 1)).toBe(true);
    expect(isGoalTaskDone('rework', returned(), RETURNED_AT - 1)).toBe(true);
  });

  it('остановили или закрыло приложение — не сделано', () => {
    const stopped = submitted({ state: 'stopped' });
    const byApp = submitted({ state: 'completed', step: 'done' });
    for (const kind of ['accept', 'rework'] as const) {
      expect(isGoalTaskDone(kind, stopped, SUBMITTED_AT)).toBe(false);
      expect(isGoalTaskDone(kind, byApp, SUBMITTED_AT)).toBe(false);
    }
  });
});
