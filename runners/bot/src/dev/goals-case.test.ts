import { afterEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import {
  addGoals,
  type BotWorld,
  botWorld,
  COMPANY,
  LEADER,
  PERSONS,
  POLIS_ID,
} from '../bot-world.fixture';
import { BAKERY, devGoals, devProjects } from './dev-projects';
import { goalsCase } from './goals-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
let app: App;
afterEach(() => world.cleanup());

const whose = {
  polisId: POLIS_ID,
  leader: testUuid('nurbolat'),
  member: testUuid('nurlan'),
};

describe('кейс «Цели»', () => {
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
      undefined,
      (made) => {
        app = made;
      },
    );
    await addGoals(app, BAKERY, devGoals(Date.now()), whose.member);

    const { transcript } = await world.walk(goalsCase);

    expect(transcript).not.toContain(whose.leader);
  });
});
