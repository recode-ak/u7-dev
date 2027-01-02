import { describe, expect, it } from 'bun:test';
import { NOTE_ROOM } from '@u7-dev/chat-kit';
import { TextBuilder, type ViewMessage, type ViewOption } from 'dmg-ui/chat-ui';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { ClosedDeedsView } from '../see-projects/closed-deeds.view';
import { CurrentDeedsView } from '../see-projects/current-deeds.view';
import { deedKeys, deedLines } from './deed-tree';
import { GoalCardView } from './goal-card.view';
import { ProjectCardView } from './project-card.view';
import { ProjectListView } from './project-list.view';

// Имя в open-polis — до 500 знаков, имя исполнителя тоже не короткое.
const LONG = 'Проверить '.repeat(50).trim();

const row = (number: string, deed: object = {}) => ({
  kind: 'task' as const,
  id: `id-${number}`,
  number,
  level: number.split('.').length,
  name: `Дело ${number}`,
  line: `${number} Дело — никто не взял`,
  ...deed,
});
const textOf = (data: Parameters<typeof deedLines>[1]) => {
  const text = new TextBuilder().text('Дела');
  deedLines(text, data);
  return text
    .build()
    .map((part) => part.text)
    .join('');
};
const keys = (count: number): readonly ViewOption[] =>
  Array.from({ length: count }, (_, index) => ({
    kind: 'row',
    name: 'open',
    value: `id-${index + 1}`,
    label: `${index + 1}. Дело — никто не взял`,
  }));
const ALL: ViewOption = { kind: 'action', name: 'all', label: 'Все дела' };

describe('строки дерева', () => {
  it('отступ по ступени, знак по виду, номер первой ступени — с точкой', () => {
    const deeds = [
      row('1', { kind: 'current', name: 'Текущие', inside: 'внутри 2' }),
      row('2', { kind: 'project', name: 'Сайт' }),
      row('2.1', { kind: 'goal', name: 'Оплата', words: 'в работе' }),
      row('2.1.1', {
        name: 'Касса',
        words: 'ведёт агент',
        inside: 'внутри 4, ждёт тебя 1',
      }),
    ];
    expect(textOf({ deeds })).toBe(
      [
        'Дела',
        '',
        '1. Текущие · внутри 2',
        '2. 📁 Сайт',
        '  2.1 🎯 Оплата · в работе',
        '    2.1.1 📌 Касса · ведёт агент · внутри 4, ждёт тебя 1',
      ].join('\n'),
    );
  });

  it('имя — до 120 знаков; номер, слово и счёт целы', () => {
    const inside = 'внутри 2';
    const deeds = [row('1.1', { name: LONG, words: 'делаешь ты', inside })];
    const line = textOf({ deeds }).split('\n').at(-1) ?? '';
    expect(line).toStartWith('  1.1 📌 Проверить');
    expect(line).toEndWith('… · делаешь ты · внутри 2');
    expect(line.length).toBeLessThanOrEqual(
      '  1.1 📌  · делаешь ты · внутри 2'.length + 120,
    );
  });

  it('где лежит — строкой ниже, длинное имя короче', () => {
    const deeds = [
      row('1', { words: 'сделана 20 мая', place: 'Касса' }),
      row('2', { place: LONG }),
    ];
    const lines = textOf({ deeds }).split('\n').slice(2);
    expect(lines.slice(0, 3)).toEqual([
      '1. 📌 Дело 1 · сделана 20 мая',
      '   🎯 Касса',
      '2. 📌 Дело 2',
    ]);
    expect(lines[3]).toEndWith('…');
    expect(lines[3]?.length).toBeLessThanOrEqual('   🎯 '.length + 120);
  });

  it('что не прочиталось — сказано после строк', () => {
    const text = textOf({ deeds: [row('1')], unread: ['goals', 'tasks'] });
    expect(text).toBe(
      [
        'Дела\n\n1. 📌 Дело 1\n',
        'Цели внутри сейчас не открываются, загляни чуть позже.\n',
        'Задачи внутри сейчас не открываются, загляни чуть позже.',
      ].join('\n'),
    );
  });

  it('строк нет — ничего и не добавлено', () => {
    expect(textOf({ deeds: [] })).toBe('Дела');
  });
});

describe('кнопки дерева', () => {
  it('на кнопке номер строки, а не её место на странице', () => {
    const deeds = [row('1'), row('1.1'), row('1.1.1')];
    const options = deeds.map(
      ({ id, line }): ViewOption => ({
        kind: 'row',
        name: 'open',
        value: id,
        label: line,
      }),
    );
    expect(deedKeys(options, deeds).map(({ label }) => label)).toEqual([
      '1',
      '1.1',
      '1.1.1',
    ]);
  });

  it.each([
    [5, [5]],
    [6, [5, 1]],
    [15, [5, 5, 5]],
  ])('%p строк — ряды по пять: %p', (count, rows) => {
    const deeds = Array.from({ length: count }, (_, i) => row(`${i + 1}`));
    const shown = deedKeys(keys(count), deeds);
    const sizes = new Map<string | undefined, number>();
    for (const option of shown) {
      const key = option.kind === 'row' ? option.row : undefined;
      sizes.set(key, (sizes.get(key) ?? 0) + 1);
    }
    expect([...sizes.values()]).toEqual([...rows]);
    expect(sizes.has(undefined)).toBe(false);
  });

  it('остальных кнопок не трогает', () => {
    expect(deedKeys([ALL], [row('1')])).toEqual([ALL]);
  });
});

describe('пятнадцать самых длинных строк', () => {
  // Класс набора пакет наружу не отдаёт: здесь то, чем представление пользуется.
  const kit = {
    capabilities: TELEGRAM_CAPABILITIES,
    options: [...keys(15), ALL],
    message: (text: unknown, options: unknown = []) => ({
      kind: 'text',
      text,
      options,
    }),
  } as never;
  const words = 'предложена, ждём ответа — Константин Константинопольский';
  const inside = 'внутри 1000, ждут тебя 1000';
  const deeds = Array.from({ length: 15 }, (_, index) =>
    row(`${index + 1}`, { name: `${index + 1} ${LONG}`, words, inside }),
  );
  const path = Array.from({ length: 6 }, () => ({ kind: 'goal', name: LONG }));
  const said = (message: ViewMessage) =>
    'text' in message ? message.text.map(({ text }) => text).join('') : '';

  const closed = ClosedDeedsView.render(
    {
      data: {
        place: { kind: 'goal', name: LONG },
        deeds: deeds.map((deed) => ({
          ...deed,
          place: `Место ${deed.number} ${LONG}`,
        })),
      },
    } as never,
    kit,
  );

  it.each([
    [
      '«Дела»',
      ProjectListView.render(
        { data: { readable: true, deeds, waiting: 3 } } as never,
        kit,
      ),
    ],
    ['«Текущие»', CurrentDeedsView.render({ data: { deeds } } as never, kit)],
    ['«Закрытые»', closed],
    [
      'проект',
      ProjectCardView.render(
        {
          data: {
            projectId: 'id',
            project: { name: LONG, company: 'Мастерская', state: 'open' },
            deeds,
          },
        } as never,
        kit,
      ),
    ],
    [
      'цель',
      GoalCardView.render(
        {
          data: {
            total: 1,
            goal: {
              name: LONG,
              state: 'open',
              step: 'started',
              result: LONG.repeat(4),
            },
            path,
            deeds,
          },
        } as never,
        kit,
      ),
    ],
  ])('%s: доходят целиком, кнопки — у последнего сообщения', (_title, out) => {
    const messages = [out].flat();
    const texts = messages.map(said);
    expect(Math.max(...texts.map(({ length }) => length))).toBeLessThanOrEqual(
      TELEGRAM_CAPABILITIES.textWithOptions.max - NOTE_ROOM,
    );
    const all = texts.join(' ').split(/\s+/).join(' ');
    for (const { number, name } of deeds) {
      expect(all).toContain(`${number}. 📌 ${name.slice(0, 100)}`);
    }
    expect(all.split(`· ${words} · ${inside}`)).toHaveLength(16);
    expect(messages.map(({ options }) => options.length)).toEqual([
      ...messages.slice(1).map(() => 0),
      16,
    ]);
  });

  it('«Закрытые»: место дошло у каждой строки, сразу под ней', () => {
    const lines = [closed].flat().map(said).join('\n').split('\n');
    for (const { number, name } of deeds) {
      const at = lines.findIndex((line) =>
        line.startsWith(`${number}. 📌 ${name.slice(0, 100)}`),
      );
      expect(lines[at + 1]).toStartWith(
        `   🎯 Место ${number} ${LONG.slice(0, 80)}`,
      );
    }
  });
});
