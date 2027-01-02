import { expect, it } from 'bun:test';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { projectLines } from './project-lines';

const ID = '4d7e2b90-61c8-4f35-a9b2-5c0e8f1d7a64';
const long = 'Проверить '.repeat(50).trim();

it('длинное имя на «Делах» — до 120 знаков, слово цело; счёт под ним', () => {
  const text = new TextBuilder();
  projectLines(text, {
    projectId: ID,
    number: 1,
    name: long,
    line: '1. …',
    words: 'в работе: 1',
  });
  const [line = '', words] = text
    .build()
    .map((part) => part.text)
    .join('')
    .split('\n')
    .filter((one) => one !== '');

  expect(line).toStartWith(`1. 📁 ${long.slice(0, 110)}`);
  expect(line).toEndWith('Проверить…');
  expect(line).not.toContain(long.slice(0, 121));
  expect(words).toBe('   в работе: 1');
});
