import { describe, expect, it } from 'bun:test';
import { ListDaySummariesUcDef } from '@u7-dev/domain/reports/contract';
import { DaySummariesScreenDef } from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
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

// Итог из дел — через экран: что из ответа polis доходит до текста и чего нет.

type Summary = OutputOf<typeof ListDaySummariesUcDef>['summaries'][number];
type Deeds = NonNullable<Summary['deeds']>;
type GoalRow = NonNullable<Deeds['goals']>[number];
type Task = NonNullable<NonNullable<Deeds['tasks']>['open']>[number];

const PLACE = { polisId: POLIS_ID, name: 'u7-dev' };
const OWN = { polisId: testUuid('own'), name: 'Сайт пекарни' };
const ABOUT = { projectId: PROJECT_ID, name: 'Сайт пекарни' };
const DANIYAR = { personId: testUuid('daniyar'), name: 'Данияр' };
const OLGA = { personId: MANAGER, name: 'Ольга' };

const summary = (over: Partial<Summary>): Summary => ({
  id: testUuid('summary'),
  polis: PLACE,
  goal: ABOUT,
  day: '2026-12-22',
  from: Date.UTC(2026, 11, 22),
  to: Date.UTC(2026, 11, 23),
  timeZone: 'Asia/Oral',
  made: 'deeds',
  missed: 0,
  ...over,
});
const goal = (name: string) => ({ projectId: testUuid(name), name });
const state = (step: string, people?: readonly (typeof OLGA)[]) => ({
  step,
  at: NOW,
  ...(people && { people: [...people] }),
});
const row = (
  name: string,
  step: string,
  over: Partial<GoalRow> = {},
): GoalRow => ({ goal: goal(name), state: state(step), count: 1, ...over });
/** Закрыта до этого дня, а записи за него есть. */
const before = (step: string): Partial<GoalRow> => ({
  state: { ...state(step), earlier: true },
});
const task = (text: string, over: Partial<Task>): Task => ({
  taskId: testUuid(text),
  text,
  state: 'waiting',
  ...over,
});

const open = async (one: Summary, reader?: string) => {
  const { kit } = projectsKit();
  kit.ucs.answer(ListDaySummariesUcDef, ok({ summaries: [one], upTo: NOW }));
  const screen = await kit.runtime.open(
    DaySummariesScreenDef.at({ projectId: PROJECT_ID }),
    RuntimeKit.options(
      reader === undefined
        ? {}
        : { subject: { uuid: reader, hasRole: () => false } },
    ),
  );
  return v.parse(DaySummariesScreenDef.data, screen.view().data).summary;
};
/** Только дела: у проекта со своей компанией итог лежит у неё, без `goal`. */
const shown = async (deeds: Deeds, over: Partial<Summary> = {}) => {
  const found = await open(summary({ deeds, ...over }));
  if (found?.kind !== 'deeds') throw new Error(`не дела: ${found?.kind}`);
  return found.deeds;
};
const ofProject = (deeds: Deeds) =>
  shown(deeds, { polis: OWN, goal: undefined });

describe('чем собран итог', () => {
  const deeds: Deeds = { state: state('started') };

  it('из дел — без пометки о пересказе', async () => {
    expect(await open(summary({ deeds }))).toEqual({
      kind: 'deeds',
      day: '22 декабря',
      missed: 0,
      deeds: { state: { step: 'started' } },
    });
  });

  it('ни слов, ни дел — данных нет, а срок и опоздавшие записи известны', async () => {
    const made = summary({
      made: 'none',
      missed: 2,
      standing: { due: '2026-12-31' },
    });
    expect(await open(made)).toEqual({
      kind: 'none',
      day: '22 декабря',
      due: '31 декабря',
      missed: 2,
    });
  });

  it('незнакомый `made` — показываем то, что пришло', async () => {
    expect(await open(summary({ made: 'завтрашнее', deeds }))).toMatchObject({
      kind: 'deeds',
    });
    expect(
      await open(summary({ made: 'завтрашнее', words: { text: 'Слова' } })),
    ).toMatchObject({ kind: 'words', text: 'Слова', made: 'retold' });
  });
});

describe('состояние цели', () => {
  const of = (step: string) =>
    summary({ deeds: { state: state(step, [OLGA]) } });

  it.each([
    ['принимает читатель', 'submitted', OLGA.personId, true],
    ['принимает другой', 'submitted', DANIYAR.personId, undefined],
    ['читатель не назвался', 'submitted', undefined, undefined],
    ['уже принята им же', 'accepted', OLGA.personId, undefined],
  ])('%s', async (_name, step, reader, yours) => {
    expect(await open(of(step), reader)).toHaveProperty('deeds.state', {
      step,
      ...(yours && { yours }),
      people: [{ name: 'Ольга' }],
    });
  });

  it('незнакомое — экран открыт, состояние не названо', async () => {
    const deeds: Deeds = {
      state: state('paused'),
      topics: [{ text: 'Отложили', at: NOW, count: 1 }],
    };
    expect(await shown(deeds)).toEqual({ topics: [{ text: 'Отложили' }] });
  });

  it.each([
    ['started', '31 декабря'],
    ['paused', '31 декабря'],
    ['accepted', undefined],
    ['done', undefined],
    ['stopped', undefined],
  ])('срок говорят, пока цель открыта: %s', async (step, due) => {
    const said = await open(
      summary({
        deeds: { state: state(step) },
        standing: { due: '2026-12-31' },
      }),
    );
    expect(said).toMatchObject({ kind: 'deeds' });
    expect(said?.due).toBe(due);
  });
});

describe('цель, закрытая раньше', () => {
  const of = (step: string) =>
    summary({
      deeds: { state: { ...state(step, [OLGA]), earlier: true } },
      standing: { due: '2026-12-31' },
    });

  it.each(['accepted', 'done', 'stopped'] as const)(
    'состояние — с пометкой «раньше», срока нет: %s',
    async (step) => {
      const said = await open(of(step));
      expect(said).toHaveProperty('deeds.state', {
        step,
        earlier: true,
        people: [{ name: 'Ольга' }],
      });
      expect(said?.due).toBeUndefined();
    },
  );

  it('состояние незнакомое — известно, что закрыта раньше', async () => {
    const said = await open(of('archived'));
    expect(said).toHaveProperty('deeds.state.earlier', true);
    expect(said).not.toHaveProperty('deeds.state.step');
    expect(said?.due).toBeUndefined();
  });
});

describe('задачи и темы цели', () => {
  const topics: Deeds['topics'] = [
    {
      topic: 'Карта',
      text: 'Убрали стрелку',
      at: NOW,
      count: 4,
      people: [DANIYAR, { personId: testUuid('nameless') }],
    },
    { text: 'Без темы', at: NOW, count: 1 },
  ];

  it('кто ведёт и кто закрыл: агент важнее состояния и человека', async () => {
    const { tasks } = await shown({
      state: state('started'),
      tasks: {
        doneTotal: 3,
        total: 14,
        done: [
          task('сам', { state: 'done', person: DANIYAR }),
          task('агентом', { state: 'done', agent: true, person: DANIYAR }),
          task('приложением', { state: 'done' }),
        ],
        open: [
          task('ничья', { state: 'waiting' }),
          task('у агента', { state: 'waiting', agent: true }),
          task('у человека', { state: 'active', person: DANIYAR }),
          task('у приложения', { state: 'open' }),
          task('завтрашняя', { state: 'frozen' }),
        ],
        moreDone: 1,
        moreOpen: 6,
      },
    });
    expect(tasks).toEqual({
      done: [
        { text: 'сам', by: 'person', name: 'Данияр' },
        { text: 'агентом', by: 'agent', name: 'Данияр' },
        { text: 'приложением', by: 'app' },
      ],
      moreDone: 1,
      open: [
        { text: 'ничья', by: 'nobody' },
        { text: 'у агента', by: 'agent' },
        { text: 'у человека', by: 'person', name: 'Данияр' },
        { text: 'у приложения', by: 'app' },
        { text: 'завтрашняя' },
      ],
      left: 11,
    });
  });

  it('открытых нет — видны сделанные за день, об оставшихся ни слова', async () => {
    const done = [task('сам', { state: 'done', person: DANIYAR })];
    const said = await shown({
      state: state('started'),
      tasks: { doneTotal: 1, total: 1, done },
      topics,
    });
    expect(said).toEqual({
      state: { step: 'started' },
      tasks: { done: [{ text: 'сам', by: 'person', name: 'Данияр' }] },
    });
  });

  it('задач нет — темы: чьи записи и сколько ещё', async () => {
    const deeds = { state: state('started'), topics, moreTopics: 2 };
    expect(await shown(deeds)).toEqual({
      state: { step: 'started' },
      topics: [
        {
          topic: 'Карта',
          text: 'Убрали стрелку',
          people: [{ name: 'Данияр' }, {}],
        },
        { text: 'Без темы' },
      ],
      moreTopics: 2,
    });
  });

  it('за день ничего не закрыто — и открытые задачи, и темы', async () => {
    const said = await shown({
      state: state('started'),
      tasks: { doneTotal: 3, total: 4, open: [task('одна', {})] },
      topics,
      moreTopics: 2,
    });
    expect(said).toMatchObject({
      tasks: { open: [{ text: 'одна' }], left: 1 },
      topics: [{ topic: 'Карта' }, { text: 'Без темы' }],
      moreTopics: 2,
    });
  });

  it('закрыта хоть одна — тем не видно, открытые на месте', async () => {
    const said = await shown({
      state: state('started'),
      tasks: {
        doneTotal: 1,
        total: 2,
        done: [task('сам', { state: 'done', person: DANIYAR })],
        open: [task('одна', {})],
      },
      topics,
      moreTopics: 2,
    });
    expect(Object.keys(said)).toEqual(['state', 'tasks']);
    expect(said.tasks).toMatchObject({ left: 1 });
  });

  it('задачи давно закрыты — вместо пустоты темы', async () => {
    const said = await shown({
      state: state('started'),
      tasks: { doneTotal: 1, total: 1 },
      topics,
    });
    expect(Object.keys(said)).toEqual(['state', 'topics']);
  });
});

describe('цели внутри', () => {
  it('по состояниям, в порядке polis; незнакомое — без состояния', async () => {
    const tasks = { doneTotal: 3, total: 9, done: 2 };
    const late = { due: '2026-12-30', tasks };
    const said = await shown({
      state: state('started'),
      goals: [
        row('Анкеты', 'submitted', late),
        row('Приёмная', 'accepted', late),
        row('Карта', 'started', { brief: 'Рассказало приложение.' }),
        row('Сервер', 'paused'),
        row('Ревью', 'started', late),
      ],
      moreGoals: 4,
      steps: { submitted: 1, accepted: 1, started: 2 },
    });
    const details = {
      due: '30 декабря',
      tasks: { done: 3, total: 9, today: 2 },
    };
    expect(said).toEqual({
      groups: [
        { step: 'submitted', goals: [{ name: 'Анкеты', ...details }] },
        { step: 'accepted', goals: [{ name: 'Приёмная' }] },
        {
          step: 'started',
          goals: [
            { name: 'Карта', brief: 'Рассказало приложение.' },
            { name: 'Ревью', ...details },
          ],
        },
        { goals: [{ name: 'Сервер' }] },
      ],
      moreGoals: 4,
    });
  });

  it('закрытые раньше — своей группой после всех; «ещё» — какое прислали', async () => {
    const said = await shown({
      state: state('started'),
      goals: [
        row('Приёмная', 'accepted', before('accepted')),
        row('Карта', 'done', before('done')),
        row('Анкеты', 'accepted'),
        row('Сайт', 'stopped', { ...before('stopped'), due: '2026-12-30' }),
        row('Сервер', 'archived', before('archived')),
        row('Логин', 'paused'),
      ],
      moreGoals: 2,
      steps: { accepted: 1 },
    });
    expect(said).toEqual({
      groups: [
        { step: 'accepted', goals: [{ name: 'Анкеты' }] },
        { goals: [{ name: 'Логин' }] },
        {
          earlier: true,
          goals: [
            { name: 'Приёмная' },
            { name: 'Карта' },
            { name: 'Сайт' },
            { name: 'Сервер' },
          ],
        },
      ],
      moreGoals: 2,
    });
  });

  it('записанное на саму цель — строкой, задачи — как у цели, «Текущих» нет', async () => {
    const said = await shown({
      state: state('started', [DANIYAR]),
      goals: [row('Анкеты', 'started')],
      outside: { count: 20 },
      tasks: { doneTotal: 0, total: 1, open: [task('одна', {})] },
      topics: [
        { text: 'Без темы', at: NOW, count: 1 },
        { topic: 'Копия', text: 'Проверили', at: NOW, count: 3 },
        { topic: 'Домен', text: 'Переехали', at: NOW, count: 1 },
      ],
      moreTopics: 14,
    });
    expect(said).toEqual({
      tasks: {
        apart: true,
        open: [{ text: 'одна', by: 'nobody' }],
        left: 1,
      },
      groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
      records: { count: 20, topic: 'Копия', more: 15, apart: true },
    });
  });

  it.each([
    [
      'часть — закрытые задачи, и непоместившиеся',
      7,
      { count: 4, more: 0, apart: true as const },
    ],
    ['все — закрытые задачи: они уже названы', 3, undefined],
  ])('записей на саму цель: %s', async (_name, count, records) => {
    const said = await shown({
      state: state('started'),
      outside: { count },
      tasks: {
        doneTotal: 3,
        total: 3,
        done: [
          task('сам', { state: 'done', person: DANIYAR }),
          task('агентом', { state: 'done', agent: true }),
        ],
        moreDone: 1,
      },
    });
    expect(said.tasks?.done).toHaveLength(2);
    expect(said.records).toEqual(records);
  });

  it.each([
    ['есть только строки целей', { goals: [row('Анкеты', 'started')] }],
    ['движения внутри не было, только записи', { outside: { count: 2 } }],
    ['двигались непоместившиеся', { steps: { started: 1 } }],
  ])('цель с вложенными видна и так: %s', async (_name, deeds) => {
    const said = await shown({ state: state('started'), ...deeds });
    expect(said).not.toHaveProperty('state');
  });

  it('сданная цель с вложенными — состояние названо', async () => {
    const said = await shown({
      state: state('submitted'),
      goals: [row('Анкеты', 'accepted')],
    });
    expect(said.state).toEqual({ step: 'submitted' });
  });
});

describe('проект со своей компанией: «Текущие»', () => {
  const current = row('Переезд', 'started', {
    current: true,
    due: '2026-12-28',
  });

  it('цели, счёт задач и записи; среди прочих такой цели нет', async () => {
    const said = await ofProject({
      goals: [current, row('Анкеты', 'started')],
      outside: { count: 20, tasks: { done: 2, open: 3 } },
      topics: [{ topic: 'Копия', text: 'Проверили', at: NOW, count: 9 }],
    });
    expect(said).toEqual({
      groups: [{ step: 'started', goals: [{ name: 'Анкеты' }] }],
      current: {
        goals: [{ step: 'started', name: 'Переезд', due: '28 декабря' }],
        tasks: { done: 2, left: 3 },
        // Две из двадцати — сами закрытые задачи: они уже в счёте рядом.
        records: { count: 18, topic: 'Копия', more: 0 },
      },
    });
  });

  it('закрытая раньше — с пометкой вместо состояния, в группах её нет', async () => {
    const old = { ...before('accepted'), current: true as const };
    const goals = [current, row('Вывеска', 'accepted', old)];
    expect(await ofProject({ goals })).toEqual({
      current: {
        goals: [
          { step: 'started', name: 'Переезд', due: '28 декабря' },
          { earlier: true, name: 'Вывеска' },
        ],
      },
    });
  });

  it('все записи — закрытые задачи: строки о записях нет', async () => {
    const outside = { count: 2, tasks: { done: 2, open: 0 } };
    expect(await ofProject({ outside })).toEqual({
      current: { tasks: { done: 2, left: 0 } },
    });
  });

  it('итог о цели — «Текущих» нет, такая цель среди прочих', async () => {
    const said = await shown({ state: state('started'), goals: [current] });
    expect(said).toEqual({
      groups: [
        { step: 'started', goals: [{ name: 'Переезд', due: '28 декабря' }] },
      ],
    });
  });

  it('чего нет — не пишем', async () => {
    expect(
      await ofProject({ outside: { count: 0, tasks: { done: 0, open: 3 } } }),
    ).toEqual({ current: { tasks: { done: 0, left: 3 } } });
    expect(await ofProject({ outside: { count: 4 } })).toEqual({
      current: { records: { count: 4, more: 0 } },
    });
    expect(
      await ofProject({ outside: { count: 0, tasks: { done: 0, open: 0 } } }),
    ).toEqual({});
    expect(await ofProject({ goals: [row('Анкеты', 'next')] })).toEqual({
      groups: [{ step: 'next', goals: [{ name: 'Анкеты' }] }],
    });
  });
});

describe('помехи из дел', () => {
  it('день словами; место — чужая цель, своё не повторяем', async () => {
    const blocker = (text: string, about?: ReturnType<typeof goal>) => ({
      text,
      polis: PLACE,
      day: '2026-12-21',
      ...(about && { goal: about }),
    });
    const said = await shown({
      state: state('started'),
      blockers: [
        blocker('нет цен', ABOUT),
        blocker('нет макета', goal('Сайт')),
      ],
      moreBlockers: 2,
    });
    expect(said.blockers).toEqual({
      shown: [
        { text: 'нет цен', said: '21 декабря' },
        { text: 'нет макета', place: 'Сайт', said: '21 декабря' },
      ],
      more: 2,
    });
  });
});
