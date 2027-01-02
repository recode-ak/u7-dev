import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { type BotWorld, LEADER, PERSONS } from '../bot-world.fixture';
import { devWorld } from './dev-world.fixture';
import { projectsCase } from './projects-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
afterEach(() => world.cleanup());

const people = [
  person({
    uuid: testUuid('saule'),
    name: PERSONS.saule.name,
    telegramId: PERSONS.saule.telegram,
  }),
  LEADER,
  person({
    uuid: testUuid('nurlan'),
    name: PERSONS.nurlan.name,
    telegramId: PERSONS.nurlan.telegram,
  }),
];

describe('кейс «Дела»', () => {
  it('проходит в мире тестов; uuid людей на экран не идут', async () => {
    const made = await devWorld(people);
    world = made.world;

    const { transcript } = await world.walk(projectsCase);

    expect(transcript).toContain('Работали: ');
    expect(transcript).not.toContain(made.whose.member);
    expect(transcript).not.toContain(made.whose.leader);
  });
});
