import { describe, expect, it } from 'bun:test';
import { JsonFile } from 'dmg-core/app';
import { MemoryLogger, useTempDir } from 'dmg-core/testing';
import { TelegramSign } from './telegram-sign';

// Файл состояния для наблюдения сервера: когда Telegram ответил последний раз.

const dir = useTempDir('telegram-sign-');
const START = Date.parse('2026-12-30T04:00:00.000Z');

const signAt = (path: string) => {
  const time = { now: START };
  const logger = new MemoryLogger();
  const sign = new TelegramSign({
    file: new JsonFile(path),
    clock: () => time.now,
    logger,
  });
  return { sign, time, logger };
};

describe('TelegramSign', () => {
  it('ответ Telegram — файл в виде, который читает server-ops', async () => {
    const path = dir().file('status.json');
    const { sign } = signAt(path);

    sign.mark();
    await sign.settled();

    expect(await Bun.file(path).json()).toEqual({
      contract_version: 1,
      service: 'u7-dev-bot',
      ts: '2026-12-30T04:00:00.000Z',
      level: 'ok',
      short: 'Telegram отвечает',
      max_age_min: 5,
    });
  });

  it('чаще раза в минуту файл не пишется, через минуту — пишется', async () => {
    const path = dir().file('status.json');
    const { sign, time } = signAt(path);
    const ts = async () => {
      sign.mark();
      await sign.settled();
      return (await Bun.file(path).json()).ts;
    };

    expect(await ts()).toBe('2026-12-30T04:00:00.000Z');
    time.now = START + 59_999;
    expect(await ts()).toBe('2026-12-30T04:00:00.000Z');
    time.now = START + 60_000;
    expect(await ts()).toBe('2026-12-30T04:01:00.000Z');
  });

  it('часы ушли назад — пишет дальше, а не ждёт прежнего часа', async () => {
    const path = dir().file('status.json');
    const { sign, time } = signAt(path);
    sign.mark();
    time.now = START - 3_600_000;
    sign.mark();
    await sign.settled();

    expect((await Bun.file(path).json()).ts).toBe('2026-12-30T03:00:00.000Z');
  });

  it('файл не записать — предупреждение, бот работает дальше', async () => {
    const busy = dir().file('занято');
    await Bun.write(busy, '');
    const { sign, logger } = signAt(`${busy}/status.json`);

    sign.mark();
    await sign.settled();

    expect(logger.records).toMatchObject([
      { level: 'warn', message: 'файл состояния не записан' },
    ]);
  });
});
