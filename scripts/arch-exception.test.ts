import { describe, expect, it } from 'bun:test';
import { reportWithException } from './arch-exception';

// C-DEBT-1: допущены ровно две строки UI-11, прочее — красное.

const line = (uc: string) =>
  `UI-11: UC u7-dev/user/${uc} предназначен человеку (visible), но ни один экран его не вызывает`;
const RENAME = line('renameUser');
const ZONE = line('setTimeZone');

describe('reportWithException', () => {
  it('ровно две допущенные строки — зелёный, обе видны с ID долга', () => {
    const { failed, lines } = reportWithException([RENAME, ZONE]);

    expect(failed).toBe(false);
    expect(lines).toEqual([
      `предупреждение (C-DEBT-1): ${RENAME}`,
      `предупреждение (C-DEBT-1): ${ZONE}`,
      'arch:check: нарушений нет',
    ]);
  });

  it.each([
    ['та же UI-11, другая операция', line('getUsersByIds')],
    ['другое правило', 'ARC-13: слой без каталога'],
    ['текст отличается хвостом', `${RENAME}.`],
    ['допущенная строка второй раз', RENAME],
  ])('%s — красный', (_title, extra) => {
    const { failed, lines } = reportWithException([RENAME, ZONE, extra]);

    expect(failed).toBe(true);
    expect(lines).toContain(extra);
    expect(lines.at(-1)).toBe('arch:check: нарушений — 1');
  });

  it.each([
    [RENAME, [ZONE]],
    [ZONE, [RENAME]],
  ])('пропала «%s» — красный: снять исключение', (gone, rest) => {
    const { failed, lines } = reportWithException(rest);

    expect(failed).toBe(true);
    expect(lines).toContain(`сними исключение, C-DEBT-1: нет строки «${gone}»`);
  });
});
