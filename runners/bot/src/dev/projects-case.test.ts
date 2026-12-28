import { afterEach, describe, expect, it } from 'bun:test';
import type { App } from '@u7-dev/assembly';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import {
  addGoals,
  type BotWorld,
  botWorld,
  COMPANY,
  PERSONS,
  POLIS_ID,
} from '../bot-world.fixture';
import { BAKERY, devGoals, devProjects } from './dev-projects';
import { projectsCase } from './projects-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
let app: App;
afterEach(() => world.cleanup());

const people = [
  person({
    uuid: testUuid('saule'),
    name: PERSONS.saule.name,
    telegramId: PERSONS.saule.telegram,
  }),
];

const whose = {
  polisId: POLIS_ID,
  leader: testUuid('nurbolat'),
  member: testUuid('nurlan'),
};

describe('кейс «Проекты»', () => {
  it('проходит в мире тестов; uuid людей на экран не идут', async () => {
    world = await botWorld(
      () => ({ people }),
      (now) => ({ companies: [COMPANY], projects: devProjects(whose, now) }),
      undefined,
      (made) => {
        app = made;
      },
    );
    await addGoals(app, BAKERY, devGoals(Date.now()), whose.member);

    const { transcript } = await world.walk(projectsCase);

    expect(transcript).toContain('Работали: ');
    expect(transcript).not.toContain(whose.member);
    expect(transcript).not.toContain(whose.leader);
  });
});
