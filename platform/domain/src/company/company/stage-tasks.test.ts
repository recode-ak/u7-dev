import { describe, expect, it } from 'bun:test';
import type { GetProjectUcDef } from '@u7-dev/domain/projects/contract';
import type { OutputOf } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import { isStageTaskDone, stageTasks } from './stage-tasks';

// Кого какая стадия ждёт: список для сверки с open-polis.

type Project = OutputOf<typeof GetProjectUcDef>;
type Stage = Project['stages'][number];

const LEADER = testUuid('nurbolat');
const MANAGER = testUuid('nurlan');
const CUSTOMER = testUuid('saule');
const COMPANY = testUuid('u7-dev');
const PROJECT = testUuid('bakery');
const SUBMITTED_AT = Date.UTC(2026, 11, 26);
const RETURNED_AT = Date.UTC(2026, 11, 27);

const stage = (n: number, more: Partial<Stage>): Stage => ({
  stage: n,
  name: `Стадия ${n}`,
  result: 'Обещали.',
  check: 'Открыть.',
  state: 'next',
  ...more,
});
const submitted = (n: number, name = `Стадия ${n}`) =>
  stage(n, {
    name,
    state: 'submitted',
    submission: {
      by: { personId: MANAGER },
      at: SUBMITTED_AT,
      ready: { text: 'Готово.', at: SUBMITTED_AT },
      where: { text: 'В боте.', at: SUBMITTED_AT },
    },
  });
const returned = (n: number, by: string, more: Partial<Stage> = {}) =>
  stage(n, {
    state: 'started',
    returned: {
      by: { personId: by },
      at: RETURNED_AT,
      times: 1,
      words: { text: 'Нет фото.', at: RETURNED_AT },
      basis: 'own',
    },
    ...more,
  });
const project = (stages: Stage[], more: Partial<Project> = {}): Project => ({
  projectId: PROJECT,
  polis: { polisId: COMPANY, name: 'u7-dev' },
  name: 'Сайт пекарни',
  result: 'Заказы приходят с сайта.',
  manager: { personId: MANAGER },
  managerLeft: false,
  state: 'open',
  dueMoves: 0,
  progress: {
    accepted: 0,
    total: 0,
    submitted: 0,
    started: 0,
    addedAfterStart: 0,
    removed: 0,
    split: 0,
    dueMoves: 0,
  },
  since: Date.UTC(2026, 11, 24),
  stages,
  dropped: [],
  ...more,
});
const of = (one: Project) => stageTasks(one, { leaderId: LEADER });

describe('«Принять»', () => {
  it('стадия сдана — координатору, ждёт со дня сдачи; место — компания', () => {
    expect(of(project([stage(1, {}), submitted(2)]))).toEqual({
      accept: [
        {
          key: `${PROJECT}:2`,
          text: 'Прими стадию «Стадия 2»',
          refs: { projectId: PROJECT, stage: '2' },
          personIds: [LEADER],
          polisId: COMPANY,
          since: SUBMITTED_AT,
        },
      ],
      rework: [],
    });
  });

  it('назван принимающий — только ему', () => {
    const { accept } = of(
      project([submitted(1)], { acceptor: { personId: CUSTOMER } }),
    );
    expect(accept.map((one) => one.personIds)).toEqual([[CUSTOMER]]);
  });

  it('у проекта своя команда — без принимающего решает она, не мы', () => {
    const own = { ownPolisId: testUuid('bakery-team') };
    expect(of(project([submitted(1)], own)).accept).toEqual([]);
    const named = { ...own, acceptor: { personId: CUSTOMER } };
    expect(of(project([submitted(1)], named)).accept).toHaveLength(1);
  });

  it('длинное имя стадии укорочено: предел open-polis — 500 знаков', () => {
    const { accept } = of(project([submitted(1, 'я'.repeat(500))]));
    const text = accept[0]?.text ?? '';
    expect(text.length).toBeLessThanOrEqual(500);
    expect(text).toEndWith('…»');
  });
});

describe('«Доделать»', () => {
  it('вернул координатор — тому, кто ведёт, со дня возврата', () => {
    expect(of(project([returned(3, LEADER)]))).toEqual({
      accept: [],
      rework: [
        {
          key: `${PROJECT}:3`,
          text: 'Доделай стадию «Стадия 3»',
          refs: { projectId: PROJECT, stage: '3' },
          personIds: [MANAGER],
          polisId: COMPANY,
          since: RETURNED_AT,
        },
      ],
    });
  });

  it('вернул сам себе — задачи нет', () => {
    expect(of(project([returned(1, MANAGER)])).rework).toEqual([]);
  });

  it('тот, кто вёл, вышел из компании — доделывать некому', () => {
    const left = { managerLeft: true };
    expect(of(project([returned(1, LEADER)], left)).rework).toEqual([]);
  });

  it('сдали снова или приняли — задачи нет', () => {
    const again = returned(1, LEADER, { state: 'submitted' });
    const accepted = returned(2, LEADER, { state: 'accepted' });
    expect(of(project([again, accepted])).rework).toEqual([]);
  });
});

it('проект закрыт — никто ничего не ждёт', () => {
  const closed = project([submitted(1), returned(2, LEADER)], {
    state: 'stopped',
  });
  expect(of(closed)).toEqual({ accept: [], rework: [] });
});

describe('дело сделано', () => {
  const task = (stage: number, since: number) => ({
    refs: { projectId: PROJECT, stage: String(stage) },
    since,
  });
  const done = (kind: 'accept' | 'rework', one: Project, since: number) =>
    isStageTaskDone(kind, one, task(1, since));
  const accepted = stage(1, { state: 'accepted' });

  it('«Принять»: приняли или вернули; ждёт той же сдачи — нет', () => {
    expect(done('accept', project([submitted(1)]), SUBMITTED_AT)).toBe(false);
    expect(done('accept', project([accepted]), SUBMITTED_AT)).toBe(true);
    const back = project([returned(1, LEADER)]);
    expect(done('accept', back, SUBMITTED_AT)).toBe(true);
  });

  it('«Доделать»: сдали или приняли; ждёт после того же возврата — нет', () => {
    const back = project([returned(1, LEADER)]);
    expect(done('rework', back, RETURNED_AT)).toBe(false);
    expect(done('rework', project([submitted(1)]), RETURNED_AT)).toBe(true);
    expect(done('rework', project([accepted]), RETURNED_AT)).toBe(true);
  });

  it('задача о прошлой сдаче или прошлом возврате — сделана: нужна новая', () => {
    const [again, back] = [submitted(1), returned(1, LEADER)];
    expect(done('accept', project([again]), SUBMITTED_AT - 1)).toBe(true);
    expect(done('rework', project([back]), RETURNED_AT - 1)).toBe(true);
  });

  it('стадию убрали или проект остановили — не сделано', () => {
    expect(done('accept', project([]), SUBMITTED_AT)).toBe(false);
    const stopped = project([submitted(1)], { state: 'stopped' });
    expect(done('accept', stopped, SUBMITTED_AT)).toBe(false);
  });

  it('проект закрыли, но стадию приняли — сделано', () => {
    const completed = project([accepted], { state: 'completed' });
    expect(done('accept', completed, SUBMITTED_AT)).toBe(true);
  });
});
