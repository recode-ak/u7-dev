import { describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import {
  currentTask,
  GOAL,
  MANAGER,
  POLIS_ID,
  PROJECT_ID,
  SUMMARY,
  TASK,
} from '../projects-kit.fixture';
import { type DeedNode, DeedTree } from './deed-tree';
import type { NestedGoal } from './goal.types';
import type { Task } from './task.types';

// Дерево дел: порядок, номера, глубина, счёт внутри и страницы.

const ACCEPTED = { state: 'completed', step: 'accepted' } as const;
const SUBMITTED = { step: 'submitted' } as const;

/** Цель внутри `of`; без него — прямо в проекте. */
const goal = (
  name: string,
  of?: string,
  more: Partial<NestedGoal> = {},
): NestedGoal => ({
  ...GOAL,
  projectId: testUuid(name),
  ...(of === undefined ? {} : { goalId: testUuid(of) }),
  name,
  ...more,
});
/** Задача, которую делает другой: сама по себе никого не ждёт. */
const task = (text: string, of?: string, more: Partial<Task> = {}): Task => ({
  ...TASK,
  taskId: testUuid(text),
  text,
  people: [],
  ...(of === undefined ? {} : { goal: { projectId: testUuid(of), name: of } }),
  ...more,
});
const offered = { people: TASK.people };
const done = { state: 'done', closed: { at: TASK.since } };
const many = (count: number, name: string) =>
  Array.from({ length: count }, (_, index) => `${name} ${index + 1}`);

type Found = ConstructorParameters<typeof DeedTree>[0];
const treeOf = (
  { goals = [], tasks = [] }: Partial<Found> = {},
  reader: string | undefined = MANAGER,
) => new DeedTree({ goals, tasks }, reader);
const inProject = (found: Partial<Found>, page?: number) => {
  const tree = treeOf(found);
  return tree.page(tree.inside(PROJECT_ID), page);
};
/** Строки коротко: номер, имя и что внутри свёрнутого. */
const lines = ({ deeds }: ReturnType<DeedTree['page']>) =>
  deeds.map(({ number, name, inside }) =>
    [number, name, ...(inside === undefined ? [] : [`(${inside})`])].join(' '),
  );

describe('порядок и номера', () => {
  it('цели раньше задач: ждут приёмки, в работе, впереди; номера вложены', () => {
    const page = inProject({
      goals: [
        goal('Чат', undefined, { step: 'next' }),
        goal('Форма'),
        goal('Оплата', undefined, SUBMITTED),
        goal('Поля', 'Форма'),
      ],
      tasks: [
        task('Купить домен'),
        task('Макет', 'Форма'),
        task('Маска', 'Поля'),
        task('Чужая', 'Другой проект'),
        task('Из «Текущих»', undefined, { goal: undefined }),
      ],
    });
    expect(lines(page)).toEqual([
      '1 Оплата',
      '2 Форма',
      '2.1 Поля',
      '2.1.1 Маска',
      '2.2 Макет',
      '3 Чат',
      '4 Купить домен',
    ]);
    expect(page.deeds.map(({ level }) => level)).toEqual([1, 1, 2, 3, 2, 1, 1]);
  });

  it('строка: вид, место, слово о деле и подпись целиком', () => {
    const { deeds } = inProject({
      goals: [goal('Форма'), goal('Поля', 'Форма', SUBMITTED)],
      tasks: [task('Макет', 'Поля', { agent: true })],
    });
    expect(deeds).toEqual([
      {
        kind: 'goal',
        id: testUuid('Форма'),
        goalId: PROJECT_ID,
        number: '1',
        level: 1,
        name: 'Форма',
        words: 'в работе',
        line: '1. 🎯 Форма — в работе',
      },
      {
        kind: 'goal',
        id: testUuid('Поля'),
        goalId: testUuid('Форма'),
        number: '1.1',
        level: 2,
        name: 'Поля',
        words: 'ждёт твоей приёмки',
        line: '1.1 🎯 Поля — ждёт твоей приёмки',
      },
      {
        kind: 'task',
        id: testUuid('Макет'),
        number: '1.1.1',
        level: 3,
        name: 'Макет',
        words: 'ведёт агент',
        line: '1.1.1 📌 Макет — ведёт агент',
      },
    ]);
  });

  it('длинные имена: в тексте целиком, в подписи видны и дело, и слово', () => {
    const name = 'Константин Константинопольский';
    const assignee = {
      person: { personId: testUuid(name), name },
      how: 'taken',
      at: TASK.since,
      left: false,
    } as const;
    const text = 'Проверить вход на настоящих iPhone и Android и на планшете';
    const [deed] = inProject({
      tasks: [task(text, undefined, { assignee })],
    }).deeds;
    expect(deed).toMatchObject({ name: text, words: `делает ${name}` });
    expect(deed?.line).toStartWith('1. 📌 Проверить вход');
    expect(deed?.line).toEndWith('… — делает Константин Констант…');
    expect(deed?.line.length).toBeLessThanOrEqual(64);
  });
});

describe('глубина', () => {
  /** Цель с целью внутри и задачами на третьей ступени. */
  const third = (tasks: number) => ({
    goals: [goal('Форма'), goal('Поля', 'Форма')],
    tasks: many(tasks, 'Дело').map((text) => task(text, 'Поля')),
  });

  it('пятнадцать строк на трёх ступенях — все три', () => {
    const page = inProject(third(13));
    expect(page.deeds).toHaveLength(15);
    expect(lines(page).at(-1)).toBe('1.1.13 Дело 13');
    expect(page.deeds.some(({ inside }) => inside)).toBe(false);
  });

  it('шестнадцать — две ступени, третья свёрнута', () => {
    expect(lines(inProject(third(14)))).toEqual([
      '1 Форма',
      '1.1 Поля (внутри 14)',
    ]);
  });

  it('не влезло и на двух — одна', () => {
    const tasks = many(15, 'Дело').map((text) => task(text, 'Форма'));
    expect(lines(inProject({ goals: [goal('Форма')], tasks }))).toEqual([
      '1 Форма (внутри 15)',
    ]);
  });

  it('глубина одна на всё дерево: из-за большой цели свёрнута и малая', () => {
    const tasks = [
      ...many(13, 'Дело').map((text) => task(text, 'Форма')),
      task('Банк', 'Оплата'),
    ];
    const goals = [goal('Форма'), goal('Оплата')];
    expect(lines(inProject({ goals, tasks }))).toEqual([
      '1 Форма (внутри 13)',
      '2 Оплата (внутри 1)',
    ]);
  });

  it('глубже третьей — «внутри N» у строки третьей ступени', () => {
    const goals = [
      goal('а'),
      goal('б', 'а'),
      goal('в', 'б'),
      goal('г', 'в'),
      goal('д', 'г'),
    ];
    const page = inProject({ goals, tasks: [task('Дело', 'д')] });
    expect(lines(page)).toEqual(['1 а', '1.1 б', '1.1.1 в (внутри 3)']);
    expect(page.deeds.at(-1)?.line).toBe('1.1.1 🎯 в — в работе · внутри 3');
  });
});

describe('страницы', () => {
  const found = (count: number) => ({
    tasks: many(count, 'Дело').map((text) => task(text)),
  });

  it('шестнадцать на одной ступени — пятнадцать и одна, номер продолжается', () => {
    const first = inProject(found(16));
    expect(first.deeds).toHaveLength(15);
    expect(first).toMatchObject({ page: 1, more: true });
    const second = inProject(found(16), 2);
    expect(lines(second)).toEqual(['16 Дело 16']);
    expect(second).toMatchObject({ page: 2 });
    expect(second).not.toHaveProperty('more');
  });

  it('пятнадцать — страница одна; страницы из адреса нет — последняя', () => {
    const only = inProject(found(15), 7);
    expect(only.deeds).toHaveLength(15);
    expect(only).not.toHaveProperty('page');
    expect(only).not.toHaveProperty('more');
    expect(lines(inProject(found(16), 7))).toEqual(['16 Дело 16']);
  });
});

describe('«внутри N» и «ждёт тебя»', () => {
  /** Дела под целью: пятнадцать, чтобы она свернулась. */
  const filler = many(14, 'Дело').map((text) => task(text, 'Форма'));
  const inside = (found: Partial<Found>, reader?: string) => {
    const tree = new DeedTree(
      {
        goals: [goal('Форма'), ...(found.goals ?? [])],
        tasks: [...filler, ...(found.tasks ?? [])],
      },
      reader,
    );
    return tree.page(tree.inside(PROJECT_ID)).deeds[0]?.inside;
  };
  const deep = {
    goals: [goal('Поля', 'Форма', SUBMITTED), goal('Маска', 'Поля', SUBMITTED)],
    tasks: [task('Вход', 'Маска', offered)],
  };

  it('приёмка и предложенная задача читателя — на любой глубине', () => {
    expect(inside(deep, MANAGER)).toBe('внутри 17, ждут тебя 3');
  });

  it('одна — «ждёт», и двадцать одна тоже', () => {
    const one = { tasks: [task('Вход', 'Форма', offered)] };
    expect(inside(one, MANAGER)).toBe('внутри 15, ждёт тебя 1');
    const tasks = many(21, 'Вход').map((text) => task(text, 'Форма', offered));
    expect(inside({ tasks }, MANAGER)).toBe('внутри 35, ждёт тебя 21');
  });

  it('гостю и чужому — без «тебя»; никто не ждёт — ноль не пишем', () => {
    expect(inside(deep)).toBe('внутри 17');
    expect(inside(deep, testUuid('чужой'))).toBe('внутри 17');
    expect(inside({ tasks: [task('Вход', 'Форма')] }, MANAGER)).toBe(
      'внутри 15',
    );
  });

  it('сама свёрнутая строка в свой счёт не идёт', () => {
    const tree = treeOf({
      goals: [goal('Форма', undefined, SUBMITTED)],
      tasks: [...filler, task('Вход', 'Форма')],
    });
    expect(tree.page(tree.inside(PROJECT_ID)).deeds[0]).toMatchObject({
      words: 'ждёт твоей приёмки',
      inside: 'внутри 15',
    });
  });

  it.each(['goals', 'tasks'] as const)(
    'не прочитались %s — остальное на месте, неполного счёта нет',
    (what) => {
      const goals = [goal('а'), goal('б', 'а'), goal('в', 'б'), goal('г', 'в')];
      const tasks = [task('Домен'), task('Дело', 'в')];
      const tree = new DeedTree({ goals, tasks, [what]: undefined }, MANAGER);
      expect(tree.unread).toEqual([what]);
      expect(lines(tree.page(tree.inside(PROJECT_ID)))).toEqual(
        what === 'goals' ? ['1 Домен'] : ['1 а', '1.1 б', '1.1.1 в'],
      );
      expect(treeOf({ goals, tasks }).unread).toEqual([]);
    },
  );
});

describe('закрытое', () => {
  it('закрытая цель с открытым внутри — строкой со своим словом, последней из целей', () => {
    const page = inProject({
      goals: [
        goal('Чат', undefined, { state: 'stopped' }),
        goal('Почта', undefined, ACCEPTED),
        goal('Ящик', 'Почта', ACCEPTED),
        goal('Пустая', undefined, ACCEPTED),
        goal('Пустая внутри', 'Пустая', ACCEPTED),
        goal('Форма'),
      ],
      tasks: [
        task('Домен'),
        task('Вход', 'Чат'),
        task('Убрать ящик', 'Ящик'),
        task('Сделана', 'Пустая', done),
        task('Отменена', undefined, { ...done, state: 'cancelled' }),
      ],
    });
    expect(
      page.deeds.map(
        ({ number, name, words }) => `${number} ${name}: ${words}`,
      ),
    ).toEqual([
      '1 Форма: в работе',
      '2 Чат: остановлена',
      '2.1 Вход: никто не взял',
      '3 Почта: принята',
      '3.1 Ящик: принята',
      '3.1.1 Убрать ящик: никто не взял',
      '4 Домен: никто не взял',
    ]);
  });

  it('в счёт «внутри» закрытая не идёт, открытое под ней — идёт', () => {
    const page = inProject({
      goals: [
        goal('а'),
        goal('б', 'а'),
        goal('в', 'б'),
        goal('г', 'в', ACCEPTED),
      ],
      tasks: [task('Дело', 'г'), task('Сделана', 'в', done)],
    });
    expect(lines(page).at(-1)).toBe('1.1.1 в (внутри 1)');
  });
});

describe('«Дела»: проекты и «Текущие»', () => {
  const page = (nodes: readonly DeedNode[], tree = treeOf()) =>
    tree.page(nodes).deeds;

  it('проект открытый — без слова, закрытый — чем кончился', () => {
    const tree = treeOf({ tasks: [task('Домен')] });
    const project = (name: string, state: typeof SUMMARY.state) =>
      tree.project({ ...SUMMARY, projectId: testUuid(name), name, state });
    expect(
      page([
        tree.project(SUMMARY),
        project('Меню', 'completed'),
        project('Афиша', 'stopped'),
      ]).map(({ line }) => line),
    ).toEqual([
      '1. 📁 Сайт пекарни',
      '1.1 📌 Домен — никто не взял',
      '2. 📁 Меню — выполнен',
      '3. 📁 Афиша — остановлен',
    ]);
  });

  const WINDOW = {
    ...SUMMARY,
    projectId: testUuid('Витрина'),
    name: 'Витрина',
    current: true as const,
  };
  const CHAIRS = currentTask('Стулья');

  it('«Текущие» — цели с вложенным и задачи; служебных задач бота нет', () => {
    const tree = treeOf({ goals: [goal('Полки', 'Витрина')] });
    const accept = currentTask('Прими цель', {
      app: { name: 'u7-dev', kind: 'accept', key: 'k', refs: {}, since: 1 },
    });
    const nodes = tree.outside({ goals: [WINDOW], tasks: [accept, CHAIRS] });
    expect(page(nodes, tree)).toMatchObject([
      { kind: 'goal', number: '1', line: '1. 🎯 Витрина' },
      { kind: 'goal', number: '1.1', line: '1.1 🎯 Полки — в работе' },
      { kind: 'task', number: '2', line: '2. 📌 Стулья — никто не взял' },
    ]);
    // Ни во что не вложена: открывает её карточка проекта.
    expect(page(nodes, tree)[0]).not.toHaveProperty('goalId');
    expect(page(nodes, tree)[0]).not.toHaveProperty('words');
  });

  it('строкой на «Делах» — без знака; свёрнутые считают и верхнюю цель', () => {
    const tree = treeOf({
      goals: [goal('Полки', 'Витрина')],
      tasks: many(14, 'Дело').map((text) => task(text)),
    });
    const current = tree.current(POLIS_ID, {
      goals: [WINDOW],
      tasks: [CHAIRS],
    });
    expect(page([current, tree.project(SUMMARY)], tree)).toMatchObject([
      {
        kind: 'current',
        id: POLIS_ID,
        line: '1. Текущие — внутри 3',
        inside: 'внутри 3',
      },
      { kind: 'project', inside: 'внутри 14' },
    ]);
  });
});
