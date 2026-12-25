import { describe, expect, it } from 'bun:test';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from './marked';

const parts = (source: string) =>
  marked(new TextBuilder(), source)
    .build()
    .map(({ text, styles }) => [text, ...styles]);

describe('marked', () => {
  it.each(['+70000000000', '+7 000 000 0000', '+7 (000) 000-00-00'])(
    'номер %s — кодом, соседние слова и цифры — нет',
    (phone) => {
      expect(parts(`Звони: ${phone} 9 утра`)).toEqual([
        ['Звони: '],
        [phone, 'code'],
        [' 9 утра'],
      ]);
    },
  );

  it('номер среди жирного — кодом, без плюса — просто текст', () => {
    expect(parts('*Нурлан +70000000000* или 2018')).toEqual([
      ['Нурлан ', 'bold'],
      ['+70000000000', 'code'],
      [' или 2018'],
    ]);
  });
});
