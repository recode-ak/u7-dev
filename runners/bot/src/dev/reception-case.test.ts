import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { type BotWorld, botWorld, PERSONS } from '../bot-world.fixture';
import { receptionCase } from './reception-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
afterEach(() => world.cleanup());

describe('кейс «Приёмная»', () => {
  it('проходит в мире тестов', async () => {
    const people = Object.entries(PERSONS).map(([key, { name, telegram }]) =>
      person({
        uuid: testUuid(key),
        name,
        telegramId: telegram,
        ...(key === 'nurbolat' ? { nick: '0_nurbolat' } : {}),
      }),
    );
    world = await botWorld(() => ({ people }));

    const { transcript } = await world.walk(receptionCase);

    expect(transcript).toContain('телефон: +70000000000');
  });
});
