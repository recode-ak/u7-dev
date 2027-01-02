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
  nestedGoals,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  SUMMARY,
  submittedGoal,
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from './goal.types';

// «Дела»: «Текущие» и проекты одним деревом и порядок, который едет с человеком.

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
/** Имена первой ступени: проекты и «Текущие». */
const shown = async (address = at()) =>
  (await data(address)).deeds
    ?.filter(({ level }) => level === 1)
    .map(({ name }) => name);
const lines = async (address = at()) =>
  (await data(address)).deeds?.map(({ line }) => line);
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
  const inSite = (
    name: string,
    more: Partial<NestedGoal> = {},
  ): NestedGoal => ({
    ...GOAL,
    projectId: testUuid(name),
    goalId: testUuid('Сайт'),
    name,
    ...more,
  });

  it('проекты и открытое в них — одним деревом', async () => {
    projects(project('Тихий'), project('Сайт'));
    kit.ucs.answer(
      ListNestedGoalsUcDef,
      nestedGoals([inSite('Оплата'), inSite('Форма', { step: 'submitted' })]),
    );
    kit.ucs.answer(
      ListTasksUcDef,
      ok([
        { ...TASK, goal: { projectId: testUuid('Оплата'), name: 'Оплата' } },
      ]),
    );
    expect(await lines(at({ order: 'since' }))).toEqual([
      '1. 📁 Тихий',
      '2. 📁 Сайт',
      '2.1 🎯 Форма — ждёт приёмки',
      '2.2 🎯 Оплата — в работе',
      '2.2.1 📌 Проверить заказ с телефона — никто не взял',
    ]);
  });

  it('не влезло — проекты свёрнуты: сколько внутри и сколько ждёт читателя', async () => {
    projects(project('Сайт'));
    kit.ucs.answer(
      ListNestedGoalsUcDef,
      nestedGoals([
        ...Array.from({ length: 15 }, (_, i) => inSite(`Цель ${i}`)),
        inSite('Форма', { step: 'submitted' }),
      ]),
    );
    expect(await lines()).toEqual(['1. 📁 Сайт — внутри 16']);
    const seen = v.parse(
      ProjectListScreenDef.data,
      await roadOf(kit, MANAGER).data(at()),
    );
    expect(seen.deeds).toMatchObject([
      { name: 'Сайт', inside: 'внутри 16, ждёт тебя 1' },
    ]);
  });

  it('длинное имя в подписи короче, в тексте целиком', async () => {
    const name = 'я'.repeat(100);
    projects(project(name));
    const [row] = (await data()).deeds ?? [];
    expect(row?.name).toBe(name);
    expect(row?.line.length).toBeLessThanOrEqual(64);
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
        ...(open ?? []),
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
    expect(await lines(at({ closed: true }))).toEqual([
      '1. 📁 Идёт',
      '2. 📁 Выполнен — выполнен',
      '3. 📁 Остановлен — остановлен',
    ]);
  });

  it('открытых нет — видны сразу', async () => {
    projects(...closed);
    expect(await shown()).toEqual(['Выполнен', 'Остановлен']);
  });
});

describe('страницы', () => {
  const view = { order: 'since', closed: true } as const;

  it('шестнадцатый — на второй, номер сквозной; порядок цел', async () => {
    projects(...many(16));
    expect(await data()).toMatchObject({ page: 1, more: true });
    expect(await shown()).toHaveLength(15);
    expect(await names()).not.toContain('first');

    const second = await go(at(view), 'more');
    expect(second.params).toEqual({ ...view, page: 2 });
    const seen = await data(at({ ...view, page: 2 }));
    expect(seen).toMatchObject({ page: 2, deeds: [{ number: '16' }] });
    expect(seen).not.toHaveProperty('more');
    expect(await names(at({ page: 2 }))).not.toContain('more');
    expect((await go(at({ ...view, page: 2 }), 'first')).params).toEqual({
      ...view,
      page: 1,
    });
  });

  it('страницы из адреса уже нет — последняя', async () => {
    projects(...many(16));
    expect(await data(at({ page: 7 }))).toMatchObject({
      page: 2,
      deeds: [{ number: '16' }],
    });
  });

  it('страница — только этого списка: в проект и «Опции» не едет', async () => {
    projects(...many(16));
    const projectId = testUuid('Проект 16');
    const second = at({ ...view, page: 2 });
    expect((await go(second, 'open', { id: projectId })).params).toEqual({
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
      expect(await data()).toMatchObject({ readable: true, deeds: [] });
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
      deeds: [{ id: PROJECT_ID }, { id: GOAL.projectId }],
    });
    expect(await names()).toEqual(['open', 'wantOrder', 'options']);
  });

  it('проекты не прочитать — так и сказано', async () => {
    kit.ucs.answer(ListProjectsUcDef, SILENT);
    expect(await data()).toMatchObject({ readable: false, deeds: [] });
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
  const card = { id: PROJECT_ID };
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
    expect((await go(goal, 'all')).params).toEqual({});
  });
});

describe('кого ждут и «Текущие»', () => {
  const road = () => roadOf(kit, MANAGER);
  const seen = async () =>
    v.parse(ProjectListScreenDef.data, await road().data(at()));
  const WINDOW = { ...project('Витрина'), current: true as const };
  const CHAIRS = currentTask('Заказать стулья');
  const accept = currentTask('Принять цель', {
    app: { name: 'u7-dev', kind: 'accept', key: 'k-1', refs: {}, since: NOW },
  });
  const view = { order: 'due', closed: true };

  it('сколько ждут — числом: сданные цели и ничьи задачи', async () => {
    kit.ucs.answer(ListAwaitingGoalsUcDef, ok([submittedGoal('Форма', 9)]));
    kit.ucs.answer(
      ListTasksUcDef,
      ok([CHAIRS, { ...currentTask('Вход'), agent: true as const }]),
    );
    expect((await seen()).waiting).toBe(2);
    expect(await road().go(at({ ...view, page: 2 }), 'waiting')).toEqual({
      screen: 'u7DevUi/projects/waitingDeeds',
      params: view,
    });
  });

  it('ни одного и «Текущие» пусты — ни числа, ни строки; служебные не в счёт', async () => {
    kit.ucs.answer(GetCurrentUcDef, ok({ goals: [], tasks: [accept] }));
    const data = await seen();
    expect(data).not.toHaveProperty('waiting');
    expect(data).not.toHaveProperty('unread');
    expect(data.deeds?.map(({ kind }) => kind)).not.toContain('current');
    expect(await road().names(at())).toEqual(['open', 'wantOrder', 'options']);
  });

  it('«Текущие» — первой строкой, с вложенным; каждая строка открывает своё', async () => {
    const PRICES = {
      ...GOAL,
      projectId: testUuid('Ценники'),
      goalId: WINDOW.projectId,
      name: 'Ценники',
    };
    kit.ucs.answer(
      GetCurrentUcDef,
      ok({ goals: [WINDOW], tasks: [CHAIRS, accept] }),
    );
    kit.ucs.answer(ListNestedGoalsUcDef, nestedGoals([GOAL, PRICES]));
    expect((await seen()).deeds?.map(({ line }) => line)).toEqual([
      '1. Текущие',
      '1.1 🎯 Витрина',
      '1.1.1 🎯 Ценники — в работе',
      '1.2 📌 Заказать стулья — никто не взял',
      '2. 📁 Сайт пекарни',
      '2.1 🎯 Форма — в работе',
    ]);
    const carried = { projectsOrder: 'due', projectsClosed: true };
    const ids = (await seen()).deeds?.map(({ id }) => id) ?? [];
    const opened = [];
    for (const id of ids) {
      opened.push(await road().go(at({ ...view, page: 1 }), 'open', { id }));
    }
    const screen = (name: string) => `u7DevUi/projects/${name}`;
    expect(opened).toEqual([
      { screen: screen('currentDeeds'), params: view },
      {
        screen: screen('projectCard'),
        params: { ...view, projectId: WINDOW.projectId },
      },
      {
        screen: screen('goalCard'),
        params: {
          ...carried,
          goalId: WINDOW.projectId,
          projectId: PRICES.projectId,
        },
      },
      {
        screen: screen('taskCard'),
        params: { ...carried, taskId: CHAIRS.taskId },
      },
      {
        screen: screen('projectCard'),
        params: { ...view, projectId: PROJECT_ID },
      },
      {
        screen: screen('goalCard'),
        params: {
          ...carried,
          goalId: PROJECT_ID,
          projectId: GOAL.projectId,
        },
      },
    ]);
  });

  it('чтений столько же, сколько ни заводи проектов и целей', async () => {
    projects(...many(9));
    await open(at());
    expect(kit.ucs.names().toSorted()).toEqual([
      'getCurrent',
      'getPolis',
      'getProjectRights',
      'listAwaitingGoals',
      'listNestedGoals',
      'listProjects',
      'listTasks',
    ]);
  });

  describe('чтение молчит — остальное на месте', () => {
    beforeEach(() => {
      kit.ucs.answer(ListAwaitingGoalsUcDef, ok([submittedGoal('Форма', 9)]));
      kit.ucs.answer(ListTasksUcDef, ok([TASK]));
      kit.ucs.answer(GetCurrentUcDef, ok({ goals: [WINDOW], tasks: [] }));
    });
    const top = async () =>
      (await seen()).deeds
        ?.filter(({ level }) => level === 1)
        .map(({ name }) => name);

    it('сданные цели: неполного числа не называем', async () => {
      kit.ucs.answer(ListAwaitingGoalsUcDef, SILENT);
      const data = await seen();
      expect(data.unread).toEqual(['waiting']);
      expect(data).not.toHaveProperty('waiting');
      expect(await top()).toEqual(['Текущие', 'Сайт пекарни']);
      expect(await road().names(at())).not.toContain('waiting');
    });

    it('задачи: нет ни числа ждущих, ни счёта внутри', async () => {
      kit.ucs.answer(ListTasksUcDef, SILENT);
      const data = await seen();
      expect(data.unread).toEqual(['waiting', 'tasks']);
      expect(data).not.toHaveProperty('waiting');
      expect(await top()).toEqual(['Текущие', 'Сайт пекарни']);
    });

    it('цели внутри: проекты и «Текущие» на месте, число ждущих верно', async () => {
      kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
      expect(await seen()).toMatchObject({ unread: ['goals'], waiting: 2 });
      expect(await top()).toEqual(['Текущие', 'Сайт пекарни']);
    });

    it('«Текущие»', async () => {
      kit.ucs.answer(GetCurrentUcDef, SILENT);
      expect(await seen()).toMatchObject({ unread: ['current'], waiting: 2 });
      expect(await top()).toEqual(['Сайт пекарни']);
    });

    it('проекты: «Текущие» и что ждёт людей видны, настраивать нечего', async () => {
      kit.ucs.answer(ListProjectsUcDef, SILENT);
      expect(await seen()).toMatchObject({ readable: false, waiting: 2 });
      expect(await top()).toEqual(['Текущие']);
      expect(await road().names(at())).not.toContain('options');
    });

    it('все сразу — экран открывается, и сказано, чего нет', async () => {
      for (const uc of [
        ListProjectsUcDef,
        ListAwaitingGoalsUcDef,
        ListNestedGoalsUcDef,
        ListTasksUcDef,
        GetCurrentUcDef,
        GetPolisUcDef,
        GetProjectRightsUcDef,
      ]) {
        kit.ucs.answer(uc, SILENT);
      }
      expect(await seen()).toEqual({
        canStart: false,
        isMember: false,
        readable: false,
        deeds: [],
        unread: ['waiting', 'current', 'goals', 'tasks'],
      });
    });
  });
});
