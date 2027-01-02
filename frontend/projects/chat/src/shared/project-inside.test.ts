import { describe, expect, it } from 'bun:test';
import type { ProjectCardScreenDef } from '@u7-dev/ui';
import type { DataOf } from 'dmg-ui';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { projectInside } from './project-inside';

const ID = '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64';
const long = 'Проверить '.repeat(50).trim();
const words = 'никто не взял';

type Data = DataOf<typeof ProjectCardScreenDef>;

const PROJECT: NonNullable<Data['project']> = {
  name: 'Сайт пекарни',
  state: 'open',
  company: 'Мастерская',
  result: 'Заказы приходят с сайта.',
  managerLeft: false,
  dueMoves: 0,
};
const COUNT = { accepted: 1, done: 0, submitted: 0, started: 1, total: 2 };

const textOf = (data: Partial<Data>) => {
  const text = new TextBuilder();
  projectInside(text, {
    empty: false,
    canStart: false,
    isMember: false,
    project: PROJECT,
    ...data,
  });
  return text
    .build()
    .map((part) => part.text)
    .join('');
};

it('длинные имена — до 120 знаков и у цели, и у задачи под ней; слово цело', () => {
  const lines = textOf({
    deeds: [
      {
        id: ID,
        group: 'goals',
        number: 1,
        name: long,
        words,
        line: '1. …',
        tasks: [{ name: long, words }],
      },
    ],
  })
    .split('\n')
    .filter((line) => line.includes('Проверить'));

  expect(lines).toHaveLength(2);
  for (const line of lines) {
    expect(line).toEndWith(`… · ${words}`);
    expect(line).toContain(long.slice(0, 110));
    expect(line).not.toContain(long.slice(0, 121));
  }
});

describe('цели внутри цели', () => {
  const goal = { id: ID, group: 'goals', number: 2, name: 'Оплата' } as const;
  const text = (inside: object) =>
    textOf({
      deeds: [
        {
          ...goal,
          words,
          line: '2. …',
          tasks: [{ name: 'Договор', words }],
          ...inside,
        },
      ],
    });

  it.each([
    [{ open: 2, submitted: 1 }, 'целей внутри: 2, ждут приёмки: 1'],
    [{ open: 2 }, 'целей внутри: 2'],
  ])('%o — «%s», строкой под целью', (inside, said) => {
    expect(text({ inside })).toEndWith(
      `2. 🎯 Оплата · ${words}\n      ${said}\n      – Договор · ${words}`,
    );
  });

  it('открытых внутри нет — строки нет', () => {
    expect(text({})).not.toContain('целей внутри');
  });
});

describe('открытого нет', () => {
  const YET = 'Целей и задач пока нет.';
  const NOW = 'Открытых целей и задач сейчас нет.';

  it('ничего и не было — «пока нет»', () => {
    expect(textOf({})).toContain(YET);
  });

  it.each([
    ['закрытые задачи есть', { finished: { tasks: 2 } }],
    ['цели были', { project: { ...PROJECT, goals: COUNT } }],
  ] as const)('%s — «пока нет» не говорим', (_, data) => {
    expect(textOf(data)).toContain(NOW);
    expect(textOf(data)).not.toContain(YET);
  });
});

describe('цели не прочитались', () => {
  it('счёт знает сам проект — он на месте', () => {
    const text = textOf({
      project: { ...PROJECT, goals: COUNT },
      unread: ['goals'],
    });
    expect(text).toContain('Цели сейчас не открываются');
    expect(text).toEndWith('Принято целей: 1 из 2');
  });

  it('прочитались — счёт по ним, прежнего рядом нет', () => {
    const text = textOf({
      project: { ...PROJECT, goals: COUNT },
      finished: { goals: 1 },
    });
    expect(text).toEndWith('Закрыто: целей 1');
    expect(text).not.toContain('Принято целей');
  });
});
