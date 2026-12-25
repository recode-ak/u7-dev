import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import {
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  PERSONS,
  POLIS_ID,
} from '../bot-world.fixture';
import { devProjects } from './dev-projects';
import { runProjectsCase } from './run-projects-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
afterEach(() => world.cleanup());

const whose = {
  polisId: POLIS_ID,
  leader: testUuid('nurbolat'),
  member: testUuid('nurlan'),
};

describe('кейс «Завести и изменить проект»', () => {
  it('проходит в мире тестов; uuid людей на экран не идут', async () => {
    world = await botWorld(
      () => ({
        people: [
          LEADER,
          person({
            uuid: whose.member,
            name: PERSONS.nurlan.name,
            telegramId: PERSONS.nurlan.telegram,
          }),
        ],
      }),
      (now) => ({ companies: [COMPANY], projects: devProjects(whose, now) }),
    );

    const { transcript } = await world.walk(runProjectsCase);

    expect(transcript).not.toContain(whose.leader);
  });
});
