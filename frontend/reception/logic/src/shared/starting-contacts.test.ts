import { describe, expect, it } from 'bun:test';
import {
  STARTING_INVITATION,
  STARTING_TEXTS,
} from '@u7-dev/domain/company/contract';
import { unreachable } from './starting-contacts';

describe('unreachable', () => {
  it.each([
    '@0_nurbolat',
    '@nick',
    'info@mail.ru',
    'a@u7.kz',
    '+7 000 000 00 00',
    '8 (000) 000-00-00',
    '8.000.000.00.00',
    '+7\u00a0000\u00a0000–00–00',
    '[сюда](https://t.me/nick)',
    't.me/nick',
    'instagram.com/nick',
  ])('%s — адрес есть', (address) => {
    expect(unreachable('orderContact', `Пиши: ${address}.`)).toBe(false);
  });

  it.each([
    'Пиши в личку.',
    'Работаем с 2018 года, с 9:00 до 18:00.',
    'Час — 15 000 тенге.',
  ])('«%s» — писать некуда', (text) => {
    expect(unreachable('orderContact', text)).toBe(true);
  });

  it('начальный текст поправили — писать некуда; сам начальный — ник ставит бот', () => {
    for (const [part, text] of [
      ['invitation', STARTING_INVITATION],
      ['orderContact', STARTING_TEXTS.orderContact],
      ['workContact', STARTING_TEXTS.workContact],
    ] as const) {
      expect(unreachable(part, text)).toBe(false);
      expect(unreachable(part, `${text} Жду.`)).toBe(true);
    }
  });

  it('пустое приглашение и страницы без контактов — молчит', () => {
    expect(unreachable('invitation', undefined)).toBe(false);
    expect(unreachable('work', 'Приходи.')).toBe(false);
  });
});
