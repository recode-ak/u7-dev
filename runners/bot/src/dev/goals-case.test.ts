import { afterEach, describe, expect, it } from 'bun:test';
import { testUuid } from 'dmg-core/testing';
import { person } from 'open-users/connect';
import { type BotWorld, LEADER, PERSONS } from '../bot-world.fixture';
import { devWorld } from './dev-world.fixture';
import { goalsCase } from './goals-case';
import { projectsCase } from './projects-case';

// Предпрогон кейса панели: ошибку в кейсе находит тест, а не человек.

let world: BotWorld;
afterEach(() => world.cleanup());

describe('кейс «Цели»', () => {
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

    const { transcript } = await world.walk(goalsCase);

    expect(transcript).not.toContain(made.whose.leader);
  });

  it('проходит и сразу после «Дел», без перезапуска бота', async () => {
    ({ world } = await devWorld([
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
    ]));

    await world.walk(projectsCase);
    const { transcript } = await world.walk(goalsCase);

    expect(transcript).toContain('Готово, цель «Отзывы» принята.');
  });
});
