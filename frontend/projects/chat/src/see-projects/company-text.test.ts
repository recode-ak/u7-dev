import { describe, expect, it } from 'bun:test';
import type { Deeds } from '@u7-dev/ui';
import { type FormattedText, TextBuilder } from 'dmg-ui/chat-ui';
import { dayDeedsText } from './day-summary.view';
import { deedsText } from './deeds-text';

// Проекты компании словами и ступени сообщения: не влезло — короче, но у
// каждого показанного проекта остаются имя и число помех.

type Project = NonNullable<Deeds['projects']>[number];
type Group = NonNullable<Project['groups']>[number];

const plain = (text: FormattedText) => text.map((part) => part.text).join('');
const said = (deeds: Deeds) => {
  const text = new TextBuilder();
  deedsText(text, deeds, undefined);
  return plain(text.build()).trim();
};
const project = (over: Partial<Project>) =>
  said({ projects: [{ name: 'Сайт', ...over }] })
    .split('\n')
    .slice(1);
const note = (deeds: Deeds) => plain(dayDeedsText('31 декабря', deeds));
const goals = (count: number, name = 'Цель') =>
  Array.from({ length: count }, (_, at) => ({ name: `${name} ${at + 1}` }));
const group = (step: Group['step'], count: number, total = count): Group => ({
  ...(step && { step }),
  goals: goals(count),
  total,
});

describe('проект в итоге компании', () => {
  it.each<[string, Partial<Project>, readonly string[]]>([
    [
      'счёт задач и срок — при состоянии',
      {
        state: { step: 'started' },
        tasks: { done: 3, total: 9, today: 2 },
        due: '15 января',
      },
      ['В работе: 3 задачи из 9, за день 2, срок 15 января'],
    ],
    [
      'состояние без подробностей',
      { state: { step: 'started' } },
      ['В работе'],
    ],
    [
      'закрыта раньше',
      { state: { step: 'stopped', earlier: true } },
      ['Остановлена раньше'],
    ],
    [
      'состояние незнакомое — что известно',
      { tasks: { done: 1, total: 4, today: 0 }, due: '15 января' },
      ['1 задача из 4, срок 15 января'],
    ],
    ['известен один срок', { due: '15 января' }, ['Срок 15 января']],
    [
      'задачи самой цели, внутри которой есть другие',
      { apart: true, tasks: { done: 3, total: 9, today: 2 }, records: 3 },
      ['Отдельных задач сделано за день: 2, осталось: 6', 'Записей: 3'],
    ],
    [
      'сделаны все — без «осталось: 0»',
      { apart: true, tasks: { done: 9, total: 9, today: 2 } },
      ['Отдельных задач сделано за день: 2'],
    ],
    ['целей не заводили', { nothing: 'goals' }, ['Целей нет']],
    ['не прислали', { nothing: 'data' }, ['Данных нет']],
    ['рассказ приложения', { brief: 'Сайт стоит.' }, ['Сайт стоит.']],
    [
      'незнакомое состояние, непоместившиеся и помехи',
      { groups: [group(undefined, 1)], moreGoals: 2, blockers: 7 },
      ['Другие цели: Цель 1', 'И ещё целей: 2', 'Мешает: 7'],
    ],
    [
      '«Текущие» — одной строкой',
      {
        current: {
          goals: [
            { name: 'Домен', step: 'started' },
            { name: 'Вывеска', earlier: true },
            { name: 'Логин' },
          ],
          tasks: { done: 2, left: 3 },
          records: { count: 20, more: 0 },
        },
      },
      [
        'Текущие: Домен — в работе, Вывеска — закрыта раньше, Логин; сделано задач за день 2, осталось 3; записей 20',
      ],
    ],
    [
      'в «Текущих» за день ничего не закрыто',
      { current: { tasks: { done: 0, left: 3 } } },
      ['Текущие: осталось задач 3'],
    ],
    [
      'в «Текущих» сделано всё',
      { current: { tasks: { done: 2, left: 0 } } },
      ['Текущие: сделано задач за день 2'],
    ],
  ])('%s', (_name, over, lines) => {
    expect(project(over)).toEqual([...lines]);
  });

  it('«Текущие» компании — после проектов, помехи цели числом', () => {
    expect(
      said({
        projects: [{ name: 'Сайт', nothing: 'goals' }],
        moreProjects: 2,
        current: {
          goals: [
            { name: 'Договор', step: 'started', due: '10 января', blockers: 1 },
            { name: 'Вывеска', blockers: 2 },
          ],
        },
      }),
    ).toBe(
      [
        'Сайт',
        'Целей нет',
        '',
        'Ещё проектов: 2',
        '',
        'Текущие',
        'В работе: Договор (срок 10 января, мешает: 1)',
        'Вывеска (мешает: 2)',
      ].join('\n'),
    );
  });
});

describe('сообщение о дне компании', () => {
  /** Проект, как на пределе: цели двух состояний, помехи, «Текущие». */
  const busy = (name: string, size: number): Project => ({
    name,
    groups: [
      { step: 'submitted', goals: goals(4, 'Ц'.repeat(size)), total: 5 },
      { step: 'started', goals: goals(6, 'Ц'.repeat(size)), total: 8 },
      { earlier: true, goals: goals(1, 'Ц'.repeat(size)), total: 1 },
    ],
    moreGoals: 4,
    steps: [
      { step: 'submitted', count: 5 },
      { step: 'started', count: 9 },
    ],
    brief: 'р'.repeat(300),
    current: {
      goals: goals(5, 'Т'.repeat(size)),
      tasks: { done: 2, left: 3 },
    },
    blockers: 7,
  });
  const many = (count: number, size: number, name = 'Проект') =>
    Array.from({ length: count }, (_, at) => busy(`${name} ${at + 1}`, size));
  const first = (text: string) => text.split('\n\n')[1]?.split('\n') ?? [];

  it('влезает — имена все, рассказ до 200 знаков', () => {
    const lines = first(note({ projects: many(1, 2) }));
    expect(lines).toEqual([
      'Проект 1',
      `${'р'.repeat(199)}…`,
      'Ждут приёмки: ЦЦ 1, ЦЦ 2, ЦЦ 3, ЦЦ 4',
      'В работе: ЦЦ 1, ЦЦ 2, ЦЦ 3, ЦЦ 4, ЦЦ 5, ЦЦ 6',
      'Закрыта раньше, есть записи: ЦЦ 1',
      'И ещё целей: 4',
      'Текущие: ТТ 1, ТТ 2, ТТ 3, ТТ 4, ТТ 5; сделано задач за день 2, осталось 3',
      'Мешает: 7',
    ]);
  });

  it('нет — по три имени, остальные числом из счёта, рассказ до 60', () => {
    const text = note({ projects: many(6, 20) });
    expect(text.length).toBeLessThanOrEqual(4000);
    const name = (at: number) => `${'Ц'.repeat(20)} ${at}`;
    const three = [1, 2, 3].map(name).join(', ');
    // Из четырёх непоместившихся три уже названы в строках состояний.
    expect(first(text)).toEqual([
      'Проект 1',
      `${'р'.repeat(59)}…`,
      `Ждут приёмки: ${three} и ещё 2`,
      `В работе: ${three} и ещё 5`,
      `Закрыта раньше, есть записи: ${name(1)}`,
      'И ещё целей: 1',
      `Текущие: ${[1, 2, 3].map((at) => `${'Т'.repeat(20)} ${at}`).join(', ')} и ещё 2; сделано задач за день 2, осталось 3`,
      'Мешает: 7',
    ]);
  });

  it('и так нет — одни числа из счёта', () => {
    const text = note({ projects: many(12, 60) });
    expect(text.length).toBeLessThanOrEqual(4000);
    expect(first(text)).toEqual([
      'Проект 1',
      'Ждут приёмки: 5, в работе: 9, закрыта раньше: 1',
      'Текущие: целей 5; сделано задач за день 2, осталось 3',
      'Мешает: 7',
    ]);
    expect(text.match(/Мешает: 7/g)).toHaveLength(12);
  });

  it('непоместившиеся названы и там, где имён не больше трёх', () => {
    const [one, ...rest] = many(6, 20);
    const groups = [group('started', 2, 4)];
    const few = { ...one, name: 'Малый', groups, moreGoals: 2 };
    const lines = first(note({ projects: [few, ...rest] }));
    expect(lines).toContain('В работе: Цель 1, Цель 2 и ещё 2');
    expect(lines.join()).not.toContain('И ещё целей');
  });

  it('числами: закрытых раньше несколько; в «Текущих» компании целей нет', () => {
    const [one, ...rest] = many(12, 60);
    const closed = { earlier: true as const, goals: goals(2), total: 2 };
    const text = note({
      projects: [{ ...one, name: 'Малый', groups: [closed] }, ...rest],
      current: { tasks: { done: 0, left: 3 } },
    });
    expect(first(text)).toContain(
      'Ждут приёмки: 5, в работе: 9, закрыты раньше: 2',
    );
    expect(text).toEndWith('\n\nТекущие\nОсталось задач: 3');
  });

  it('числами: у «Текущих» компании помех нет — о них ни слова', () => {
    const current = { goals: [{ name: 'Договор' }] };
    expect(note({ projects: many(12, 60), current })).toEndWith(
      '\n\nТекущие\nЦелей: 1',
    );
  });

  it('предел: 20 проектов по 10 целей с именами по 60 знаков', () => {
    const projects = Array.from(
      { length: 20 },
      (_, at): Project => ({
        name: `${'П'.repeat(57)} ${at + 10}`,
        groups: [
          { step: 'submitted', goals: goals(3, 'Ц'.repeat(58)), total: 3 },
          { step: 'started', goals: goals(7, 'Ц'.repeat(58)), total: 7 },
        ],
        steps: [
          { step: 'submitted', count: 3 },
          { step: 'started', count: 7 },
        ],
        blockers: 12,
      }),
    );
    const text = note({ projects });
    expect(text.length).toBeLessThanOrEqual(4000);
    expect(text.match(/^П{57} \d\d$/gm)).toHaveLength(20);
    expect(text.match(/^Мешает: 12$/gm)).toHaveLength(20);
    expect(text).not.toContain('Ещё проектов');
  });

  it('не влезли и числа — последние проекты счётом, вместе с прежними', () => {
    const text = note({
      projects: many(20, 60, 'П'.repeat(150)),
      moreProjects: 3,
      current: { goals: [{ name: 'Договор', blockers: 2 }] },
    });
    expect(text.length).toBeLessThanOrEqual(4000);
    const shown = text.match(/Мешает: 7/g)?.length ?? 0;
    expect(shown).toBeGreaterThan(10);
    expect(text).toEndWith(
      `\n\nЕщё проектов: ${23 - shown}\n\nТекущие\nЦелей: 1, мешает: 2`,
    );
  });
});
