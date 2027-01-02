import { describe, expect, it } from 'bun:test';
import { NOTE_ROOM } from '@u7-dev/chat-kit';
import type { ViewMessage, ViewOption } from 'dmg-ui/chat-ui';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { WholeTreeView } from './whole-tree.view';

// Отступ, длинные имена и деление «Всего дерева»: имя в open-polis — до 500
// знаков, ступеней — сколько угодно.

const ALL: ViewOption = { kind: 'action', name: 'all', label: 'Все дела' };
// Класс набора пакет наружу не отдаёт: здесь то, чем представление пользуется.
const kit = {
  capabilities: TELEGRAM_CAPABILITIES,
  options: [ALL],
  message: (text: unknown, options: unknown = [ALL]) => ({
    kind: 'text',
    text,
    options,
  }),
} as never;
const LONG = 'Проверить '.repeat(50).trim();
const textOf = (message: ViewMessage) =>
  'text' in message ? message.text.map(({ text }) => text).join('') : '';
const shown = (data: object) =>
  [WholeTreeView.render({ data } as never, kit)].flat();

describe('показать нечего', () => {
  const NOTHING = 'Открытых целей и задач сейчас нет.';
  const text = (data: object) => shown({ deeds: [], ...data }).map(textOf)[0];

  it('прочитано всё — так и сказано', () => {
    expect(text({ name: 'Сайт' })).toEndWith(NOTHING);
  });

  it.each([
    ['goals', 'цели'],
    ['tasks', 'задачи'],
  ])('не прочитались %s — не говорим, что открытых нет', (what, word) => {
    const said = text({ name: 'Сайт', unread: [what] });
    expect(said).toContain(`Показано не всё: ${word}`);
    expect(said).not.toContain(NOTHING);
  });

  it('не прочитался проект — о нём и сказано', () => {
    expect(text({})).toBe(
      'Всё дерево\n\nПроект сейчас не открывается, загляни чуть позже.',
    );
  });
});

it('под заголовком — что это за список', () => {
  const deeds = [{ depth: 0, name: 'Дело', words: 'никто не взял' }];
  expect(shown({ name: 'Сайт', deeds }).map(textOf)[0]).toContain(
    'Всё дерево\nОткрытые цели и задачи.\n\n– Дело',
  );
});

it('отступ растёт до третьей ступени и дальше не растёт', () => {
  const deeds = [0, 1, 2, 3, 4, 5].map((depth) => ({
    depth,
    name: `Дело ${depth}`,
    words: 'никто не взял',
  }));
  const lines = shown({ name: 'Сайт', deeds })
    .map(textOf)
    .join('\n')
    .split('\n')
    .filter((line) => line.includes('Дело'));
  const indents = lines.map((line) => line.length - line.trimStart().length);
  const step = indents[1] ?? 0;
  expect(step).toBeGreaterThan(0);
  expect(indents).toEqual([0, step, step * 2, step * 3, step * 3, step * 3]);
});

it('имя дела и целей над ним — до 120 знаков, номер и слово целы', () => {
  const [message] = shown({
    name: 'Сайт',
    deeds: [
      { depth: 1, number: '1.1', name: LONG, words: 'в работе' },
      { depth: 2, name: LONG, words: 'делаешь ты' },
    ],
    inside: [{ number: '1', name: LONG }],
    page: 2,
  });
  const lines = message === undefined ? [] : textOf(message).split('\n');
  const line = (start: string) =>
    lines.find((one) => one.trimStart().startsWith(start))?.trim() ?? '';
  const room = (start: string, end: string) => start.length + 120 + end.length;
  expect(line('1.1. 🎯 ')).toEndWith('… · в работе');
  expect(line('1.1. ').length).toBeLessThanOrEqual(
    room('1.1. 🎯 ', ' · в работе'),
  );
  expect(line('– ')).toEndWith('… · делаешь ты');
  expect(line('– ').length).toBeLessThanOrEqual(room('– ', ' · делаешь ты'));
  expect(line('Внутри: 1. 🎯 ')).toEndWith('…');
  expect(line('Внутри: ').length).toBeLessThanOrEqual(
    room('Внутри: 1. 🎯 ', ''),
  );
});

it('не влезло в одно сообщение — несколько, без потери; кнопки у последнего', () => {
  const inside = Array.from({ length: 40 }, (_, index) => ({
    number: Array(index + 1)
      .fill('1')
      .join('.'),
    name: `${index} ${LONG}`,
  }));
  const deeds = Array.from({ length: 8 }, (_, index) => ({
    depth: 40,
    name: `Дело ${index} ${LONG}`,
    words: 'никто не взял',
  }));
  const messages = shown({ name: 'Сайт', deeds, inside, page: 2 });
  const texts = messages.map(textOf);
  expect(texts.length).toBeGreaterThan(1);
  expect(Math.max(...texts.map(({ length }) => length))).toBeLessThanOrEqual(
    TELEGRAM_CAPABILITIES.textWithOptions.max - NOTE_ROOM,
  );
  const all = texts.join(' ').split(/\s+/).join(' ');
  for (const { number, name } of inside) {
    expect(all).toContain(`${number}. 🎯 ${name.slice(0, 60)}`);
  }
  for (const { name } of deeds) expect(all).toContain(name.slice(0, 60));
  expect(all.split('· никто не взял')).toHaveLength(9);
  expect(messages.map(({ options }) => options.length)).toEqual([
    ...messages.slice(1).map(() => 0),
    1,
  ]);
});
