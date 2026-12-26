import { describe, expect, it } from 'bun:test';
import { TextBuilder } from 'dmg-ui/chat-ui';
import { marked } from './marked';

const parts = (source: string) =>
  marked(new TextBuilder(), source)
    .build()
    .map(({ text, styles, link }) => [
      text,
      ...styles,
      ...(link === undefined ? [] : [link]),
    ]);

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
    expect(parts('**Нурлан +70000000000** или 2018')).toEqual([
      ['Нурлан', 'bold'],
      [' '],
      ['+70000000000', 'code'],
      [' или 2018'],
    ]);
  });

  it('номер в цитате — кодом, цитата цела', () => {
    expect(parts('> Звони +70000000000')).toEqual([
      ['Звони ', 'quote'],
      ['+70000000000', 'code', 'quote'],
    ]);
    expect(parts('> +70000000000')).toEqual([
      ['+70000000000', 'code', 'quote'],
    ]);
  });

  it('номер в подписи ссылки и в коде — как написано', () => {
    expect(
      parts('[+70000000000](https://example.com) и `код +70000000000`'),
    ).toEqual([
      ['+70000000000', 'https://example.com'],
      [' и '],
      ['код +70000000000', 'code'],
    ]);
  });

  it('номер в блоке кода — блок цел', () => {
    expect(parts('```\n+70000000000\n```')).toEqual([
      ['+70000000000', 'codeBlock'],
    ]);
  });

  it('знаки, которые не разметка, люди видят как есть', () => {
    expect(parts('2 * 3, my_file, \\*сноска')).toEqual([
      ['2 * 3, my_file, *сноска'],
    ]);
  });
});
