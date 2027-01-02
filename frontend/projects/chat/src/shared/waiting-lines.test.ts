import { describe, expect, it } from 'bun:test';
import { NOTE_ROOM } from '@u7-dev/chat-kit';
import type { ViewMessage, ViewOption } from 'dmg-ui/chat-ui';
import { TELEGRAM_CAPABILITIES } from 'dmg-ui/tg-bot';
import { CurrentDeedsView } from '../see-projects/current-deeds.view';
import { WaitingDeedsView } from '../see-projects/waiting-deeds.view';
import { ProjectListView } from './project-list.view';

// Имени дела в списке хватает 120 знаков, а места мы не режем: в open-polis имя
// ступени — до 500 знаков, ступеней — сколько угодно.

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

const step = (index: number) => `${'Витрина '.repeat(60)}№${index}`;
const PLACE = [step(1), step(2), step(3)];
const LONG = 'Проверить '.repeat(50).trim();
const deed = (number: number) => ({
  kind: 'task',
  group: 'nobody',
  name: `${number} ${LONG}`,
  words: 'никто не взял',
  place: PLACE,
});
const view = (data: object) => ({ data }) as never;

const textOf = (message: ViewMessage) =>
  'text' in message ? message.text.map(({ text }) => text).join('') : '';
const words = (text: string) => text.split(/\s+/).filter(Boolean);
const count = (text: string, what: string) => text.split(what).length - 1;

it.each([
  [
    '«Кого ждут дела»',
    WaitingDeedsView.render(
      view({ deeds: Array.from({ length: 8 }, (_, i) => deed(i + 1)) }),
      kit,
    ),
    8,
  ],
  [
    '«Дела»',
    ProjectListView.render(
      view({
        readable: true,
        canStart: false,
        isMember: true,
        waiting: { total: 9, first: [deed(1), deed(2), deed(3)] },
        projects: Array.from({ length: 8 }, (_, i) => ({
          number: i + 1,
          name: LONG,
        })),
      }),
      kit,
    ),
    3,
  ],
])(
  '%s: длинное — несколькими сообщениями, места и слова целы, кнопки у последнего',
  (_title, output, deeds) => {
    const messages = [output].flat();
    const texts = messages.map(textOf);
    expect(texts.length).toBeGreaterThan(1);
    expect(Math.max(...texts.map(({ length }) => length))).toBeLessThanOrEqual(
      TELEGRAM_CAPABILITIES.textWithOptions.max - NOTE_ROOM,
    );
    const all = words(texts.join(' ')).join(' ');
    expect(count(all, words(PLACE.join(' › ')).join(' '))).toBe(deeds);
    expect(count(all, '· никто не взял')).toBe(deeds);
    expect(messages.map(({ options }) => options.length)).toEqual([
      ...messages.slice(1).map(() => 0),
      1,
    ]);
  },
);

it('имя дела в строке — до 120 знаков, слово цело; у цели из «Текущих» слова нет', () => {
  const [message] = [
    CurrentDeedsView.render(
      view({
        deeds: [
          { group: 'goals', name: LONG },
          { group: 'tasks', name: LONG, words: 'делаешь ты' },
        ],
      }),
      kit,
    ),
  ].flat();
  const lines = message === undefined ? [] : textOf(message).split('\n');
  const [goal = '', task = ''] = lines.filter((line) => line.startsWith('• '));
  expect(goal).toEndWith('…');
  expect(goal.length).toBeLessThanOrEqual('• 🎯 '.length + 120);
  expect(task).toEndWith('… · делаешь ты');
  expect(task.length).toBeLessThanOrEqual('•  · делаешь ты'.length + 120);
});

describe('на «Делах» видно первые три', () => {
  const textFor = (total: number) =>
    [
      ProjectListView.render(
        view({
          readable: true,
          canStart: false,
          isMember: true,
          waiting: { total, first: [deed(1), deed(2), deed(3)] },
          projects: [],
        }),
        kit,
      ),
    ]
      .flat()
      .map(textOf)
      .join('\n');

  it('ждут пятеро — после третьего «и ещё 2»', () => {
    const text = textFor(5);
    expect(text).toMatch(/№3\nи ещё 2\n/);
  });

  it('ждут трое — хвоста нет', () => {
    expect(textFor(3)).not.toContain('и ещё');
  });
});
