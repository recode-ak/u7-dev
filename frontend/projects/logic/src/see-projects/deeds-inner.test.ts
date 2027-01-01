import { describe, expect, it } from 'bun:test';
import { DaySummariesScreenDef, type Deeds } from '@u7-dev/ui';
import { testUuid } from 'dmg-core/testing';
import { NOW, PROJECT_ID } from '../projects-kit.fixture';
import {
  COMPANY,
  DAY,
  dayAt,
  END,
  goalOf,
  goalRow,
  OWN,
  type ProjectRow,
  partsAt,
  polisWith,
  press,
  type Said,
  stateOf,
  summaryOf,
} from './company-day.fixture';
import { reportOf, shownReport } from './week.fixture';

// Проект, внутри которого проекты, и счёт записей самой цели: день и неделя.

const STREAM = { polisId: testUuid('stream'), name: 'Весенний поток' };
const inner: ProjectRow = {
  polis: STREAM,
  goalsTotal: 2,
  goals: [goalRow('Расписание', 'submitted')],
  steps: { submitted: 2 },
  outside: { count: 9 },
  blockersTotal: 4,
};
const school: Said = {
  goals: [
    goalRow('Анкеты', 'started'),
    goalRow('Домен', 'started', { current: true }),
  ],
  steps: { started: 2 },
  outside: { count: 3, tasks: { done: 1, open: 2 } },
  topics: [{ topic: 'Набор', text: 'Написали семьям.', at: NOW, count: 2 }],
  blockers: [
    { text: 'нет согласия', polis: OWN, goal: goalOf('Анкеты'), day: DAY },
  ],
  projects: [inner],
  moreProjects: 1,
};
const shown = {
  groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
  current: {
    goals: [{ step: 'started', name: 'Домен' }],
    tasks: { done: 1, left: 2 },
    records: { count: 2, topic: 'Набор', more: 0 },
  },
  blockers: {
    shown: [{ text: 'нет согласия', place: 'Анкеты', said: '22 декабря' }],
    more: 0,
  },
  projects: [
    {
      name: 'Весенний поток',
      groups: [
        { step: 'submitted', goals: [{ name: 'Расписание' }], total: 2 },
      ],
      steps: [{ step: 'submitted', count: 2 }],
      current: { records: { count: 9, more: 0 } },
      blockers: 4,
    },
  ],
  moreProjects: 1,
};
const { polisId } = OWN;
const dayOf = async (deeds: Said, over = {}) => {
  const { kit } = polisWith(summaryOf({ polis: OWN, deeds, ...over }));
  const opened = await dayAt(
    kit,
    'goal' in over ? { projectId: PROJECT_ID } : { polisId },
  );
  const { summary } = opened.data;
  return {
    ...opened,
    deeds: summary?.kind === 'deeds' ? summary.deeds : undefined,
  };
};

describe('проект, внутри которого проекты', () => {
  it('день: своё и внутренние, числа не сложены', async () => {
    const { deeds, names } = await dayOf(school);
    expect(deeds).toEqual(shown as typeof deeds);
    expect(names).toEqual(['earlier', 'projects', 'goals', 'company', 'weeks']);
  });

  it('неделя: то же', async () => {
    const report = await shownReport([reportOf({ deeds: school })], {
      polisId,
    });
    expect(report.deeds).toEqual(shown as typeof report.deeds);
  });

  it('внутри цели — тоже, и строка с `current` не потерялась', async () => {
    const row = {
      polis: COMPANY,
      goal: goalOf('Логин'),
      state: stateOf('started'),
      current: true as const,
      goalsTotal: 0,
    };
    const goal = { projectId: PROJECT_ID, name: 'Школа' };
    const inGoal = await dayOf(
      { state: stateOf('started'), projects: [row] },
      { goal },
    );
    expect(inGoal.deeds).toEqual({
      projects: [{ name: 'Логин', state: { step: 'started' } }],
    });
    const inPolis = await dayOf({ projects: [row] });
    expect(inPolis.deeds).toEqual({
      current: { goals: [{ step: 'started', name: 'Логин' }] },
    });
  });

  it('только проекты — кнопка одна', async () => {
    const { deeds, names } = await dayOf({ projects: [inner] });
    expect(deeds).toEqual({ projects: shown.projects } as typeof deeds);
    expect(names).toEqual(['earlier', 'projects', 'company', 'weeks']);
  });

  it('каждая кнопка — к своему списку, строка — к своему итогу', async () => {
    const { kit } = polisWith(summaryOf({ polis: OWN, deeds: school }));
    const from = DaySummariesScreenDef.at({ polisId });
    const at = { polisId, day: DAY, summaryId: testUuid('company') };
    expect((await press(kit, from, 'projects')).params).toEqual({
      ...at,
      kind: 'projects',
    });
    expect((await press(kit, from, 'goals')).params).toEqual({
      ...at,
      kind: 'goals',
    });
    expect(await partsAt(kit, { ...at, kind: 'projects' })).toMatchObject({
      kind: 'projects',
      parts: [{ id: STREAM.polisId, line: 'Весенний поток', own: true }],
      more: 1,
    });
    const goals = await partsAt(kit, { ...at, kind: 'goals' });
    expect(goals).toMatchObject({ kind: 'goals', to: END });
    expect(goals.parts?.map(({ line }) => line)).toEqual([
      'Анкеты — в работе',
      'Домен — в работе',
    ]);
    expect(goals).not.toHaveProperty('more');
  });
});

describe('сколько записей у самой цели', () => {
  const topics = [{ topic: 'Вид', text: 'Выбрали.', at: NOW, count: 2 }];
  const task = { taskId: testUuid('t'), text: 'Собрать', state: 'done' };
  const tasks = { done: [task], doneTotal: 1, total: 1 };
  const open = {
    open: [{ ...task, state: 'waiting' }],
    doneTotal: 0,
    total: 1,
  };

  type Records = NonNullable<Deeds['records']>;
  const only = (count: number): Records => ({ count, more: 0 });
  /** У места с целями внутри записи — не все, а только его. */
  const here = (count: number): Records => ({ ...only(count), apart: true });

  it.each<[string, Said, Records | undefined]>([
    ['ни закрытых, ни тем', { count: 4 }, only(4)],
    ['есть только открытые', { count: 4, tasks: open }, only(4)],
    ['темы есть — говорят они', { count: 4, topics }, undefined],
    ['закрыта задача, тем нет', { count: 4, tasks }, only(3)],
    [
      'закрыта задача, темы есть — строкой',
      { count: 4, tasks, topics, moreTopics: 2 },
      { count: 3, topic: 'Вид', more: 2 },
    ],
    [
      'закрытых больше, чем видно',
      { count: 9, tasks: { ...tasks, moreDone: 3 }, topics },
      { count: 5, topic: 'Вид', more: 0 },
    ],
    ['кроме закрытых, записей нет', { count: 1, tasks, topics }, undefined],
    ['записей нет', { count: 0 }, undefined],
    ['polis не сказал', { tasks, topics }, undefined],
    [
      'есть вложенные — записанное на неё саму',
      { count: 9, outside: { count: 2 }, steps: { started: 1 } },
      here(2),
    ],
  ])('%s', async (_name, over, records) => {
    const deeds: Said = { state: stateOf('started'), ...over };
    const goal = { projectId: PROJECT_ID, name: 'Форма' };
    const day = (await dayOf(deeds, { goal })).deeds;
    expect(day?.records).toEqual(records);
    const week = await shownReport([reportOf({ deeds })], {
      projectId: PROJECT_ID,
    });
    expect(week.deeds).toEqual(day);
    // Темы разделом — только когда за промежуток ничего не закрыто.
    const sections = over.tasks?.done === undefined ? over.topics : undefined;
    expect(day?.topics?.length).toBe(sections?.length);
  });
});
