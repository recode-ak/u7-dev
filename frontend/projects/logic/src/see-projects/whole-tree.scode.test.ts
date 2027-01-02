import { beforeEach, describe, expect, it } from 'bun:test';
import {
  GetProjectUcDef,
  ListNestedGoalsUcDef,
  ListTasksUcDef,
} from '@u7-dev/domain/projects/contract';
import { ProjectCardScreenDef, WholeTreeScreenDef } from '@u7-dev/ui';
import { ok } from 'dmg-core';
import { testUuid } from 'dmg-core/testing';
import * as v from 'valibot';
import { type Place, roadOf, SILENT } from '../deeds-road.fixture';
import {
  GOAL,
  MANAGER,
  POLIS_ID,
  PROJECT,
  PROJECT_ID,
  projectsKit,
  TASK,
} from '../projects-kit.fixture';
import type { NestedGoal } from '../shared/goal.types';
import type { Task } from '../shared/task.types';

// «Всё дерево»: открытое в проекте на любой глубине, с номерами по плану.

const view = { order: 'due', closed: true } as const;
const carried = { projectsOrder: 'due', projectsClosed: true };
const at = (params: Place['params'] = {}): Place => ({
  screen: 'u7DevUi/projects/wholeTree',
  params: { projectId: PROJECT_ID, ...params },
});
const ACCEPTED = { state: 'completed', step: 'accepted' } as const;
const TOP = { projectId: PROJECT_ID, name: 'Сайт пекарни' };

type Inside = {
  readonly more?: Partial<NestedGoal>;
  /** Цели внутри — по плану. */
  readonly goals?: readonly NestedGoal[][];
};
/** Цель и всё, что в ней: сама первой. */
const goal = (name: string, { more = {}, goals = [] }: Inside = {}) => {
  const projectId = testUuid(name);
  const self: NestedGoal = { ...GOAL, projectId, name, ...more };
  const inner = goals.flatMap((branch) =>
    branch.map((one) => ({
      ...one,
      goalId: one.goalId === PROJECT_ID ? projectId : one.goalId,
      within: [TOP, { projectId, name }, ...one.within.slice(1)],
    })),
  );
  return [self, ...inner];
};
const task = (text: string, of?: string, more: Partial<Task> = {}): Task => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  ...(of === undefined ? {} : { goal: { projectId: testUuid(of), name: of } }),
  ...more,
});
const many = (count: number, name: string) =>
  Array.from({ length: count }, (_, index) => `${name} ${index + 1}`);

let kit: ReturnType<typeof projectsKit>['kit'];
/**
 * Как open-polis: о полисе — в порядке заведения, внутри одной цели — по плану.
 * `silent` — внутри каких целей не прочитать.
 */
const goals = (
  branches: readonly NestedGoal[][],
  { silent = [] as readonly string[] } = {},
) => {
  const plan = branches.flat();
  kit.ucs.answer(ListNestedGoalsUcDef, ({ input }) => {
    const { goalId } = v.parse(
      v.object({ goalId: v.optional(v.string()) }),
      input,
    );
    if (goalId === undefined) return ok(plan.toReversed());
    if (silent.includes(goalId)) return SILENT;
    return ok(plan.filter((one) => one.goalId === goalId));
  });
};
const tasks = (...list: Task[]) => kit.ucs.answer(ListTasksUcDef, ok(list));

const road = () => roadOf(kit, MANAGER);
const data = async (params?: Place['params']) =>
  v.parse(WholeTreeScreenDef.data, await road().data(at(params)));
const lines = async (params?: Place['params']) =>
  (await data(params)).deeds.map(
    ({ depth, number, name }) => `${depth} ${number ?? '–'} ${name}`,
  );

beforeEach(() => {
  ({ kit } = projectsKit());
  goals([]);
  tasks();
});

describe('порядок и номера', () => {
  it('три ступени: задачи цели — перед целями внутри неё, задачи проекта — первыми', async () => {
    goals([
      goal('Форма', {
        goals: [goal('Поля', { goals: [goal('Телефон')] }), goal('Вид')],
      }),
      goal('Оплата'),
    ]);
    tasks(
      task('Спросить банк', 'Оплата'),
      task('Маска', 'Телефон'),
      task('Список полей', 'Поля'),
      task('Макет', 'Форма'),
      task('Купить домен'),
    );
    expect(await lines()).toEqual([
      '0 – Купить домен',
      '0 1 Форма',
      '1 – Макет',
      '1 1.1 Поля',
      '2 – Список полей',
      '2 1.1.1 Телефон',
      '3 – Маска',
      '1 1.2 Вид',
    ]);
    expect(await lines({ page: 2 })).toEqual([
      '0 2 Оплата',
      '1 – Спросить банк',
    ]);
  });

  it('строка: слово о деле, у цели — номер и знак, у задачи — «–»', async () => {
    goals([goal('Форма', { goals: [goal('Поля')] })]);
    tasks(task('Макет', 'Поля', { agent: true }));
    expect((await data()).deeds).toEqual([
      {
        id: testUuid('Форма'),
        goalId: PROJECT_ID,
        depth: 0,
        number: '1',
        name: 'Форма',
        words: 'в работе',
        line: '1. 🎯 Форма — в работе',
      },
      {
        id: testUuid('Поля'),
        goalId: testUuid('Форма'),
        depth: 1,
        number: '1.1',
        name: 'Поля',
        words: 'в работе',
        line: '1.1. 🎯 Поля — в работе',
      },
      {
        id: testUuid('Макет'),
        depth: 2,
        name: 'Макет',
        words: 'ведёт агент',
        line: '– Макет — ведёт агент',
      },
    ]);
  });

  it('читателю — «ждёт твоей приёмки» и «предложена тебе»', async () => {
    goals([goal('Форма', { more: { step: 'submitted' } })]);
    tasks(task('Купить домен'));
    expect(
      (await data()).deeds.map(({ words, line }) => [words, line]),
    ).toEqual([
      ['предложена тебе', '– Купить домен — предложена тебе'],
      ['ждёт твоей приёмки', '1. 🎯 Форма — ждёт твоей приёмки'],
    ]);
  });

  it('длинное имя исполнителя: в тексте целиком, на кнопке — начало', async () => {
    const name = 'Константин Константинопольский';
    const person = { personId: testUuid(name), name };
    tasks(
      task('Купить домен', undefined, {
        assignee: { person, how: 'taken', at: TASK.since, left: false },
      }),
    );
    expect((await data()).deeds).toMatchObject([
      {
        words: `делает ${name}`,
        line: '– Купить домен — делает Константин Констант…',
      },
    ]);
  });

  it('номер — тот же, что на карточке проекта и на карточке цели', async () => {
    goals([
      goal('Чек', { more: ACCEPTED }),
      goal('Форма', {
        goals: [goal('Поля', { more: ACCEPTED }), goal('Вид')],
      }),
      goal('Оплата', { more: { step: 'submitted' } }),
    ]);
    expect(await lines()).toEqual(['0 2 Форма', '1 2.2 Вид', '0 3 Оплата']);
    const card = (screen: string, params: object) =>
      road().data({
        screen: `u7DevUi/projects/${screen}`,
        params: { ...params },
      });
    const project = v.parse(
      ProjectCardScreenDef.data,
      await card('projectCard', { projectId: PROJECT_ID }),
    );
    expect(
      project.deeds?.map(({ number, name }) => `${number} ${name}`),
    ).toEqual(['3 Оплата', '2 Форма']);
    expect(
      await card('goalCard', {
        goalId: testUuid('Форма'),
        projectId: testUuid('Вид'),
      }),
    ).toMatchObject({ goal: { number: 2, name: 'Вид' } });
  });

  it('порядок плана спрашиваем только там, где его не знаем и есть что показать', async () => {
    goals([
      goal('Форма', { goals: [goal('Поля')] }),
      goal('Чек', {
        more: ACCEPTED,
        goals: [goal('а', { more: ACCEPTED }), goal('б', { more: ACCEPTED })],
      }),
    ]);
    await data();
    const asked = (uc: string) =>
      kit.ucs.calls.filter((call) => call.uc === uc).map(({ input }) => input);
    expect(asked('listNestedGoals')).toEqual([
      { polisId: POLIS_ID },
      { goalId: PROJECT_ID },
    ]);
    expect(asked('listTasks')).toEqual([{ polisId: POLIS_ID }]);
  });

  it('внутри открытой цели всё закрыто — порядка там не спрашиваем и ничего не потеряли', async () => {
    const shut = ['а', 'б'].map((name) => goal(name, { more: ACCEPTED }));
    goals([goal('Форма', { goals: shut })], { silent: [testUuid('Форма')] });
    expect(await data()).toEqual({
      name: 'Сайт пекарни',
      deeds: [expect.objectContaining({ name: 'Форма' })],
    });
    expect(
      kit.ucs.calls.filter(({ uc }) => uc === 'listNestedGoals'),
    ).toHaveLength(1);
  });
});

describe('что видно', () => {
  it('закрытая цель видна, пока внутри неё есть открытое, — со своим словом', async () => {
    goals([
      goal('Форма', { more: ACCEPTED }),
      goal('Чек', { more: { state: 'completed', step: 'done' } }),
      goal('Чат', {
        more: { state: 'stopped' },
        goals: [goal('Бот', { more: ACCEPTED }), goal('Вход')],
      }),
      goal('Почта', {
        more: ACCEPTED,
        goals: [goal('Ящик', { more: ACCEPTED })],
      }),
    ]);
    tasks(
      task('Поправить форму', 'Форма'),
      task('Чек готов', 'Чек', { state: 'done', closed: { at: TASK.since } }),
      task('Убрать домен', undefined, {
        state: 'cancelled',
        closed: { at: TASK.since },
      }),
      task('Убрать ящик', 'Ящик'),
    );
    expect(
      (await data()).deeds.map(
        ({ number, name, words }) => `${number ?? '–'} ${name}: ${words}`,
      ),
    ).toEqual([
      '1 Форма: принята',
      '– Поправить форму: предложена тебе',
      '3 Чат: остановлена',
      '3.2 Вход: в работе',
      '4 Почта: принята',
      '4.1 Ящик: принята',
      '– Убрать ящик: предложена тебе',
    ]);
  });

  it('дел чужого проекта и «Текущих» нет', async () => {
    const other = { projectId: testUuid('Другой'), name: 'Другой' };
    goals([
      goal('Форма'),
      goal('Чужая', { more: { goalId: other.projectId, within: [other] } }),
    ]);
    tasks(
      task('Чужое', 'Чужая'),
      task('Прямо в чужом', 'Другой'),
      task('Стулья', undefined, { goal: undefined }),
    );
    expect(await lines()).toEqual(['0 1 Форма']);
  });

  it('открытого нет — пусто, а не «не прочитать»', async () => {
    goals([goal('Форма', { more: ACCEPTED })]);
    expect(await data()).toEqual({ name: 'Сайт пекарни', deeds: [] });
  });

  it.each(['completed', 'stopped'] as const)(
    'проект закрыт (%s) — сказано, дел нет',
    async (state) => {
      goals([goal('Форма')]);
      tasks(task('Купить домен'));
      kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, state }));
      expect(await data()).toEqual({
        name: 'Сайт пекарни',
        closed: state,
        deeds: [],
      });
    },
  );

  it('цель из «Текущих» — тоже дерево, и сказано, что это цель', async () => {
    kit.ucs.answer(GetProjectUcDef, ok({ ...PROJECT, current: true }));
    goals([goal('Форма')]);
    expect(await data()).toMatchObject({
      current: true,
      deeds: [{ name: 'Форма' }],
    });
    expect(await road().names(at())).toEqual(['open', 'toGoal', 'all']);
    expect(await road().go(at({ ...view, page: 2 }), 'toGoal')).toEqual({
      screen: 'u7DevUi/projects/projectCard',
      params: { projectId: PROJECT_ID, ...view },
    });
  });
});

describe('страницы', () => {
  it('восемь дел — одна страница, места над первым делом нет', async () => {
    tasks(...many(8, 'Дело').map((text) => task(text)));
    const seen = await data();
    expect(seen.deeds).toHaveLength(8);
    for (const key of ['page', 'more', 'inside']) {
      expect(seen).not.toHaveProperty(key);
    }
    expect(await road().names(at())).toEqual(['open', 'toProject', 'all']);
  });

  it('девять — две; на второй сказано, внутри чего первое дело', async () => {
    goals([goal('Форма', { goals: [goal('Вид'), goal('Поля')] })]);
    tasks(
      ...many(5, 'Дело').map((text) => task(text)),
      task('Список полей', 'Поля'),
    );
    expect(await data()).toMatchObject({ page: 1, more: true });
    expect(await data()).not.toHaveProperty('inside');
    expect(await road().names(at())).toEqual([
      'open',
      'more',
      'toProject',
      'all',
    ]);
    const next = await road().go(at(view), 'more');
    expect(next).toEqual(at({ ...view, page: 2 }));

    const second = await data({ page: 2 });
    expect(second).toMatchObject({
      deeds: [{ name: 'Список полей', depth: 2 }],
      page: 2,
      inside: [
        { number: '1', name: 'Форма' },
        { number: '1.2', name: 'Поля' },
      ],
    });
    expect(second).not.toHaveProperty('more');
    expect(await road().names(next)).toEqual([
      'open',
      'first',
      'toProject',
      'all',
    ]);
    expect(await road().go(next, 'first')).toEqual(at({ ...view, page: 1 }));
  });

  it('первой на второй странице цель внутри цели — место без неё самой', async () => {
    goals([goal('Форма', { goals: [goal('Вид'), goal('Поля')] })]);
    tasks(...many(6, 'Дело').map((text) => task(text)));
    expect(await data({ page: 2 })).toMatchObject({
      deeds: [{ name: 'Поля', number: '1.2' }],
      inside: [{ number: '1', name: 'Форма' }],
    });
  });

  it('первое на второй странице стоит прямо в проекте — места нет', async () => {
    goals([goal('Форма')]);
    tasks(...many(8, 'Дело').map((text) => task(text)));
    const second = await data({ page: 2 });
    expect(second.deeds).toMatchObject([{ name: 'Форма' }]);
    expect(second).not.toHaveProperty('inside');
  });

  it('страницы из адреса уже нет — последняя', async () => {
    tasks(...many(9, 'Дело').map((text) => task(text)));
    expect(await data({ page: 7 })).toMatchObject({
      page: 2,
      deeds: [{ name: 'Дело 9' }],
    });
    expect(await road().go(at({ page: 7 }), 'first')).toEqual(at({ page: 1 }));
  });
});

describe('дороги', () => {
  it('девять задач прямо в проекте — каждая открывает свою карточку', async () => {
    const texts = many(9, 'Дело');
    tasks(...texts.map((text) => task(text)));
    for (const [index, text] of texts.entries()) {
      const from = at({ ...view, page: index < 8 ? 1 : 2 });
      expect(await road().go(from, 'open', { id: testUuid(text) })).toEqual({
        screen: 'u7DevUi/projects/taskCard',
        params: { taskId: testUuid(text), ...carried },
      });
    }
  });

  it('цель на любой ступени открывается внутри своей внешней', async () => {
    goals([goal('Форма', { goals: [goal('Поля')] })]);
    for (const [name, goalId] of [
      ['Форма', PROJECT_ID],
      ['Поля', testUuid('Форма')],
    ] as const) {
      expect(await road().go(at(view), 'open', { id: testUuid(name) })).toEqual(
        {
          screen: 'u7DevUi/projects/goalCard',
          params: { goalId, projectId: testUuid(name), ...carried },
        },
      );
    }
  });

  it('«К проекту» и «Все дела» — в прежнем порядке, без страницы', async () => {
    tasks(...many(9, 'Дело').map((text) => task(text)));
    const from = at({ ...view, page: 2 });
    expect(await road().go(from, 'toProject')).toEqual({
      screen: 'u7DevUi/projects/projectCard',
      params: { projectId: PROJECT_ID, ...view },
    });
    expect(await road().go(from, 'all')).toEqual({
      screen: 'u7DevUi/projects/projectList',
      params: view,
    });
  });
});

describe('прочиталось не всё', () => {
  beforeEach(() => {
    goals([
      goal('Форма', { goals: [goal('Поля'), goal('Вид')] }),
      goal('Оплата'),
    ]);
    tasks(task('Купить домен'), task('Макет', 'Форма'));
  });

  it('проект молчит — дела на месте, имени нет', async () => {
    kit.ucs.answer(GetProjectUcDef, SILENT);
    const seen = await data();
    expect(seen).not.toHaveProperty('name');
    expect(seen.deeds).toHaveLength(6);
    expect(await road().names(at())).toEqual(['open', 'toProject', 'all']);
  });

  it('цели молчат — только задачи прямо в проекте', async () => {
    kit.ucs.answer(ListNestedGoalsUcDef, SILENT);
    expect(await lines()).toEqual(['0 – Купить домен']);
    expect((await data()).unread).toEqual(['goals']);
  });

  it('задачи молчат — цели на месте', async () => {
    kit.ucs.answer(ListTasksUcDef, SILENT);
    expect(await lines()).toEqual([
      '0 1 Форма',
      '1 1.1 Поля',
      '1 1.2 Вид',
      '0 2 Оплата',
    ]);
    expect((await data()).unread).toEqual(['tasks']);
  });

  it('порядок внутри одной цели молчит — её цели не показаны: номер соврал бы', async () => {
    goals(
      [goal('Форма', { goals: [goal('Поля'), goal('Вид')] }), goal('Оплата')],
      { silent: [testUuid('Форма')] },
    );
    expect(await lines()).toEqual([
      '0 – Купить домен',
      '0 1 Форма',
      '1 – Макет',
      '0 2 Оплата',
    ]);
    expect((await data()).unread).toEqual(['goals']);
  });
});
