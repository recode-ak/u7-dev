import { expect, it } from 'bun:test';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { goalInside } from './goal-inside';

const ID = '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64';
const deed = { id: ID, words: 'никто не взял', line: '…' };
const textOf = (group: 'goals' | 'tasks', name: string) => {
  const text = new TextBuilder();
  goalInside(text, {
    canAccept: false,
    ordered: false,
    deeds: [
      { ...deed, ...(group === 'goals' ? { number: 2 } : {}), group, name },
    ],
  });
  return text
    .build()
    .map((part) => part.text)
    .join('');
};

it.each(['goals', 'tasks'] as const)(
  'длинное имя в списке (%s) — до 120 знаков, слово цело; целиком оно на своей карточке',
  (group) => {
    const long = 'Проверить '.repeat(50).trim();
    const shown = textOf(group, long);
    expect(shown).toEndWith('… · никто не взял');
    expect(shown).toContain(long.slice(0, 110));
    expect(shown).not.toContain(long.slice(0, 121));

    expect(shown).toContain(
      group === 'goals' ? '\n2. 🎯 Проверить' : '\n– Проверить',
    );

    const fits = 'я'.repeat(120);
    expect(textOf(group, fits)).toEndWith(`${fits} · никто не взял`);
  },
);
