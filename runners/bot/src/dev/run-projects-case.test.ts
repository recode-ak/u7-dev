import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { type BotWorld, LEADER, PERSONS } from '../bot-world.fixture';
import { devWorld } from './dev-world.fixture';
import { runProjectsCase } from './run-projects-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
afterEach(() => world.cleanup());

describe('кейс «Завести и изменить проект»', () => {
  it('проходит в мире тестов; uuid людей на экран не идут', async () => {
    const made = await devWorld([
      LEADER,
      person({
        uuid: testUuid('nurlan'),
        name: PERSONS.nurlan.name,
        telegramId: PERSONS.nurlan.telegram,
      }),
    ]);
    world = made.world;

    const { transcript } = await world.walk(runProjectsCase);

    expect(transcript).not.toContain(made.whose.leader);
  });
});
