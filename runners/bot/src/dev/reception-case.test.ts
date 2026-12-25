import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import {
  type BotWorld,
  botWorld,
  PERSONS,
  POLIS_ID,
} from '../bot-world.fixture';
import { DEV_PHONE, devTexts } from './dev-texts';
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
    world = await botWorld((dir) => {
      devTexts(
        {
          dataDir: dir.path,
          polisId: POLIS_ID,
          leader: testUuid('nurbolat'),
          phone: DEV_PHONE,
        },
        Date.UTC(2026, 11, 24),
      );
      return { people };
    });

    const { transcript } = await world.walk(receptionCase);

    expect(transcript).toContain('Телефон: +70000000000');
  });
});
