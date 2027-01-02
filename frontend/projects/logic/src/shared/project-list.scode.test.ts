import { beforeEach, describe, expect, it } from 'bun:test';
import { GetProjectRightsUcDef } from '@u7-dev/domain/company/contract';
import { GetPolisUcDef } from '@u7-dev/domain/polis/contract';
import {
  GetCurrentUcDef,
  GetProjectUcDef,
  GetTaskUcDef,
  ListAwaitingGoalsUcDef,
  ListNestedGoalsUcDef,
  ListProjectsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { ProjectListScreenDef } from '@u7-dev/ui';
import { type OutputOf, ok } from 'dmg-core';
import { Trace } from 'dmg-core/app';
import { testUuid } from 'dmg-core/testing';
import { RuntimeKit } from 'dmg-ui/testing/fixtures';
import * as v from 'valibot';
import { type Place, roadOf, SILENT } from '../deeds-road.fixture';
import {
  currentTask,
  GOAL,
  MANAGER,
  NOW,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  SUMMARY,
  submittedGoal,
  TASK,
} from '../projects-kit.fixture';

// «Дела»: проекты компании со счётом целей и порядок, который едет с человеком.

type Kit = ReturnType<typeof projectsKit>['kit'];
type Project = OutputOf<typeof ListProjectsUcDef>[number];

const NONE = {
  accepted: 0,
  done: 0,
  submitted: 0,
  started: 0,
  total: 0,
  stopped: 0,
};
const { goals: _, ...BARE } = SUMMARY;
const project = (name: string, more: Partial<Project> = {}): Project => ({
  ...BARE,
  projectId: testUuid(name),
  name,
  ...more,
});
const many = (count: number) =>
  Array.from({ length: count }, (_, index) => project(`Проект ${index + 1}`));

let kit: Kit;
const projects = (...list: Project[]) =>
  kit.ucs.answer(ListProjectsUcDef, ok(list));
/** Адреса — как в сообщениях: имя экрана и параметры. */
const open = async (address: Place) => {
  const found = await kit.runtime.restore(
    { address, revision: 0 },
    RuntimeKit.options({}),
  );
  if (!found.ok) throw new Error(JSON.stringify(found.error));
  return found.value;
};
const at = (params: Place['params'] = {}): Place => ({
  screen: 'u7DevUi/projects/projectList',
  params,
});
const data = async (address = at()) =>
  v.parse(ProjectListScreenDef.data, (await open(address)).view().data);
const names = async (address = at()) =>
  (await open(address)).view().actions.map(({ name }) => name);
const shown = async (address = at()) =>
  (await data(address)).projects.map(({ name }) => name);
const Moved = v.object({
  address: v.object({ screen: v.string(), params: v.looseObject({}) }),
});
/** Куда привело нажатие: следующий адрес дороги. */
const go = async (address: Place, action: string, input: object = {}) => {
  const screen = await open(address);
  const moved = await screen.act({
    action,
    input,
    revision: screen.view().revision,
    confirmed: true,
    trace: Trace.fromRequest({ requestId: 'r-1' }),
  });
  return v.parse(Moved, moved).address;
};

beforeEach(() => {
  ({ kit } = projectsKit());
});

describe('строки «Дел»', () => {
  it('счёт целей: сперва, где есть что принять; нулей нет; целей нет — нет и строки', async () => {
    projects(
      project('Тихий'),
      project('Всякое', {
        goals: {
          accepted: 2,
          done: 1,
          submitted: 1,
          started: 3,
          total: 9,
          stopped: 4,
        },
      }),
      project('Ждёт', { goals: { ...NONE, submitted: 2, total: 2 } }),
    );
    expect((await data()).projects).toEqual([
      {
        projectId: testUuid('Всякое'),
        number: 1,
        name: 'Всякое',
        line: '1. Всякое',
        words: 'ждут приёмки: 1, в работе: 3, впереди: 2',
      },
      {
        projectId: testUuid('Ждёт'),
        number: 2,
        name: 'Ждёт',
        line: '2. Ждёт',
        words: 'ждут приёмки: 2',
      },
      {
        projectId: testUuid('Тихий'),
        number: 3,
        name: 'Тихий',
        line: '3. Тихий',
      },
    ]);
  });

  it('всё принято — открытого нет, строки тоже', async () => {
    projects(project('Готов', { goals: { ...NONE, accepted: 2, total: 2 } }));
    expect((await data()).projects[0]).not.toHaveProperty('words');
  });

  it('длинное имя на кнопке короче, в тексте целиком', async () => {
    const name = 'я'.repeat(100);
    projects(project(name));
    const [row] = (await data()).projects;
    expect(row?.name).toBe(name);
    expect(row?.line).toHaveLength(64);
  });

  it('«Текущих» не просим и не показываем', async () => {
    await data();
    const asked = kit.ucs.calls.filter(({ uc }) => uc === 'listProjects');
    expect(asked.map(({ input }) => input)).toEqual([{ polisId: POLIS_ID }]);

    projects(project('Мелочи', { current: true }), project('Сайт'));
    expect(await shown()).toEqual(['Сайт']);
    projects(project('Мелочи', { current: true }));
    expect(await shown()).toEqual([]);
  });

  it('чьи дела — имя компании; не прочитать — без него', async () => {
    expect((await data()).company).toBe('u7-dev');
    kit.ucs.answer(GetPolisUcDef, SILENT);
    expect(await data()).not.toHaveProperty('company');
  });
});

describe('порядок показа', () => {
  const dated = [
    project('Поздний', { due: '2026-09-01' }),
    project('Ждёт', {
      due: '2026-08-01',
      goals: { ...NONE, submitted: 1, total: 1 },
    }),
    project('Ранний', { due: '2026-07-01' }),
  ];

  it.each([
    [{}, ['Ждёт', 'Поздний', 'Ранний']],
    [{ order: 'due' }, ['Ранний', 'Ждёт', 'Поздний']],
    [{ order: 'since' }, ['Поздний', 'Ждёт', 'Ранний']],
  ])('%o', async (view, expected) => {
    projects(...dated);
    expect(await shown(at(view))).toEqual(expected);
  });

  it.each(['priority', 'due', 'since'])(
    'закрытые внизу и по порядку «%s»',
    async (order) => {
      projects(
        project('Выполнен', { state: 'completed', due: '2026-01-01' }),
        project('Остановлен', { state: 'stopped', due: '2026-02-01' }),
        ...dated,
      );
      const open = await shown(at({ order }));
      expect(open).toHaveLength(3);
      expect(await shown(at({ order, closed: true }))).toEqual([
        ...open,
        'Выполнен',
        'Остановлен',
      ]);
    },
  );
});

describe('закрытые', () => {
  const closed = [
    project('Выполнен', { state: 'completed', goals: { ...NONE, total: 1 } }),
    project('Остановлен', { state: 'stopped' }),
  ];

  it('по умолчанию их нет; включили — внизу, со словом', async () => {
    projects(...closed, project('Идёт'));
    expect(await shown()).toEqual(['Идёт']);
    expect(await shown(at({ closed: false }))).toEqual(['Идёт']);
    expect((await data(at({ closed: true }))).projects).toMatchObject([
      { name: 'Идёт', number: 1 },
      { name: 'Выполнен', number: 2, words: 'выполнен' },
      { name: 'Остановлен', number: 3, words: 'остановлен' },
    ]);
  });

  it('открытых нет — видны сразу', async () => {
    projects(...closed);
    expect(await shown()).toEqual(['Выполнен', 'Остановлен']);
  });
});

describe('страницы', () => {
  const view = { order: 'since', closed: true } as const;

  it('девятый — на второй, номер сквозной; порядок цел', async () => {
    projects(...many(9));
    expect(await data()).toMatchObject({ page: 1, more: true });
    expect(await shown()).toHaveLength(8);
    expect(await names()).not.toContain('first');

    const second = await go(at(view), 'more');
    expect(second.params).toEqual({ ...view, page: 2 });
    const seen = await data(at({ ...view, page: 2 }));
    expect(seen).toMatchObject({ page: 2, projects: [{ number: 9 }] });
    expect(seen).not.toHaveProperty('more');
    expect(await names(at({ page: 2 }))).not.toContain('more');
    expect((await go(at({ ...view, page: 2 }), 'first')).params).toEqual({
      ...view,
      page: 1,
    });
  });

  it('страницы из адреса уже нет — последняя', async () => {
    projects(...many(9));
    expect(await data(at({ page: 7 }))).toMatchObject({
      page: 2,
      projects: [{ number: 9 }],
    });
  });

  it('страница — только этого списка: в проект и «Опции» не едет', async () => {
    projects(...many(9));
    const projectId = testUuid('Проект 9');
    const second = at({ ...view, page: 2 });
    expect((await go(second, 'open', { projectId })).params).toEqual({
      ...view,
      projectId,
    });
    expect(await go(second, 'options')).toEqual({
      screen: 'u7DevUi/projects/projectOptions',
      params: view,
    });
  });
});

describe('показывать нечего', () => {
  const may = (canStart: boolean, isMember: boolean) =>
    kit.ucs.answer(GetProjectRightsUcDef, ok({ canStart, isMember }));

  it.each([
    ['гость', false, false, ['open', 'wantOrder']],
    ['сотрудник', false, true, ['open']],
    ['координатор', true, true, ['open', 'start']],
  ])(
    'проектов нет, %s — настраивать нечего',
    async (_who, start, member, seen) => {
      projects();
      may(start, member);
      expect(await data()).toMatchObject({ readable: true, projects: [] });
      expect(await names()).toEqual(seen);
    },
  );

  it('проекты есть — рядом с «Завести проект» и «Хочу заказать» ещё «Опции»', async () => {
    may(true, true);
    expect(await names()).toEqual(['open', 'start', 'options']);
    may(false, false);
    expect(await names()).toEqual(['open', 'wantOrder', 'options']);
  });

  it('молчат только права — список на месте, заводить не зовём', async () => {
    may(true, true);
    kit.ucs.answer(GetProjectRightsUcDef, SILENT);
    expect(await data()).toMatchObject({
      readable: true,
      projects: [{ projectId: PROJECT_ID }],
    });
    expect(await names()).toEqual(['open', 'wantOrder', 'options']);
  });

  it('проекты не прочитать — так и сказано', async () => {
    kit.ucs.answer(ListProjectsUcDef, SILENT);
    expect(await data()).toMatchObject({ readable: false, projects: [] });
    expect(await names()).toEqual(['open', 'wantOrder']);
  });
});

describe('«Опции» проектов', () => {
  const options = (params: Place['params'] = {}): Place => ({
    screen: 'u7DevUi/projects/projectOptions',
    params,
  });

  it('выбрали — на список, второй выбор цел', async () => {
    expect(await go(options({ closed: true }), 'due')).toEqual({
      screen: 'u7DevUi/projects/projectList',
      params: { order: 'due', closed: true },
    });
    expect(await go(options({ order: 'since' }), 'showClosed')).toEqual({
      screen: 'u7DevUi/projects/projectList',
      params: { order: 'since', closed: true },
    });
  });

  it('«Когда собирают итоги» — туда же, куда вело', async () => {
    expect((await go(options(), 'times')).screen).toBe(
      'u7DevUi/projects/summaryTimes',
    );
  });

  it('прежнее сообщение с проектом открывается, на список проект не едет', async () => {
    const old = options({ projectId: PROJECT_ID, order: 'due' });
    for (const [action, params] of [
      ['since', { order: 'since' }],
      ['showClosed', { order: 'due', closed: true }],
    ] as const) {
      expect(await go(old, action)).toEqual({
        screen: 'u7DevUi/projects/projectList',
        params,
      });
    }
  });
});

describe('порядок «Дел» держится вниз и обратно', () => {
  const view = { order: 'due', closed: true } as const;
  const list = at(view);
  const card = { projectId: PROJECT_ID };
  const back = { screen: 'u7DevUi/projects/projectList', params: view };
  const toProject = {
    screen: 'u7DevUi/projects/projectCard',
    params: { ...view, projectId: PROJECT_ID },
  };

  it('через «Все цели», где порядок свой', async () => {
    const project = await go(list, 'open', card);
    const about = await go(project, 'about');
    const goals = await go(about, 'goals');
    expect(goals.params).not.toHaveProperty('order');
    expect(goals.params).not.toHaveProperty('closed');

    const sorted = await go(await go(goals, 'options'), 'plan');
    expect(sorted.params).toMatchObject({ goalId: PROJECT_ID, order: 'plan' });
    expect(await go(sorted, 'toProject')).toEqual(toProject);
    expect(await go(sorted, 'all')).toEqual(back);

    const goal = await go(sorted, 'open', { projectId: GOAL.projectId });
    expect(goal.params).toMatchObject({ order: 'plan' });
    expect(await go(goal, 'toProject')).toEqual(toProject);
    expect(await go(goal, 'all')).toEqual(back);
    expect(await go(await go(goal, 'list'), 'all')).toEqual(back);
  });

  it('через цель и задачу внутри неё', async () => {
    const taskId = testUuid('в цели');
    kit.ucs.answer(
      ListTasksUcDef,
      ok([
        {
          ...TASK,
          taskId,
          goal: { projectId: GOAL.projectId, name: GOAL.name },
        },
      ]),
    );
    const project = await go(list, 'open', card);
    const goal = await go(project, 'open', { id: GOAL.projectId });
    expect(goal.params).not.toHaveProperty('order');
    const task = await go(goal, 'open', { id: taskId });
    expect(task.screen).toBe('u7DevUi/projects/taskCard');
    expect(await go(task, 'all')).toEqual(back);

    kit.ucs.answer(
      GetTaskUcDef,
      ok({
        ...TASK,
        taskId,
        goal: { projectId: GOAL.projectId, name: GOAL.name },
      }),
    );
    kit.ucs.answer(
      GetProjectUcDef,
      ok({
        ...PROJECT,
        projectId: GOAL.projectId,
        name: GOAL.name,
        nested: GOAL,
      }),
    );
    const up = await go(task, 'toGoal');
    expect(up.screen).toBe('u7DevUi/projects/goalCard');
    expect(await go(up, 'all')).toEqual(back);
  });

  it('через задачу прямо в проекте', async () => {
    kit.ucs.answer(ListTasksUcDef, ok([TASK]));
    const project = await go(list, 'open', card);
    const task = await go(project, 'open', { id: TASK.taskId });
    expect(await go(task, 'toProject')).toEqual(toProject);
    expect(await go(task, 'all')).toEqual(back);
  });

  it('без выбора адреса прежние, лишнего в них нет', async () => {
    const project = await go(at(), 'open', card);
    const goal = await go(project, 'open', { id: GOAL.projectId });
    expect(goal.params).toEqual({
      goalId: PROJECT_ID,
      projectId: GOAL.projectId,
    });
    kit.ucs.answer(ListNestedGoalsUcDef, ok([GOAL]));
    expect((await go(goal, 'all')).params).toEqual({});
  });
});

describe('кого ждут и «Текущие»', () => {
  const road = () => roadOf(kit, MANAGER);
  const seen = async () =>
    v.parse(ProjectListScreenDef.data, await road().data(at()));
  const tasks = (count: number) =>
    Array.from({ length: count }, (_, index) => ({
      ...currentTask(`Дело ${index + 1}`),
      since: index,
    }));
  const WINDOW = { ...project('Витрина'), current: true as const };
  const accept = currentTask('Принять цель', {
    app: { name: 'u7-dev', kind: 'accept', key: 'k-1', refs: {}, since: NOW },
  });

  it('первые три и верное число; своё — впереди', async () => {
    kit.ucs.answer(ListAwaitingGoalsUcDef, ok([submittedGoal('Форма', 9)]));
    kit.ucs.answer(ListTasksUcDef, ok(tasks(4)));
    expect((await seen()).waiting).toEqual({
      total: 5,
      first: [
        {
          kind: 'goal',
          name: 'Форма',
          words: 'ждёт твоей приёмки',
          place: ['Сайт пекарни'],
        },
        {
          kind: 'task',
          name: 'Дело 1',
          words: 'никто не взял',
          place: ['Текущие'],
        },
        {
          kind: 'task',
          name: 'Дело 2',
          words: 'никто не взял',
          place: ['Текущие'],
        },
      ],
    });
  });

  it('одно дело — одно и показано', async () => {
    kit.ucs.answer(ListTasksUcDef, ok(tasks(1)));
    expect((await seen()).waiting).toMatchObject({
      total: 1,
      first: [{ name: 'Дело 1' }],
    });
    expect(await road().names(at())).toContain('waiting');
  });

  it('ни одного — ни строки, ни кнопки; служебные задачи «Текущими» не считаем', async () => {
    kit.ucs.answer(GetCurrentUcDef, ok({ goals: [], tasks: [accept] }));
    const data = await seen();
    expect(data).not.toHaveProperty('waiting');
    expect(data).not.toHaveProperty('current');
    expect(data).not.toHaveProperty('unread');
    const actions = await road().names(at());
    expect(actions).not.toContain('waiting');
    expect(actions).not.toContain('current');
  });

  it('«Текущие» — числом; обе кнопки ведут с прежним порядком', async () => {
    kit.ucs.answer(ListTasksUcDef, ok(tasks(1)));
    kit.ucs.answer(
      GetCurrentUcDef,
      ok({ goals: [WINDOW], tasks: [...tasks(1), accept] }),
    );
    expect((await seen()).current).toBe(2);
    const view = { order: 'due', closed: true };
    const from = at({ ...view, page: 2 });
    expect(await road().names(from)).toEqual([
      'waiting',
      'current',
      'open',
      'wantOrder',
      'options',
    ]);
    expect(await road().go(from, 'waiting')).toEqual({
      screen: 'u7DevUi/projects/waitingDeeds',
      params: view,
    });
    expect(await road().go(from, 'current')).toEqual({
      screen: 'u7DevUi/projects/currentDeeds',
      params: view,
    });
  });

  describe('чтение молчит — остальное на месте', () => {
    beforeEach(() => {
      kit.ucs.answer(ListAwaitingGoalsUcDef, ok([submittedGoal('Форма', 9)]));
      kit.ucs.answer(ListTasksUcDef, ok([TASK]));
      kit.ucs.answer(GetCurrentUcDef, ok({ goals: [WINDOW], tasks: [] }));
    });

    it.each([
      ['сданные цели', ListAwaitingGoalsUcDef],
      ['задачи', ListTasksUcDef],
    ])('%s: неполного числа не называем', async (_what, uc) => {
      kit.ucs.answer(uc, SILENT);
      const data = await seen();
      expect(data).toMatchObject({ unread: ['waiting'], current: 1 });
      expect(data).not.toHaveProperty('waiting');
      expect(data.projects).toHaveLength(1);
      const actions = await road().names(at());
      expect(actions).not.toContain('waiting');
      expect(actions).toContain('current');
    });

    it('места: дела видны без них', async () => {
      kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
      const data = await seen();
      expect(data).toMatchObject({
        unread: ['places'],
        waiting: { total: 2 },
      });
      expect(data.waiting?.first[1]).not.toHaveProperty('place');
      expect(await road().names(at())).toContain('waiting');
    });

    it('места нет только у четвёртого — его не видно, и говорить не о чем', async () => {
      const unplaced = { ...TASK, people: [], since: NOW };
      kit.ucs.answer(ListAwaitingGoalsUcDef, ok([]));
      kit.ucs.answer(ListTasksUcDef, ok([...tasks(3), unplaced]));
      kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
      const data = await seen();
      expect(data.waiting?.total).toBe(4);
      expect(data.waiting?.first.map(({ place }) => place)).toEqual([
        ['Текущие'],
        ['Текущие'],
        ['Текущие'],
      ]);
      expect(data).not.toHaveProperty('unread');
    });

    it('«Текущие»', async () => {
      kit.ucs.answer(GetCurrentUcDef, SILENT);
      const data = await seen();
      expect(data).toMatchObject({
        unread: ['current'],
        waiting: { total: 2 },
      });
      expect(data).not.toHaveProperty('current');
      expect(await road().names(at())).not.toContain('current');
    });

    it('проекты: что ждёт людей, видно', async () => {
      kit.ucs.answer(ListProjectsUcDef, SILENT);
      expect(await seen()).toMatchObject({
        readable: false,
        projects: [],
        waiting: { total: 2 },
        current: 1,
      });
    });
  });
});
