import { describe, expect, it } from 'bun:test';
import { StageSync } from './stage-sync';

/** Сверка, у которой ответы заданы; дальше — удачи. */
const syncOf = (...answers: (boolean | 'throws')[]) => {
  const seen = { calls: 0 };
  const sync = new StageSync(async () => {
    seen.calls += 1;
    const answer = answers.shift() ?? true;
    if (answer === 'throws') throw new Error('сбой');
    return answer;
  }, [1]);
  return { seen, sync };
};

describe('StageSync', () => {
  it('не удалась — повторяет, пока не удастся, и больше не ходит', async () => {
    const { seen, sync } = syncOf(false, 'throws', true);
    await sync.run();
    await Bun.sleep(50);
    expect(seen.calls).toBe(3);
  });

  it('два события при сбое — повтор один', async () => {
    const { seen, sync } = syncOf(false, false);
    await Promise.all([sync.run(), sync.run()]);
    await Bun.sleep(50);
    expect(seen.calls).toBe(3);
  });

  it('остановили — повтора нет', async () => {
    const { seen, sync } = syncOf(false);
    await sync.run();
    sync.stop();
    await Bun.sleep(50);
    expect(seen.calls).toBe(1);
  });
});
